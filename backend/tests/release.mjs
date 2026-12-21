// Run only in an isolated copy using the disposable socket in docs/SECURITY-REVIEW.md.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { once } from "node:events";
import { syncBuiltinESMExports } from "node:module";
import { promisify } from "node:util";
import os from "node:os";
import childProcess from "node:child_process";
import mysql from "mysql2/promise";
import express from "express";

const root = process.cwd();
assert.match(root, /^\/tmp\/nims-release\.[a-zA-Z0-9]+$/);
assert.equal(process.env.NODE_ENV, "test");
assert.equal(process.env.DB_SOCKET, root + "/review.sock");
assert.equal(process.env.DB_NAME, "nims_review");
assert.equal(process.env.DB_USER, os.userInfo().username);
assert(!process.env.DB_PASSWORD);
const db = await mysql.createConnection({ socketPath: process.env.DB_SOCKET, user: process.env.DB_USER });
const [[serverInfo]] = await db.query("SELECT @@datadir AS dir, @@skip_networking AS isolated");
assert.equal(serverInfo.dir, root + "/db/");
assert.equal(serverInfo.isolated, 1);

async function schema(path) {
  const sql = await readFile(path, "utf8");
  assert(!/\b(INSERT|DROP|USE)\b/i.test(sql));
  for (const statement of sql.split(";")) if (statement.trim()) await db.query(statement);
}

async function initialize() {
  const files = (await readdir("database/migrations")).filter(f => f.endsWith(".sql")).sort();
  for (const name of ["nims_review", "nims_upgrade"]) {
    await db.query("CREATE DATABASE ?? CHARACTER SET utf8mb4", [name]);
    await db.query("USE ??", [name]);
    await schema("database/nims_db.sql");
    for (const file of files) {
      if (name === "nims_upgrade" && file.startsWith("004_")) {
        await db.query("INSERT INTO users(username,email,full_name,password_hash,is_active) VALUES('fixture','fixture@example.invalid','Fixture','disabled',0)");
        await db.query("INSERT INTO devices(owner_id,name,device_type,ip_address) VALUES(1,'fixture','Other',INET6_ATON('192.0.2.2'))");
      }
      await schema("database/migrations/" + file);
    }
    const [tables] = await db.query("SHOW TABLES");
    assert.equal(tables.length, 5);
    const [[row]] = await db.query("SELECT COUNT(*) AS count FROM devices WHERE address_since_at IS NULL");
    assert.equal(row.count, name === "nims_upgrade" ? 1 : 0);
  }
  await db.query("USE nims_review");
  for (const table of ["users", "user_sessions", "devices", "network_monitoring", "device_check_history"]) {
    const [[row]] = await db.query("SELECT COUNT(*) AS count FROM ??", [table]);
    assert.equal(row.count, 0);
  }
  console.log("PASS fresh schema and populated 003 to 004");
}

// No real host enumeration or child processes in API tests.
const iface = { name: "fixture", address: "192.168.90.2" };
const other = { name: "other", address: "192.168.91.2" };
os.networkInterfaces = () => Object.fromEntries([iface, other].map(({name, address}) =>
  [name, [{address, cidr: address + "/24", internal: false}]]));
let calls = 0;
childProcess.execFile = () => { throw new Error("No subprocesses allowed"); };
childProcess.execFile[promisify.custom] = async () => {
  calls++;
  return { stdout: "time=1 ms" };
};
syncBuiltinESMExports();

let server, pool, origin;
async function request(method, route, status, token, body) {
  const headers = { "Content-Type": "application/json", Origin: "https://example.invalid" };
  if (token) headers.Authorization = "Bearer " + token;
  const res = await fetch(origin + "/api/" + route, { method, headers, body: JSON.stringify(body) });
  assert.equal(res.status, status, method + " " + route + " returned " + res.status);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert(!res.headers.has("access-control-allow-origin"));
  return res.json();
}

async function account(username, promote = false) {
  const credentials = { username, password: randomUUID() };
  const data = { ...credentials, email: username + "@example.invalid", full_name: "Test User", role: "admin" };
  const result = await request("POST", "auth/register", 201, null, data);
  assert.equal(result.data.role, "viewer");
  await request("POST", "auth/register", 409, null, data);
  if (promote) await db.execute("UPDATE users SET role='admin' WHERE username=?", [username]);
  const { data: session } = await request("POST", "auth/login", 200, null, credentials);
  assert.equal(session.user.role, promote ? "admin" : "viewer");
  assert(!("password_hash" in session.user));
  return session.token;
}

async function regress() {
  const network = ["GET network/host", "GET network/monitoring", "PUT network/monitoring", "POST network/monitoring/test", "POST network/scan"];
  for (const spec of [...network, "GET test/protected", "GET test/admin", "GET test/viewer", "GET devices",
    "POST devices", "PUT devices/1", "DELETE devices/1", "GET devices/1/history", "POST devices/initial-check", "POST auth/logout"]) {
    const [method, path] = spec.split(" ");
    await request(method, path, 401);
  }
  await request("POST", "auth/register", 400, null, { username: 1 });
  await request("POST", "auth/login", 400, null, {});
  await request("POST", "auth/login", 401, null, { username: "absent", password: randomUUID() });
  const viewer = await account("viewer");
  const admin = await account("operator", true);
  for (const spec of [...network, "GET test/admin"]) {
    const [method, path] = spec.split(" ");
    await request(method, path, 403, viewer);
  }
  await request("GET", "test/viewer", 200, viewer);
  await request("GET", "test/admin", 200, admin);
  await request("GET", "test/viewer", 200, admin);
  assert.equal((await request("GET", "network/host", 200, admin)).interfaces.length, 0);
  await request("POST", "network/scan", 400, admin, iface);
  await request("PUT", "network/monitoring", 400, admin, {});
  await request("PUT", "network/monitoring", 200, admin, iface);
  assert.equal((await request("GET", "network/host", 200, admin)).interfaces.length, 1);
  await request("POST", "network/scan", 400, admin, other);
  await request("POST", "network/monitoring/test", 400, admin, {ip: other.address});
  assert.equal(calls, 0);
  console.log("PASS guest gates, viewer assignment, roles and subnet rejection");
  const device = { name: "Fixture", type: "Switch", ipAddress: "192.168.90.3", location: "Test" };
  await request("POST", "devices", 400, viewer, {});
  const { id } = await request("POST", "devices", 201, viewer, device);
  await request("POST", "devices", 409, viewer, device);
  const path = "devices/" + id;
  assert.equal((await request("GET", "devices", 200, admin)).length, 0);
  await request("PUT", path, 404, admin, device);
  await request("DELETE", path, 404, admin);
  await request("GET", path + "/history", 404, admin);
  assert.equal((await request("PUT", path, 200, viewer, {...device, name:"Updated"})).name, "Updated");
  const checked = await request("POST", "devices/initial-check", 200, viewer);
  assert.equal(checked[0].status, "Online");
  assert.equal((await request("GET", path + "/history", 200, viewer)).checks.length, 1);
  await request("DELETE", path, 200, viewer);
  assert.equal((await request("GET", "devices", 200, viewer)).length, 0);
  const scan = await request("POST", "network/scan", 200, admin, iface);
  assert.equal(scan.subnet, "192.168.90.0/24");
  assert.equal(scan.results.length, 254);
  assert.equal(calls, 255);
  await request("POST", "auth/logout", 200, viewer);
  await request("GET", "test/protected", 401, viewer);
  await db.query("UPDATE user_sessions SET expires_at=NOW() WHERE revoked_at IS NULL");
  await request("GET", "test/protected", 401, admin);
  console.log("PASS CRUD, owner isolation, history, simulated checks, logout and expiry");
}

try {
  await initialize();
  const { default: app } = await import("../src/app.js");
  pool = (await import("../src/config/db.js")).default;
  app.use(express.static("frontend/dist"));
  app.get("/{*page}", (_req, res) => res.sendFile(root + "/frontend/dist/index.html"));
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  origin = "http://127.0.0.1:" + server.address().port;
  await regress();
  if (process.argv.includes("--browser")) {
    const { smoke } = await import("./screens.mjs");
    await smoke(origin);
  }
} finally {
  server?.close();
  await pool?.end();
  await db.end();
}

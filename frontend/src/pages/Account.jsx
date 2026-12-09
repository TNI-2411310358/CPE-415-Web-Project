import { useEffect, useState } from "react";

export default function Account() {
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("Loading profile…");
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");


  async function handleLogout() {
    const token = sessionStorage.getItem("nimsSessionToken");
    setLoggingOut(true);
    setLogoutError("");

    try {
      if (token) {
        const response = await fetch("/api/auth/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok && response.status !== 401) {
          throw new Error("Logout request failed");
        }
      }

      sessionStorage.removeItem("nimsSessionToken");
      window.location.replace("/");
    } catch {
      setLogoutError("Couldn’t log out. Try again.");
      setLoggingOut(false);
    }
  }
  useEffect(() => {
    const token = sessionStorage.getItem("nimsSessionToken");

    if (!token) {
      window.location.replace("/");
      return;
    }

    const controller = new AbortController();

    async function loadProfile() {
      try {
        const response = await fetch("/api/test/protected", {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (response.status === 401) {
          sessionStorage.removeItem("nimsSessionToken");
          window.location.replace("/");
          return;
        }

        if (!response.ok) throw new Error("Profile request failed");

        const data = await response.json();
        setUser(data.user);
        setMessage("");
      } catch (error) {
        if (error.name !== "AbortError") {
          setMessage("Could not load your profile.");
        }
      }
    }

    loadProfile();
    return () => controller.abort();
  }, []);

  return (
    <main className="account-page">
      <header>
        <h1>Account</h1>
        <p>Review your profile and access level.</p>
      </header>

      <section aria-labelledby="account-profile-title">
        <h2 id="account-profile-title">Profile</h2>
        <p role="status">{message}</p>
        <dl>
          <div>
            <dt>Full name</dt>
            <dd>{user?.full_name ?? "—"}</dd>
          </div>
          <div>
            <dt>Username</dt>
            <dd>{user?.username ?? "—"}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{user?.email ?? "—"}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{user?.role ?? "—"}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="account-session-title">
        <h2 id="account-session-title">Session</h2>
        <button type="button" disabled={loggingOut} onClick={handleLogout}>
          {loggingOut ? "Logging out…" : "Log out"}
        </button>
        {logoutError && <p role="alert">{logoutError}</p>}
      </section>
    </main>
  );
}

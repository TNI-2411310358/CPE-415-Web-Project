import { useEffect, useState } from "react";

export default function Account() {
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("Loading profile…");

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
        <button type="button" disabled>
          Log out
        </button>
      </section>
    </main>
  );
}

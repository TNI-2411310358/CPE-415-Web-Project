import { Skeleton } from "../components/Loading.jsx";
import { useLocale } from "../locales/LocaleProvider.jsx";
import { useEffect, useState } from "react";

export default function Account() {
  const { text } = useLocale();
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("loading");
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);


  async function handleLogout() {
    const token = sessionStorage.getItem("nimsSessionToken");
    setLoggingOut(true);
    setLogoutError(false);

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
      setLogoutError(true);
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
          setMessage("profileError");
        }
      }
    }

    loadProfile();
    return () => controller.abort();
  }, []);

  return (
    <main className="workspace account-page">
      <header>
        <h1>{text.nav.account}</h1>
        <p>{text.account.description}</p>
      </header>

      <section className="panel" aria-labelledby="account-profile-title">
        <header className="panel-heading">
          <h2 id="account-profile-title">{text.account.profile}</h2>
          {user && <span className="tag">
            <span className="sr-only">{text.common.role} </span>
            {user.role === "admin" ? text.common.admin : user.role === "viewer" ? text.common.viewer : user.role}
          </span>}
        </header>
        {message === "loading" && <Skeleton label={text.account.loading} rows={4} />}
        {message === "profileError" && <p role="alert">{text.account.profileError}</p>}
        {user && <>
          <dl className="profile-data">
            <div><dt>{text.common.fullName}</dt><dd>{user.full_name ?? "—"}</dd></div>
            <div><dt>{text.common.username}</dt><dd>{user.username}</dd></div>
            <div><dt>{text.common.email}</dt><dd>{user.email ?? "—"}</dd></div>
          </dl>
          <p>{user.role === "admin" ? text.account.adminAccess : text.account.viewerAccess}</p>
        </>}
      </section>
      <section className="panel" aria-labelledby="account-session-title">
        <h2 id="account-session-title">{text.account.session}</h2>
        <button className="primary" type="button" disabled={loggingOut} onClick={handleLogout}>
          {loggingOut ? text.account.loggingOut : text.account.logout}
        </button>
        {logoutError && <p role="alert">{text.account.logoutError}</p>}
      </section>
    </main>
  );
}

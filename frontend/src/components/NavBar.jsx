export default function NavBar() {
  return (
    <nav aria-label="Main navigation" style={{ position: "sticky", top: 0 }}>
      <a
        href={window.location.href}
        onClick={(event) => {
          event.preventDefault();
          window.location.reload();
        }}
      >
        NIMS
      </a>{" "}
      <a href="/dashboard">Dashboard</a>{" "}
      <a href="/devices">Devices</a>{" "}
      <a href="/topology">Topology</a>{" "}
      <a href="/settings">Settings</a>{" "}
      <a className="nav-account-card" href="/account">Account</a>
    </nav>
  );
}

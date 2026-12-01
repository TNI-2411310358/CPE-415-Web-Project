export default function Register() {
  function handleSubmit(event) {
    event.preventDefault();

    const fields = new FormData(event.currentTarget);
    const password = fields.get("password");

    if (password !== fields.get("confirmPassword")) {
      alert("Passwords do not match.");
      return;
    }

    const registration = {
      username: fields.get("username"),
      email: fields.get("email"),
      full_name: fields.get("full_name"),
      password,
    };
    window.location.assign("/register/thanks");
    // Send registration to Express when the endpoint is ready
  }
  return (
    <>
      <form onSubmit={handleSubmit}>
        <h1>Create your Account Here</h1>
        <label htmlFor="username">Username</label>
        <input id="username" name="username" type="text" required />
        <br />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
        />
        <br />
        <label htmlFor="confirmPassword">Confirm password</label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
        />
        <br />
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
        <br />
        <label htmlFor="fullName">Full name</label>
        <input
          id="fullName"
          name="full_name"
          type="text"
          autoComplete="name"
          required
        />
        <br />
        <label htmlFor="role">Role</label>
        <select id="role" name="role" defaultValue="viewer">
          <option value="viewer">Viewer</option>
          <option value="admin">Administrator</option>
        </select>{" "}
        <br />
        <button type="submit">Create account</button>
      </form>
    </>
  );
}

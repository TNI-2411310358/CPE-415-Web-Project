import { useLocale } from "../locales/LocaleProvider.jsx";
export default function Register() {
  const { text } = useLocale();
  async function handleSubmit(event) {
    event.preventDefault();

    const fields = new FormData(event.currentTarget);
    const password = fields.get("password");

    if (password !== fields.get("confirmPassword")) {
      alert(text.auth.mismatch);
      return;
    }

  const registration = {
  username: fields.get("username"),
  email: fields.get("email"),
  full_name: fields.get("full_name"),
  password,
};

// Send registration to Express
try {
  const response = await fetch(
    "http://127.0.0.1:3000/api/auth/register",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(registration),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    const errors = {
      "กรุณากรอกข้อมูลให้ครบ": text.auth.requiredRegistration,
      "Password ต้องมีอย่างน้อย 8 ตัวอักษร": text.auth.shortPassword,
      "Username นี้ถูกใช้งานแล้ว": text.auth.duplicateUsername,
      "Email นี้ถูกใช้งานแล้ว": text.auth.duplicateEmail,
    };
    alert(errors[result.message] ?? (response.status >= 500 ? text.common.serverError : text.auth.registerError));
    return;
  }

  window.location.assign("/register/thanks");
  // Send registration to Express when the endpoint is ready

} catch (error) {
  console.error("Register Error:", error);
  alert(text.auth.network);
}
  }
  return (
    <>
      <form onSubmit={handleSubmit}>
        <h1>{text.auth.createTitle}</h1>
        <label htmlFor="username">{text.common.username}</label>
        <input id="username" name="username" type="text" required />
        <br />
        <label htmlFor="password">{text.common.password}</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
        />
        <br />
        <label htmlFor="confirmPassword">{text.auth.confirmPassword}</label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
        />
        <br />
        <label htmlFor="email">{text.common.email}</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
        <br />
        <label htmlFor="fullName">{text.common.fullName}</label>
        <input
          id="fullName"
          name="full_name"
          type="text"
          autoComplete="name"
          required
        />
        <br />
        <label htmlFor="role">{text.common.role}</label>
        <select id="role" name="role" defaultValue="viewer">
          <option value="viewer">{text.common.viewer}</option>
          <option value="admin">{text.common.admin}</option>
        </select>{" "}
        <br />
        <button type="submit">{text.auth.create}</button>
      </form>
    </>
  );
}

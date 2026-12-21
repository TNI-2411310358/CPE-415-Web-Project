import AuthLayout from "../components/AuthLayout.jsx";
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
    "/api/auth/register",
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

} catch (error) {
  alert(text.auth.network);
}
  }
  return (
    <AuthLayout register>
      <form onSubmit={handleSubmit}>
        <h1>{text.auth.createTitle}</h1>
        <p>{text.auth.viewerNote}</p>
        <label htmlFor="fullName">{text.common.fullName}</label>
        <input id="fullName" name="full_name" autoComplete="name" placeholder={text.auth.nameHint} required />
        <label htmlFor="username">{text.common.username}</label>
        <input id="username" name="username" autoComplete="username" placeholder={text.auth.chooseName} required />
        <label htmlFor="email">{text.common.email}</label>
        <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
        <label htmlFor="password">{text.common.password}</label>
        <input id="password" name="password" type="password" autoComplete="new-password" placeholder={text.auth.choosePassword} required />
        <label htmlFor="confirmPassword">{text.auth.confirmPassword}</label>
        <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" placeholder={text.auth.repeatPassword} required />
        <button type="submit">{text.auth.create}</button>
        <a href="/">{text.auth.back}</a>
      </form>
    </AuthLayout>
  );
}

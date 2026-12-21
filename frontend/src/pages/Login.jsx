import AuthLayout from "../components/AuthLayout.jsx";
import { useLocale } from "../locales/LocaleProvider.jsx";
import { useState } from 'react';

export default function Login() {
  const { text } = useLocale();
  const [message, setMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setMessage('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: fields.get('username'),
          password: fields.get('password'),
        }),
      });
      const data = await response.json();
      if (response.ok && data.success){
        sessionStorage.setItem('nimsSessionToken', data.data.token);
        sessionStorage.setItem('nimsInitialCheck', 'pending');
          window.location.replace('/devices');
          return;
      }
      const errors = { 400: text.auth.requiredLogin, 401: text.auth.invalidLogin };
      setMessage(errors[response.status] ?? (response.status >= 500 ? text.common.serverError : text.auth.loginError));
    } catch {
      setMessage(text.auth.loginNetwork);
    }
  }

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit}>
        <h1>{text.auth.logIn}</h1>
        <p>{text.auth.requiredLogin}</p>
        <label htmlFor="username">{text.common.username}</label>
        <input id="username" name="username" placeholder={text.auth.usernameHint} type="text" autoComplete="username" required />
        <label htmlFor="password">{text.common.password}</label>
        <input
          id="password"
          name="password"
          type="password"
          placeholder={text.auth.passwordHint}
          autoComplete="current-password"
          required
        />
        <button type="submit">{text.auth.logIn}</button>
        <p>
          {text.auth.newHere}{" "}<a href="/register">{text.auth.createLink}</a>
        </p>
        {message && <p role="alert">{message}</p>}
      </form>
    </AuthLayout>
  );
}

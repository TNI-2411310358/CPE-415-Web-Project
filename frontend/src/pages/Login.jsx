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
    <>
      <h1>{text.auth.login}</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="username">{text.common.username}</label>
        <input id="username" name="username" type="text" autoComplete="username" required />
        <br />
        <label htmlFor="password">{text.common.password}</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <br />
        <p>
          {text.auth.newHere}{" "}<a href="/register">{text.auth.createLink}</a>
        </p>
        <button type="submit">{text.auth.logIn}</button>
        <p role="status">{message}</p>
      </form>
    </>
  );
}

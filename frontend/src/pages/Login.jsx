import { useState } from 'react';

export default function Login() {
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
          window.location.replace('/devices');
          return;
      }
      setMessage(data.message);
    } catch {
      setMessage('Could not get a response from the login server.');
    }
  }

  return (
    <>
      <h1>Login</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="username">Username</label>
        <input id="username" name="username" type="text" autoComplete="username" required />
        <br />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <br />
        <p>
          New here? <a href="/register">Create an account</a>
        </p>
        <button type="submit">Log in</button>
        <p role="status">{message}</p>
      </form>
    </>
  );
}

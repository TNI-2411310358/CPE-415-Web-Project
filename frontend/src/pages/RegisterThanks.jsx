import { useEffect } from "react";

export default function RegisterThanks() {
  useEffect(() => {
    const timer = setTimeout(() => window.location.replace("/"), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main>
        <h1>Thanks for submitting your registration</h1>
        <p>Returning to login in 3 seconds.</p>
        <a href="/">Go to login now</a>
    </main>
  )
}

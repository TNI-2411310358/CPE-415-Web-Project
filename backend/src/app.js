import express from "express";

const app = express();

app.use(express.json());

app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body ?? {};

  if (
    typeof username !== "string" ||
    !username.trim() ||
    typeof password !== "string" ||
    !password
  )
   {
    return res.status(400).json({ message: 'Enter your username and password.'})
  }
    return res.status(501).json({
        message: 'Express received the login request. Account verification is pending.',
    });
});

export default app;

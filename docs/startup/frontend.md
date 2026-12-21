# Start React

From the repository root, install the frontend dependencies and start Vite.

```bash
npm --prefix frontend ci
npm --prefix frontend run dev
```

Leave Vite running and open the local URL it prints. It usually uses `http://localhost:5173` and may choose a different port if 5173 is busy. The login page is at `/`, and registration is at `/register`. Keep [Express](backend.md) and [MariaDB](database.md) running to use those forms.

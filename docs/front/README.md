# NIMS frontend codebase

The frontend is a React app written in JavaScript and JSX. Vite serves it during development and builds the production files into `frontend/dist/`. For installation and startup commands, see the [local CLI setup guide](../local-setup-cli.md).

## Entry point and routing

1. [`frontend/index.html`](../../frontend/index.html) provides the `#root` element and loads `src/main.js`.
2. [`frontend/src/main.js`](../../frontend/src/main.js) reads the browser pathname, selects a component from the `pages` map, and mounts it with React’s `createRoot`. The root path and unrecognized paths render Login.
3. The same entry point renders [`NavBar.jsx`](../../frontend/src/components/NavBar.jsx) above application pages. Login, Register, and Register Thanks hide the navbar.

## Pages

| URL | Source | What it does |
| --- | --- | --- |
| `/` | [`Login.jsx`](../../frontend/src/pages/Login.jsx) | Reads the username and password, submits them to Express, and displays errors below the form. It saves the returned token in tab-scoped `sessionStorage` and opens Devices on success. |
| `/register` | [`Register.jsx`](../../frontend/src/pages/Register.jsx) | Collects username, email, full name, and password. It compares the password fields and submits account details to Express. The role selector is UI-only and Express assigns Viewer to public registrations. |
| `/register/thanks` | [`RegisterThanks.jsx`](../../frontend/src/pages/RegisterThanks.jsx) | Confirms successful registration and returns to Login after three seconds. The link lets the user return immediately. |
| `/dashboard` | [`Dashboard.jsx`](../../frontend/src/pages/Dashboard.jsx) | Shows four sample device counts and a **Needs attention** list of two sample devices. **Open device list** leads to Devices. |
| `/devices` | [`Devices.jsx`](../../frontend/src/pages/Devices.jsx) | Renders sample summary cards and a device table. The **Add Device** dialog adds a device to React state for the current page visit. |
| `/topology` | [`Topology.jsx`](../../frontend/src/pages/Topology.jsx) | Heading-only placeholder for the network topology view. |
| `/settings` | [`Settings.jsx`](../../frontend/src/pages/Settings.jsx) | Groups time zone and clock format with a live preview. The page can display English or Thai, and the browser remembers the selections. |
| `/account` | [`Account.jsx`](../../frontend/src/pages/Account.jsx) | Loads the signed-in user’s full name, username, email, and role. The Session section handles logout and returns to Login. |

Each walkthrough follows the source line by line.

- [Login](login.md)
- [Register](register.md)
- [Registration thank-you](register-thanks.md)
- [Dashboard](dashboard.md)
- [Devices](devices.md)
- [Topology](topology.md)
- [Settings](settings.md)
- [Account](account.md)

## Reusable components

| Component | Responsibility |
| --- | --- |
| [`NavBar.jsx`](../../frontend/src/components/NavBar.jsx) | Renders the Dashboard, Devices, Topology, Settings, and Account links. The NIMS text link refreshes the current page. |
| [`SummaryCard.jsx`](../../frontend/src/components/SummaryCard.jsx) | Renders a metric label and value on Dashboard and Devices. It accepts `title`, `value`, and optional `status` and `description` props. |
| [`DeviceList.jsx`](../../frontend/src/components/DeviceList.jsx) | Takes a `devices` array and renders a table with device name, type, IP address, status, and location. Each row uses the device ID as its React key. |

## Authentication and API requests

The frontend sends requests with `fetch` inside the page components. [`vite.config.js`](../../frontend/vite.config.js) forwards relative `/api` requests to Express at `127.0.0.1:3000` during development. Register currently calls that Express address directly.

| Action | Request | Frontend behavior |
| --- | --- | --- |
| Register | `POST /api/auth/register` | Sends `username`, `email`, `full_name`, and `password`. A successful response opens the thank-you page. |
| Log in | `POST /api/auth/login` | Sends `username` and `password`. On success, Login saves the returned token as `nimsSessionToken` and opens Devices. |
| Load profile | `GET /api/test/protected` | Sends the token in the `Authorization` header as a bearer token. Account displays the response’s `user` object. A missing token or HTTP 401 returns the user to Login. |
| Log out | `POST /api/auth/logout` | Sends the same bearer token. On success or HTTP 401, Account clears the saved token and returns to Login. Other failures display an error and allow a retry. |

Account checks the session when it loads. The other application pages currently render without a frontend route guard.

## Device data and the Add Device dialog

[`Devices.jsx`](../../frontend/src/pages/Devices.jsx) owns the device array and uses a React ref to open and close the native dialog. The form reads the name, type, management IP, and location with `FormData`. **Save device** assigns a local ID and an **Unknown** status, adds the row to the device array, resets the form, and closes the dialog. **Cancel** closes the dialog without adding a device.

Refreshing the page resets the device array to sample data. Summary counts are static samples. The page has TODOs for fetching the signed-in user’s devices from Express and appending the saved record returned by the API. Express will determine ownership from the session.

## Frontend directories and scripts

| Location | Purpose |
| --- | --- |
| `frontend/public/` | Reserved for static assets served directly by Vite. |
| `frontend/src/pages/` | Route-level UI, form handlers, and page state. |
| `frontend/src/components/` | Shared navigation, cards, and the device table. |
| `frontend/src/locales/` | JSON translation dictionaries for the Settings page. |
| `frontend/src/services/` | Reserved for shared API clients. Requests currently live in the pages. |
| `frontend/src/styles/` | Reserved for shared stylesheets. |
| [`frontend/package.json`](../../frontend/package.json) | Defines `dev` for the Vite server, `build` for the production bundle, and `preview` for serving that bundle locally. |

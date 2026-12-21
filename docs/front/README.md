# NIMS frontend walkthrough

The React frontend uses JavaScript and JSX. Vite serves it locally and builds the production assets into `frontend/dist/`. See the [local setup guide](../local-setup-cli.md) to start the app.

## Entry point and navigation

1. [index.html](../../frontend/index.html) provides `#root` and loads the React entry point.
2. [main.js](../../frontend/src/main.js) selects a page from the URL path. The root and unknown paths open Login.
3. The entry point wraps the selected page in the locale provider and shows the navigation on Dashboard, Devices, Topology, Settings, and Account. Login and the two registration screens use a layout without the navigation bar.
4. [NavBar.jsx](../../frontend/src/components/NavBar.jsx) links to the five application pages. Clicking NIMS reloads the current page.
5. [LocaleProvider.jsx](../../frontend/src/locales/LocaleProvider.jsx) reads the language from browser local storage, updates the page language, and supplies English, Thai, or Japanese labels. The [language selector](../../frontend/src/components/LanguageSelect.jsx) is available in navigation and Settings.

## Login and registration

1. Login sends the username and password to `POST /api/auth/login`.
2. On success, it stores the token in tab-scoped `sessionStorage` and opens Devices. Login errors appear below the form. A successful sign-in also marks the first inventory visit for a background ping check. [Login.jsx](../../frontend/src/pages/Login.jsx)
3. Registration collects username, password, password confirmation, email, and full name. It checks the password confirmation before submitting.
4. The registration screen displays a role selector. The server creates public registrations with the Viewer role. The form sends the account fields to `POST /api/auth/register` and opens the thank-you screen on success. [Register.jsx](../../frontend/src/pages/Register.jsx)
5. The thank-you screen returns to Login after three seconds and includes a link to return immediately. [RegisterThanks.jsx](../../frontend/src/pages/RegisterThanks.jsx)

## Shared inventory

1. Dashboard and Devices load the current user's saved inventory through `GET /api/devices`. The shared request helper supplies the bearer token.
2. A `401` clears the token and redirects to Login. Other load failures appear on the page. The inventory hook cancels the pending request when the page unmounts. [deviceInventory.js](../../frontend/src/services/deviceInventory.js)
3. Both pages use the same count cards for Total, Unknown, Online, Warning, and Offline. Counts display a dash while the inventory loads. [DeviceSummary.jsx](../../frontend/src/components/DeviceSummary.jsx)
4. On the first inventory visit after sign-in, the shared inventory hook displays the saved list and starts an asynchronous check through `POST /api/devices/initial-check`. When replies arrive, it updates the displayed status and reply time for matching devices.
5. Both pages use the same table for name, type, IP, status, location, and last ping reply. The table displays an empty message when there are no saved devices. [DeviceList.jsx](../../frontend/src/components/DeviceList.jsx)

## Dashboard

1. Dashboard shows the inventory count cards and a read-only list of every saved device, including online devices such as SW1.
2. **Needs attention** lists only devices marked Warning or Unreachable. It shows the saved name and location and links to the Devices page.
3. Opening Dashboard after adding, editing, or scanning devices loads the saved inventory again. [Dashboard.jsx](../../frontend/src/pages/Dashboard.jsx)

## Devices

1. **Add Device** opens a blank dialog for name, type, management IP, and location.
2. The **⋯** button at the end of an existing row opens the Edit action. Edit opens the same dialog with the current details.
3. The dialog submits `POST /api/devices` for new devices or `PUT /api/devices/:id` for edits. While saving, submission is disabled. Validation and duplicate-IP errors appear inside the dialog.
4. A successful save updates the visible list and counts. Changing the management IP clears the previous reply time and returns the device to Unknown. [Devices.jsx](../../frontend/src/pages/Devices.jsx)
5. **Load server interfaces** calls `GET /api/network/host`. An administrator can select an eligible interface and run an on-demand scan through `POST /api/network/scan`.
6. Results show responding addresses in ascending order, with any saved name and type, response time, and check time. A responding unsaved address appears as an **End device**. **Add to Devices** opens the Add Device form with that IP filled in. [NetworkDiscovery.jsx](../../frontend/src/components/NetworkDiscovery.jsx)
7. A reply makes a saved device Online. One or two misses show Warning, and three show Unreachable. Last checked displays the latest probe, while Last ping reply retains the most recent successful response. Check errors appear beside Last checked and preserve the previous health state. [Network discovery implementation](../network-discovery.md)

8. **Check history** in the row menu opens the latest ping observations and an outage summary. It uses the selected clock format and time zone. [Device check history](../device-check-history.md)
9. **Remove** in the row menu prompts for confirmation, removes the device, and removes it from future monitoring.

## Topology, Settings, and Account

1. Topology displays the translated page heading as a placeholder. [Topology.jsx](../../frontend/src/pages/Topology.jsx)
2. Settings saves language, time zone, and 12- or 24-hour clock selections in the browser. The date and time section shows a preview. Scan results and last-ping times in Devices and Dashboard use that same clock format and time zone when displayed. [Settings.jsx](../../frontend/src/pages/Settings.jsx)
3. Administrators can select a subnet, test a known device IP, and view the five-minute check interval and last automatic check time under **Network Monitoring**. [NetworkMonitoring.jsx](../../frontend/src/components/NetworkMonitoring.jsx)
4. Account fetches the signed-in user's name, username, email, and role from `GET /api/test/protected`. An absent or expired session returns to Login.
5. **Log out** calls `POST /api/auth/logout`. Success or an expired session clears the local token and returns to Login. A network or server error presents a retry message. [Account.jsx](../../frontend/src/pages/Account.jsx)

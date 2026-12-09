# Dashboard page line by line

The /dashboard page gives a sample overview of device counts and lists two devices that need attention. [Dashboard.jsx](../../frontend/src/pages/Dashboard.jsx)

## Header and summary cards

| Line | What it does |
| ---: | --- |
| 1 | Imports the shared `SummaryCard` component. |
| 2 | Blank line for readability. |
| 3 | Defines and exports the Dashboard route component. |
| 4 | Begins the component's JSX return. |
| 5 | Opens the main content area and adds the `dashboard-page` class. |
| 6 | Opens the page header. |
| 7 | Shows **Dashboard** as the main heading. |
| 8 | Describes the page and identifies the displayed data as sample data. |
| 9 | Closes the header. |
| 10 | Blank line for readability. |
| 11 | Opens the summary section and names it **Device counts** for assistive technology. |
| 12 | Displays the sample total of 248 registered devices. |
| 13 | Displays the sample count of 235 online devices and labels them reachable. |
| 14 | Displays the sample count of 8 devices with warnings and labels them degraded. |
| 15 | Displays the sample count of 5 offline devices and labels them unreachable. |
| 16 | Closes the summary section. |
| 17 | Blank line for readability. |

## Needs attention list

| Line | What it does |
| ---: | --- |
| 18 | Opens a section named by its **Needs attention** heading. |
| 19 | Groups the section heading and the link into a header. |
| 20 | Displays the heading and supplies its ID for the section label. |
| 21 | Links to the complete device list at `/devices`. |
| 22 | Closes the section header. |
| 23 | Blank line for readability. |
| 24 | Opens the unordered list of sample devices that need attention. |
| 25 | Starts the Switch-05 entry. |
| 26 | Emphasizes the device name and adds a space before the next field. |
| 27 | Shows Floor 3 as the location and adds a space before the status. |
| 28 | Displays the Warning status and records its value in `data-status`. |
| 29 | Closes the Switch-05 entry. |
| 30 | Starts the AP-Guest entry. |
| 31 | Emphasizes the device name and adds a space before the next field. |
| 32 | Shows Lobby as the location and adds a space before the status. |
| 33 | Displays the Offline status and records its value in `data-status`. |
| 34 | Closes the AP-Guest entry. |
| 35 | Closes the attention list. |
| 36 | Closes the attention section. |
| 37 | Closes the main content area. |
| 38 | Ends the returned JSX expression. |
| 39 | Closes the Dashboard component. |

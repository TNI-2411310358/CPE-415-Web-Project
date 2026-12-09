# Devices page line by line

The /devices page shows summary cards and a sample device list. Its Add Device dialog stores new rows in React state for the current page visit. [Devices.jsx](../../frontend/src/pages/Devices.jsx)

## Imports and sample data

| Line | What it does |
| ---: | --- |
| 1 | Imports the shared `SummaryCard` component used to show device counts. |
| 2 | Imports `DeviceList`, which renders the devices table. |
| 3 | Imports `useRef` for the dialog and `useState` for the device list. |
| 4 | Blank line for readability. |
| 5 | Starts the array that supplies the first rows in the device table. |
| 6 | Opens the first sample device object. |
| 7 | Assigns the first device ID. |
| 8 | Names the device Router-Main. |
| 9 | Categorizes it as a Router. |
| 10 | Sets its sample management IP address. |
| 11 | Marks the device Online. |
| 12 | Sets its location to Network Core. |
| 13 | Closes the first device object. |
| 14 | Opens the second sample device object. |
| 15 | Assigns the second device ID. |
| 16 | Names the device Switch-05. |
| 17 | Categorizes it as a Switch. |
| 18 | Sets its sample management IP address. |
| 19 | Marks the device Warning. |
| 20 | Sets its location to Floor 3. |
| 21 | Closes the second device object. |
| 22 | Opens the third sample device object. |
| 23 | Assigns the third device ID. |
| 24 | Names the device AP-Guest. |
| 25 | Categorizes it as an Access Point. |
| 26 | Sets its sample management IP address. |
| 27 | Marks the device Offline. |
| 28 | Sets its location to Lobby. |
| 29 | Closes the third device object. |
| 30 | Closes the initial device array. |
| 31 | Blank line for readability. |
| 32 | Starts a separate array of sample summary counts. |
| 33 | Defines the Total Devices card with a sample value of 248. |
| 34 | Defines the Online card with a sample value of 235 and an online status. |
| 35 | Defines the Warning card with a sample value of 8 and a warning status. |
| 36 | Defines the Offline card with a sample value of 5 and an offline status. |
| 37 | Closes the summary array. |
| 38 | Blank line for readability. |

## Page state and device creation

| Line | What it does |
| ---: | --- |
| 39 | Defines and exports the Devices page component. |
| 40 | Creates a ref that will hold the mounted dialog element. |
| 41 | Marks where the device list should eventually be fetched from Express. |
| 42 | Records that the API should scope the query to the signed-in user's devices. |
| 43 | Initializes the list state from the sample devices. Updating this state redraws the table. |
| 44 | Blank line for readability. |
| 45 | Defines the handler for submitting the Add Device form. |
| 46 | Prevents the browser's default form submission. |
| 47 | Keeps a reference to the submitted form element. |
| 48 | Reads the submitted fields into a `FormData` object. |
| 49 | Blank line for readability. |
| 50 | Starts the device object that will go into the list. |
| 51 | Creates a unique client-side ID for the row. |
| 52 | Reads the device name and trims leading and trailing whitespace. |
| 53 | Reads the selected device type. |
| 54 | Reads and trims the management IP field. |
| 55 | Sets the initial status to Unknown because the prototype has no monitoring result for the new device. |
| 56 | Reads and trims the optional location. |
| 57 | Closes the new device object. |
| 58 | Blank line for readability. |
| 59 | Marks where to save the device through the API and use the server's saved record. |
| 60 | Records that Express should derive ownership from the authenticated session. |
| 61 | Creates an updated device array by appending the new row to the previous state. |
| 62 | Resets the form fields. |
| 63 | Closes the Add Device dialog. |
| 64 | Ends the submit handler. |
| 65 | Blank line for readability. |

## Page heading, cards, and modal trigger

| Line | What it does |
| ---: | --- |
| 66 | Begins the JSX returned by Devices. |
| 67 | Opens the main content area and adds the `devices-page` class. |
| 68 | Shows **Devices** as the main heading. |
| 69 | Shows the subtitle below the heading. |
| 70 | Opens the summary section and names it **Device counts** for assistive technology. |
| 71 | Loops through the summary objects and reads each card's title, value, and status. |
| 72 | Begins a `SummaryCard` element. |
| 73 | Uses the title as the React key for this card. |
| 74 | Passes the label to the card component. |
| 75 | Passes the displayed count. |
| 76 | Passes the optional status string. |
| 77 | Closes the card element. |
| 78 | Closes the mapping expression. |
| 79 | Closes the summary section. |
| 80 | Blank line for readability. |
| 81 | Renders a regular button that opens the native modal with `showModal()`. |
| 82 | Displays **Add Device** as the button label. |
| 83 | Closes the modal trigger button. |
| 84 | Blank line for readability. |
| 85 | Opens the dialog element in the markup, attaches its ref, and associates it with the title below. |
| 86 | Gives the dialog its visible and accessible title. |
| 87 | Blank line for readability. |

## Dialog fields, controls, and device table

| Line | What it does |
| ---: | --- |
| 88 | Connects form submission to `handleAddDevice`. |
| 89 | Opens the paragraph for the first field. |
| 90 | Starts the label that wraps the device name input. |
| 91 | Adds the required device name input and gives it the field name `name`. |
| 92 | Closes the device name label. |
| 93 | Closes the first field paragraph. |
| 94 | Opens the device type paragraph. |
| 95 | Starts the label that wraps the device type dropdown. |
| 96 | Shows **Type** and inserts a separating space. |
| 97 | Adds a required dropdown whose submitted name is `type`. |
| 98 | Provides an initial prompt with an empty value. |
| 99 | Adds Router as a selectable device type. |
| 100 | Adds Switch as a selectable device type. |
| 101 | Adds Server as a selectable device type. |
| 102 | Adds Access Point as a selectable device type. |
| 103 | Adds Other as a selectable device type. |
| 104 | Closes the dropdown. |
| 105 | Closes the device type label. |
| 106 | Closes the device type paragraph. |
| 107 | Opens the management IP paragraph. |
| 108 | Starts the label that wraps the management IP input. |
| 109 | Adds the required management IP field with a submitted name of `ipAddress`. |
| 110 | Closes the management IP label. |
| 111 | Closes the management IP paragraph. |
| 112 | Opens the location paragraph. |
| 113 | Starts the label that wraps the location input. |
| 114 | Adds the optional location field. |
| 115 | Closes the location label. |
| 116 | Closes the location paragraph. |
| 117 | Blank line for readability. |
| 118 | Creates a regular button that closes the dialog without submitting the form. |
| 119 | Shows **Cancel** as the button label. |
| 120 | Closes the Cancel button. |
| 121 | Adds the **Save device** submit button. |
| 122 | Closes the form. |
| 123 | Closes the dialog. |
| 124 | Blank line for readability. |
| 125 | Passes the current device array to `DeviceList`, including any rows added during this page visit. |
| 126 | Closes the main content area. |
| 127 | Ends the returned JSX expression. |
| 128 | Closes the Devices component. |

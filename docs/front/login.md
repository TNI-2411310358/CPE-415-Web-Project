# Login page line by line

The root route shows Login. The component submits credentials to Express, stores the returned session token, and opens Devices after a successful response. [Login.jsx](../../frontend/src/pages/Login.jsx)

## State and form submission

| Line | What it does |
| ---: | --- |
| 1 | Imports `useState` so the page can display feedback from a login attempt. |
| 2 | Blank line for readability. |
| 3 | Defines and exports the Login page component. |
| 4 | Stores the form's status message. The empty string leaves the message area empty initially. |
| 5 | Blank line for readability. |
| 6 | Defines the async submit handler so it can wait for the API response. |
| 7 | Stops the browser's default form navigation. |
| 8 | Collects the values from the form that owns the submit handler. |
| 9 | Clears any message left by a previous attempt. |
| 10 | Blank line for readability. |
| 11 | Starts the block that handles request and response failures. |
| 12 | Sends a request to the login endpoint through Vite's development proxy. |
| 13 | Sets the HTTP method to `POST`. |
| 14 | Tells Express to interpret the request body as JSON. |
| 15 | Starts converting the credentials object into a JSON string. |
| 16 | Reads the field named `username` for the request. |
| 17 | Reads the field named `password` for the request. |
| 18 | Finishes the credentials object and JSON conversion. |
| 19 | Closes the request options and waits for the response. |
| 20 | Parses the response body as JSON. |
| 21 | Checks that the HTTP request succeeded and the API reported a successful login. |
| 22 | Saves the returned token in this tab under `nimsSessionToken`. |
| 23 | Replaces the Login history entry with `/devices`. |
| 24 | Exits the handler after starting the redirect. |
| 25 | Closes the success branch. |
| 26 | Uses the API message as feedback when login does not succeed. |
| 27 | Catches failures such as an unavailable server or invalid JSON. |
| 28 | Displays a fallback connection message. |
| 29 | Closes the error handler. |
| 30 | Ends `handleSubmit`. |
| 31 | Blank line for readability. |

## Login form markup

| Line | What it does |
| ---: | --- |
| 32 | Begins the JSX returned by Login. |
| 33 | Opens a React Fragment so the heading and form can be siblings. |
| 34 | Renders the page's main heading. |
| 35 | Connects form submission to `handleSubmit`. |
| 36 | Associates the Username label with the input whose ID is `username`. |
| 37 | Defines the required username field with a browser autofill hint. Its `name` is the key that `FormData` reads. |
| 38 | Adds a line break after the username field. |
| 39 | Associates the Password label with the input whose ID is `password`. |
| 40 | Starts the password input element. |
| 41 | Sets the ID used by the label. |
| 42 | Sets the field name read by the submit handler. |
| 43 | Masks the characters typed into the field. |
| 44 | Hints that this is the password for an existing account. |
| 45 | Requires a value before normal browser form submission. |
| 46 | Closes the password input element. |
| 47 | Adds a line break after the password field. |
| 48 | Opens the paragraph containing the signup link. |
| 49 | Links users who need an account to `/register`. |
| 50 | Closes the signup paragraph. |
| 51 | Renders a submit button that triggers the form handler when validation passes. |
| 52 | Displays the status message in a region that assistive technology can announce. |
| 53 | Closes the form. |
| 54 | Closes the fragment. |
| 55 | Ends the returned JSX expression. |
| 56 | Closes the Login component. |

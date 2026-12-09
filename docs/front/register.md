# Register page line by line

The /register page confirms the two passwords, sends account details to Express, and opens the thank-you page when registration succeeds. [Register.jsx](../../frontend/src/pages/Register.jsx)

## Submit handler

| Line | What it does |
| ---: | --- |
| 1 | Defines and exports the Register page component. |
| 2 | Defines an async handler so registration can wait for Express. |
| 3 | Stops the browser's default form submission. |
| 4 | Blank line for readability. |
| 5 | Collects the values from the submitted form by field name. |
| 6 | Reads the first password field. |
| 7 | Blank line for readability. |
| 8 | Compares the password with the confirmation field. |
| 9 | Shows a browser alert when the values differ. |
| 10 | Ends the handler before it sends an API request. |
| 11 | Closes the password comparison. |
| 12 | Blank line for readability. |
| 13 | Starts the object that will be sent to Express. |
| 14 | Reads the username from the form. |
| 15 | Reads the email address from the form. |
| 16 | Reads the full name using the API field name `full_name`. |
| 17 | Adds the password value using object property shorthand. |
| 18 | Closes the registration payload. |
| 19 | Blank line for readability. |
| 20 | Marks the beginning of the request to Express. |
| 21 | Starts the block that handles request and response failures. |
| 22 | Starts the fetch call and waits for the response. |
| 23 | Uses the direct local Express URL for registration. |
| 24 | Opens the request options. |
| 25 | Sets the HTTP method to `POST`. |
| 26 | Opens the request headers. |
| 27 | Declares the request body as JSON. |
| 28 | Closes the headers object. |
| 29 | Converts the registration fields to JSON for the request body. |
| 30 | Closes the request options. |
| 31 | Closes the fetch call. |
| 32 | Blank line for readability. |
| 33 | Reads the response body as JSON. |
| 34 | Blank line for readability. |
| 35 | Checks for an unsuccessful HTTP response. |
| 36 | Displays the error message from Express in an alert. |
| 37 | Stops the handler before the success redirect. |
| 38 | Closes the HTTP error branch. |
| 39 | Blank line for readability. |
| 40 | Navigates to `/register/thanks` after a successful response. |
| 41 | Contains an old TODO. The fetch call above already sends the request to Express. |
| 42 | Blank line for readability. |
| 43 | Catches errors such as a failed connection or invalid JSON. |
| 44 | Logs the error for local debugging. |
| 45 | Shows a connection error alert to the user. |
| 46 | Closes the error handler. |
| 47 | Closes `handleSubmit`. |

## Registration form markup

| Line | What it does |
| ---: | --- |
| 48 | Begins the JSX returned by Register. |
| 49 | Opens a React Fragment around the form. |
| 50 | Connects form submission to `handleSubmit`. |
| 51 | Shows the form heading. |
| 52 | Links the Username label to its input. |
| 53 | Defines the required username field and its submitted name. |
| 54 | Adds a line break after the username field. |
| 55 | Links the Password label to its input. |
| 56 | Starts the password input element. |
| 57 | Sets the input ID used by the label. |
| 58 | Sets the field name read into the payload. |
| 59 | Masks the entered password characters. |
| 60 | Hints to password managers that the user is choosing a new password. |
| 61 | Requires a password value. |
| 62 | Closes the first password input. |
| 63 | Adds a line break before confirmation. |
| 64 | Links the Confirm password label to its input. |
| 65 | Starts the confirmation input. |
| 66 | Sets the confirmation input ID. |
| 67 | Sets the field name used by the password comparison. |
| 68 | Masks the confirmation characters. |
| 69 | Marks the confirmation as part of choosing a new password. |
| 70 | Requires a confirmation value. |
| 71 | Closes the confirmation input. |
| 72 | Adds a line break before the email field. |
| 73 | Links the Email label to its input. |
| 74 | Starts the email input. |
| 75 | Sets the email input ID. |
| 76 | Sets the field name collected for the API request. |
| 77 | Uses the browser's email input and built-in format validation. |
| 78 | Hints that the browser can offer a saved email address. |
| 79 | Requires an email value. |
| 80 | Closes the email input. |
| 81 | Adds a line break before the full-name field. |
| 82 | Links the Full name label to its input. |
| 83 | Starts the full-name input. |
| 84 | Sets the input ID used by the label. |
| 85 | Sets the submitted field name to `full_name`. |
| 86 | Uses a text input. |
| 87 | Hints that the browser can offer a saved full name. |
| 88 | Requires a full-name value. |
| 89 | Closes the full-name input. |
| 90 | Adds a line break before the role selector. |
| 91 | Links the Role label to the dropdown. |
| 92 | Defines the dropdown and preselects Viewer. The submit handler leaves this field out of the payload. |
| 93 | Adds the Viewer option. Express assigns Viewer to public registrations. |
| 94 | Adds the Administrator option for the UI. |
| 95 | Closes the dropdown and inserts a space. |
| 96 | Adds a line break before the submit button. |
| 97 | Renders the button that submits the registration form. |
| 98 | Closes the form. |
| 99 | Closes the fragment. |
| 100 | Ends the returned JSX expression. |
| 101 | Closes the Register component. |

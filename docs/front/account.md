# Account page line by line

The `/account` page reads the session token saved by Login, asks Express for the signed-in user's profile, and displays the result. The same page sends the logout request and returns the user to Login after the session ends. [Account.jsx](../../frontend/src/pages/Account.jsx) · [Login.jsx](../../frontend/src/pages/Login.jsx)

## Imports and component state

| Line | What it does |
| ---: | --- |
| 1 | Imports `useState` to store values that affect the page and `useEffect` to load the profile after React renders it. |
| 2 | Separates the import from the component. |
| 3 | Defines and exports the `Account` component so `main.js` can render it at `/account`. |
| 4 | Starts `user` at `null`. Calling `setUser` with the API result updates the profile fields. |
| 5 | Sets the initial status message to **Loading profile…**. |
| 6 | Starts `loggingOut` at `false`. This state controls the logout button while a request is running. |
| 7 | Starts `logoutError` as an empty string. |
| 8 | Adds spacing after the state declarations. |
| 9 | Adds spacing before the logout handler. |

## Logout handler

| Line | What it does |
| ---: | --- |
| 10 | Defines `handleLogout` as an async function so it can wait for the logout request. |
| 11 | Reads the session token previously saved in this tab's `sessionStorage`. |
| 12 | Marks logout as in progress. React disables the button on the next render. |
| 13 | Clears any error shown by a previous logout attempt. |
| 14 | Separates the state updates from the request logic. |
| 15 | Opens a `try` block for the request and the subsequent browser actions. |
| 16 | Sends a logout request only when a token is present. With no token, execution goes directly to local cleanup on line 27. |
| 17 | Calls the Express logout endpoint and waits for its response. |
| 18 | Sets the request method to `POST`. |
| 19 | Sends the session token in the `Authorization` header using the Bearer scheme. |
| 20 | Closes the request options and the `fetch` call. |
| 21 | Separates the request from its response check. |
| 22 | Checks whether the request failed with a status other than HTTP 401. An unauthorized response can follow the same local cleanup path as a successful logout. |
| 23 | Throws an error so an unexpected HTTP failure reaches the `catch` block. |
| 24 | Closes the response check. |
| 25 | Closes the branch that makes the request when a token exists. |
| 26 | Separates the request branch from local cleanup. |
| 27 | Removes the saved session token from this tab. |
| 28 | Navigates to Login and replaces the Account entry in the browser history. |
| 29 | Starts the failure handler. Network errors and the error from line 23 reach this block. |
| 30 | Sets the message the page will show if logout fails. |
| 31 | Resets the button to its normal state so the user can retry. |
| 32 | Closes the failure handler. |
| 33 | Ends `handleLogout`. |

## Loading the current user

| Line | What it does |
| ---: | --- |
| 34 | Starts the effect that loads the profile after the Account page mounts. |
| 35 | Reads the session token for the profile request. |
| 36 | Separates the token lookup from the missing-token check. |
| 37 | Checks whether this tab has a token. |
| 38 | Sends the user to Login if there is no token. |
| 39 | Exits the effect early to skip the profile request. |
| 40 | Closes the missing-token branch. |
| 41 | Separates the early return from request setup. |
| 42 | Creates an `AbortController` so the page can cancel the request when it unmounts. |
| 43 | Separates request setup from the loading function. |
| 44 | Defines `loadProfile` as an async function inside the effect. |
| 45 | Opens a `try` block for fetching and reading the profile. |
| 46 | Calls `/api/test/protected`. Since the options omit a method, `fetch` makes a GET request. |
| 47 | Sends the bearer token so Express can identify the signed-in user. |
| 48 | Passes the controller's signal to `fetch` so cleanup can abort the request. |
| 49 | Closes the request options and the `fetch` call. |
| 50 | Separates the request from its response checks. |
| 51 | Handles HTTP 401, which means Express rejected the session for this request. |
| 52 | Removes the rejected token from this tab. |
| 53 | Returns the user to Login. |
| 54 | Stops the function before it tries to read a profile from the unauthorized response. |
| 55 | Closes the HTTP 401 branch. |
| 56 | Separates the session check from the general HTTP error check. |
| 57 | Throws an error for any other unsuccessful HTTP response. |
| 58 | Separates response validation from data parsing. |
| 59 | Waits for the response body to be parsed as JSON. |
| 60 | Stores the returned `user` object in React state. |
| 61 | Clears the loading message after the profile is ready. |
| 62 | Starts the error handler for network, HTTP, or JSON parsing failures. |
| 63 | Checks whether the request was deliberately canceled. |
| 64 | Displays a profile error when the request failed for another reason. |
| 65 | Closes the cancellation check. |
| 66 | Closes the error handler. |
| 67 | Ends `loadProfile`. |
| 68 | Separates the function definition from the call. |
| 69 | Starts loading the profile. |
| 70 | Returns a cleanup function that React calls when Account unmounts. |
| 71 | Ends the effect. The empty dependency list keeps state updates from triggering another fetch. |
| 72 | Separates the effect from the rendered JSX. |

## Header and profile fields

| Line | What it does |
| ---: | --- |
| 73 | Begins returning the component's JSX. |
| 74 | Opens the main content area and assigns the `account-page` class. |
| 75 | Opens the page header. |
| 76 | Shows **Account** as the page's main heading. |
| 77 | Describes the information on the page. |
| 78 | Closes the header. |
| 79 | Separates the header from the profile section. |
| 80 | Opens the profile section and gives it the accessible name of the heading identified by `account-profile-title`. |
| 81 | Renders that **Profile** heading. |
| 82 | Renders the loading or error message in a status region that assistive technology can announce. |
| 83 | Opens a description list for profile labels and values. |
| 84 | Groups the full-name label with its value. |
| 85 | Labels the first value **Full name**. |
| 86 | Displays `user.full_name`. Optional chaining handles the initial `null` user, and `??` displays an em dash for a missing value. |
| 87 | Closes the full-name group. |
| 88 | Opens the username group. |
| 89 | Labels the next value **Username**. |
| 90 | Displays `user.username` or an em dash while the value is unavailable. |
| 91 | Closes the username group. |
| 92 | Opens the email group. |
| 93 | Labels the next value **Email**. |
| 94 | Displays `user.email` or an em dash while the value is unavailable. |
| 95 | Closes the email group. |
| 96 | Opens the role group. |
| 97 | Labels the last value **Role**. |
| 98 | Displays the role returned by Express, such as `viewer` or `admin`, or an em dash while the value is unavailable. |
| 99 | Closes the role group. |
| 100 | Closes the description list. |
| 101 | Closes the profile section. |
| 102 | Separates the profile and session sections. |

## Session controls

| Line | What it does |
| ---: | --- |
| 103 | Opens the session section and labels it with the Session heading. |
| 104 | Renders the **Session** heading. |
| 105 | Renders a regular button that calls `handleLogout` on click. It stays disabled while `loggingOut` is true. |
| 106 | Shows **Logging out…** during the request and **Log out** when the button is ready. |
| 107 | Closes the button. |
| 108 | Shows a logout error only when `logoutError` contains text. The alert role allows assistive technology to announce it. |
| 109 | Closes the session section. |
| 110 | Closes the main content area. |
| 111 | Ends the JSX return expression. |
| 112 | Closes the `Account` component function. |

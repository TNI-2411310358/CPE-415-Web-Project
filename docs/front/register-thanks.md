# Registration thank-you page line by line

Successful registration opens /register/thanks. This page offers an immediate link back to Login and redirects there automatically after three seconds. [RegisterThanks.jsx](../../frontend/src/pages/RegisterThanks.jsx)

## Redirect and page markup

| Line | What it does |
| ---: | --- |
| 1 | Imports `useEffect` to schedule a redirect after the page renders. |
| 2 | Blank line for readability. |
| 3 | Defines and exports the registration thank-you page. |
| 4 | Starts the effect that creates the redirect timer. |
| 5 | Schedules a redirect to `/` after 3,000 milliseconds. `replace` removes the thank-you page from the current history entry. |
| 6 | Returns a cleanup function that clears the timer if the page unmounts first. |
| 7 | Ends the effect. The empty dependency list keeps ordinary re-renders from restarting the timer. |
| 8 | Blank line for readability. |
| 9 | Begins the JSX returned by the component. |
| 10 | Opens the main content area. |
| 11 | Shows the registration confirmation heading. |
| 12 | Tells the user when the automatic redirect will happen. |
| 13 | Provides a link for returning to Login immediately. |
| 14 | Closes the main content area. |
| 15 | Ends the returned JSX expression. |
| 16 | Closes the component. |

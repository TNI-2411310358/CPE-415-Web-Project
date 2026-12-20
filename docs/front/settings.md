# Settings page line by line

Settings groups time zone and time format under Date & time. Its language selector loads the English or Thai strings for this page from JSON. All three choices are saved in the current browser. [Settings.jsx](../../frontend/src/pages/Settings.jsx)

## Dictionaries and storage keys

| Line | What it does |
| ---: | --- |
| 1 | Imports `useState` so the page can update whenever a preference changes. |
| 2 | Imports the English translation dictionary. |
| 3 | Imports the Thai translation dictionary. |
| 4 | Blank line for readability. |
| 5 | Groups the dictionaries by their language codes. |
| 6 | Maps each dropdown time zone value to a translated label key. An empty value means the browser's time zone. |
| 7 | Starts the mapping from preference names to browser storage keys. |
| 8 | Names the key used to store the language. |
| 9 | Names the key used to store the time zone. |
| 10 | Names the key used to store the time format. |
| 11 | Closes the storage key map. |
| 12 | Blank line for readability. |

## Reading preferences and formatting the preview

| Line | What it does |
| ---: | --- |
| 13 | Exports the component rendered at `/settings`. |
| 14 | Starts a state initializer that reads the saved choices when the page mounts. |
| 15 | Reads the saved language. |
| 16 | Reads the saved time zone. |
| 17 | Reads the saved time format. |
| 18 | Blank line for readability. |
| 19 | Starts constructing the initial preferences object. |
| 20 | Keeps a supported language or defaults to English. |
| 21 | Keeps a supported time zone or defaults to the browser zone. |
| 22 | Keeps the 12-hour choice or defaults to 24-hour time. |
| 23 | Closes the initial preferences object. |
| 24 | Closes the state initializer. |
| 25 | Reads the current preferences from state. |
| 26 | Selects the Settings strings from the chosen language dictionary. |
| 27 | Creates a date and time formatter using the selected language. |
| 28 | Includes a medium-length date in the preview. |
| 29 | Includes a short time in the preview. |
| 30 | Uses the selected time zone or the browser's default when the choice is empty. |
| 31 | Uses a 12-hour clock for `12` and a 00–23 clock for `24`. |
| 32 | Formats the current date at render time for the preview. |
| 33 | Blank line for readability. |
| 34 | Defines the change handler shared by all three dropdowns. |
| 35 | Reads the selected value and the preference name from the dropdown that fired the event. |
| 36 | Updates that preference in React state while keeping the other choices. |
| 37 | Saves the value under its matching browser storage key. |
| 38 | Ends the change handler. |
| 39 | Blank line for readability. |

## Date & time and language controls

| Line | What it does |
| ---: | --- |
| 40 | Begins the returned JSX. |
| 41 | Opens the main section and declares the selected text language for browsers and assistive technology. |
| 42 | Displays the translated Settings heading. |
| 43 | Blank line for readability. |
| 44 | Groups the date and time controls into one fieldset. |
| 45 | Shows the translated Date & time group label. |
| 46 | Blank line for readability. |
| 47 | Connects the translated Time zone label to its dropdown. |
| 48 | Renders the time zone selector, with its value controlled by React state. |
| 49 | Loops through the defined time zones and translation keys. |
| 50 | Creates an option with the translated label and time zone value. |
| 51 | Closes the option mapping expression. |
| 52 | Closes the time zone selector. |
| 53 | Blank line for readability. |
| 54 | Connects the translated Time format label to its dropdown. |
| 55 | Renders the time format selector using the current preference. |
| 56 | Adds the translated 12-hour option. |
| 57 | Adds the translated 24-hour option. |
| 58 | Closes the time format selector. |
| 59 | Blank line for readability. |
| 60 | Shows the date and time example in a status region that can announce changes. |
| 61 | Closes the Date & time group. |
| 62 | Blank line for readability. |
| 63 | Opens the localization fieldset. |
| 64 | Displays the translated Localization group label. |
| 65 | Connects the translated Language label to its dropdown. |
| 66 | Renders the language selector using the current language preference. |
| 67 | Adds English and marks the option's text as English. |
| 68 | Adds Thai and marks the option's text as Thai. |
| 69 | Closes the language selector. |
| 70 | Closes the localization group. |
| 71 | Closes the main content area. |
| 72 | Ends the returned JSX expression. |
| 73 | Closes the Settings component. |

## Translation files

Add matching keys under `settings` when changing the page text. [English dictionary](../../frontend/src/locales/en.json) · [Thai dictionary](../../frontend/src/locales/th.json)

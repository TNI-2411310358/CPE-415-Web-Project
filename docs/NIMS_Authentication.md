# NIMS Authentication -- Work Documentation

This document covers **only the Authentication features we developed
together** for the NIMS project. It describes the Backend files for
registration, login, logout, and authorization, as well as the Register
page integration with the Backend.

It does not cover files or features from other parts of the project that
were not part of our work.

------------------------------------------------------------------------

## 1. Technologies Used

  Item                 Technology
  -------------------- -------------------
  Backend              Node.js + Express
  Database             MySQL via XAMPP
  Database Driver      `mysql2/promise`
  Password Hashing     Node.js `scrypt`
  Token Hashing        SHA-256
  Connected Frontend   React
  API Requests         Fetch API

The database is `nims_db`. The Backend runs at `http://127.0.0.1:3000`.

------------------------------------------------------------------------

## 2. Backend Files Developed Together

### 2.1 `backend/src/config/db.js`

**Purpose:** Configures the MySQL connection and creates a Connection
Pool.

**Capabilities:** - Connects to the `nims_db` database. - Reads database
connection settings from Environment Variables. - Provides a Connection
Pool for other files to access the database.

### 2.2 `backend/src/controllers/authController.js`

**Purpose:** Receives requests from the Client and sends responses back.

**Capabilities:** - `register`: Receives registration data and calls the
Service. - `login`: Receives login credentials and returns the
authentication result. - `logout`: Receives a Token to process the
logout request. - Sets HTTP status codes and response messages.

### 2.3 `backend/src/services/authService.js`

**Purpose:** Handles the Business Logic for Authentication.

**Capabilities:** - Validates required registration fields. - Requires a
minimum Password length of 8 characters. - Checks for duplicate
Usernames and Email addresses. - Hashes Passwords with `scrypt` before
saving them. - Verifies Passwords during login. - Generates Tokens for
Sessions. - Sets the Token expiration period to 24 hours. - Revokes
Sessions during logout.

> Passwords are stored as hashes. The original plain-text Password is
> not stored in the database.

### 2.4 `backend/src/repositories/userRepository.js`

**Purpose:** Handles database operations for user information and
Sessions.

  Function                    Purpose
  --------------------------- ---------------------------------------
  `findUserByUsername()`      Finds a user by Username.
  `findUserByEmail()`         Finds a user by Email.
  `createUser()`              Inserts a new user.
  `findUserById()`            Finds a user by ID.
  `createUserSession()`       Saves a Session.
  `revokeUserSession()`       Revokes a Session.
  `findActiveUserSession()`   Finds a Session that is still active.

### 2.5 `backend/src/middleware/authMiddleware.js`

**Purpose:** Verifies a user's identity before allowing access to
protected APIs.

**Capabilities:** - Reads the Bearer Token from the Authorization
Header. - Hashes the Token with SHA-256 to look up the corresponding
Session. - Checks whether the Session is still valid. - Attaches user
information to `req.user` after successful verification. - Returns
`401 Unauthorized` if the Token is missing or invalid.

### 2.6 `backend/src/middleware/roleMiddleware.js`

**Purpose:** Checks the user's Role.

**Capabilities:** - Checks whether the user's Role is allowed to access
a Route. - Supports permission checks for Viewer and Admin roles. -
Returns `403 Forbidden` when the user does not have sufficient
permission.

### 2.7 `backend/src/routes/authRoutes.js`

**Purpose:** Defines the API endpoints for Authentication.

  Method   Endpoint               Purpose
  -------- ---------------------- -----------------------
  POST     `/api/auth/register`   Registers a new user.
  POST     `/api/auth/login`      Logs a user in.
  POST     `/api/auth/logout`     Logs a user out.

### 2.8 `backend/src/routes/testRoutes.js`

**Purpose:** Defines API endpoints for testing Authentication and the
Role Middleware.

  -----------------------------------------------------------------------
  Method                  Endpoint                Purpose
  ----------------------- ----------------------- -----------------------
  GET                     `/api/test/protected`   Tests whether the user
                                                  is authenticated.

  GET                     `/api/test/viewer`      Tests access for Viewer
                                                  and Admin roles.

  GET                     `/api/test/admin`       Tests access for the
                                                  Admin role.
  -----------------------------------------------------------------------

This file contains test routes. It is not part of the network-device
management features.

### 2.9 `backend/src/database/testConnection.js`

**Purpose:** Tests whether the Backend can connect to MySQL.

### 2.10 `backend/src/database/testRegister.js`

**Purpose:** Tests the registration process from the Backend.

### 2.11 `backend/src/app.js`

**Purpose:** Configures the Express Application.

**Relevant configuration:** - Enables CORS. - Enables the JSON Request
Body Parser. - Mounts `authRoutes` at `/api/auth`. - Mounts `testRoutes`
at `/api/test`.

### 2.12 `backend/server.js`

**Purpose:** Starts the Backend Server.

**Capabilities:** - Loads Environment Variables. - Reads the Port from
Environment Variables, or uses `3000` by default. - Starts the Express
Server at `127.0.0.1`.

### 2.13 `backend/package.json` and `backend/package-lock.json`

**Purpose:** Manage Backend Dependencies and installation details.

Dependencies relevant to this work include: - `express` - `mysql2` -
`dotenv` - `cors`

------------------------------------------------------------------------

## 3. Frontend Files Related to Our Work

### 3.1 `frontend/src/pages/Register.jsx`

**Purpose:** Connects the React registration page to the Register API.

**Changes made:** - Changed `handleSubmit` to support `async/await`. -
Sends registration data using Fetch API to `POST /api/auth/register`. -
Sends the data in JSON format. - Reads the response from the Backend. -
Displays an error message when registration fails. - Redirects to the
Register Thanks page only after successful registration.

Data sent to the Backend: - `username` - `email` - `full_name` -
`password`

> The Login page was not modified as part of this work.

### 3.2 `frontend/src/pages/Login.jsx`

This page already contained a request to the Login API in the code
provided for testing. However, we did not modify this file as part of
our work.

### 3.3 `frontend/src/pages/RegisterThanks.jsx`

This page displays a thank-you message after successful registration and
redirects to the Login page after 3 seconds. It does not submit
registration data to the Backend.

------------------------------------------------------------------------

## 4. Workflow

### 4.1 User Registration

1.  The user enters their information on the Register page.
2.  The Frontend checks whether Password and Confirm Password match.
3.  The Frontend sends the data to `POST /api/auth/register`.
4.  The Controller receives the request and calls `authService`.
5.  The Service validates the data and checks for duplicate Usernames
    and Email addresses.
6.  The Service hashes the Password.
7.  The Repository saves the user information to MySQL.
8.  The Backend sends the result back to the Frontend.
9.  If registration succeeds, the Frontend redirects to the Register
    Thanks page.

### 4.2 User Login

1.  The user sends their Username and Password to
    `POST /api/auth/login`.
2.  The Controller calls the Service.
3.  The Service finds the user and verifies the Password.
4.  If the credentials are valid, the system creates a Token and
    Session.
5.  The Backend returns the login result and Token.

### 4.3 Token and Role Verification

1.  The Client sends a request to a protected API with a Bearer Token.
2.  `authMiddleware` verifies the Token and Session.
3.  If the Route requires a specific Role, `roleMiddleware` checks the
    user's permission.
4.  Access is granted only if the required checks pass.

### 4.4 User Logout

1.  The Client sends a request to `POST /api/auth/logout` with a Bearer
    Token.
2.  The Controller calls the Service.
3.  The system revokes the Session associated with the Token.

------------------------------------------------------------------------

## 5. APIs Included in Our Work

  -----------------------------------------------------------------------
  Method                  Endpoint                Description
  ----------------------- ----------------------- -----------------------
  POST                    `/api/auth/register`    Creates a user account.

  POST                    `/api/auth/login`       Verifies login
                                                  credentials and creates
                                                  a Session.

  POST                    `/api/auth/logout`      Revokes a Session.

  GET                     `/api/test/protected`   Tests authentication.

  GET                     `/api/test/viewer`      Tests access for the
                                                  Viewer role.

  GET                     `/api/test/admin`       Tests access for the
                                                  Admin role.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 6. Role Management

During registration, the Backend assigns the default Role `viewer`. It
does not directly trust a Role value sent by the Frontend to determine
the user's permissions.

  -----------------------------------------------------------------------
  Role                                Intended use
  ----------------------------------- -----------------------------------
  `viewer`                            A regular user with the permissions
                                      defined by the system.

  `admin`                             An administrator with additional
                                      permissions where allowed by the
                                      Routes.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 7. Work Status Based on Confirmed Results

  -----------------------------------------------------------------------
  Item                                Status
  ----------------------------------- -----------------------------------
  MySQL connection                    Tested successfully.

  Register API                        Tested.

  Register Frontend integration with  Tested.
  Backend                             

  Login                               User confirmed that it was tested.

  Logout                              Code is implemented, but no
                                      confirmed test result was provided.

  Protected API                       Code is implemented, but no
                                      confirmed test result was provided.

  Role Middleware                     Code is implemented, but no
                                      confirmed test result was provided.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 8. Features Not Covered by This Document

This document does not describe or confirm the completion of other
project features, including: - Managing Routers, Switches, Servers, and
Access Points. - Managing IP Addresses, Subnets, and VLANs. - Monitoring
device status through Ping. - The Dashboard and device monitoring
history.

These features belong to other parts of the NIMS project and are outside
the scope of the Authentication work documented here.

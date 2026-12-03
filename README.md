# GrowTalkPlay - Milestone 3 Writeup
## Project Description
- Trey Custodio<br>
- CS-518 Fall 2026<br>
- Milestone 3 - 12/3/2026<br><br>

- **GrowTalkPlay** is a web application designed to guide parents through the process of helping their children develop speech skills. The application provides parents with an interface they can use to keep track of their child's progress as they complete daily activities and progress through four different learning milestones.<br>

- **Milestone 3** finalizes security features and dashboard protection, adds CRUD features for project-specific resources, implements more atrractive UI elements, and deploys the application over a public URL.

- *The **Milestone 2** Writeup is included below this one*

## Deployment Information
### Access the application at: https://growtalkplay.onrender.com/
- `Render` used to deploy the server and the client
- `Clever Cloud` used to deploy the database
### View my Personal Fork of the Repository here: https://github.com/TreyCustodio/GrowTalkPlay
## Technologies Used
### Frontend
- React
- Vite
### Backend
- Node.js
- Express.js
- chalk (for colorful success / failure messages)
- cookie-parser
### Database
- MySQL
### Email SMTP
- Nodemailer
### Security
- bcrypt
- cors
- dotenv
### Deployment
- Render for Server and Client
- Clever Cloud for Database

## Installation, Database, and Environment Setup
### Installing and running the application locally
1. Clone the repository by running `git clone https://github.com/odu-cs418-webprogramming/fall26-treycustodio.git` in your desired directory
2. Use `npm` to install the required **frontend** dependencies
    - `npm i react-router-dom`
    - `npm i react-recaptcha`
3. Use `npm` to install the required **backend** dependencies
    - `npm i express.js`
    - `npm i bcrypt`
    - `npm i dotenv`
    - `npm i cors`
    - `npm i mysql2`
    - `npm i nodemailer`
    - `npm i chalk`
    - `npm i cors`
    - `npm i cookie-parser`
    - `npm i helmet`
4. Create `milestone1.sql` in `phpMyAdmin` and import it into `./database`
5. Configure the following environment variables (*see `./env.example` for an example template*):
    - DB_HOST = 
    - DB_USER = 
    - DB_PASSWORD =
    - DB_NAME = 
    - SMTP_EMAIL=
    - SMTP_PASSWORD=
    - SESSION_SECRET=
6. Ensure that the application is configured to use sessions locally in `app.js`
    - Cookie arguments should be:
        - `secure: false`
        - `sameSite: "lax"`
7. Run the server locally by running `npm run dev` inside `./server`
8. Run the client locally by running `npm run dev` inside `./client`
9. Access your localhost in your browser

## Authentication Workflow
1. Sign up for a new account by clicking `Sign up`
2. Enter your `first name`, `last name`, `email address`, and `password` in the UI fields
3. `Confirm your password` and press `register`
4. Enter the `One-time Passcode` that is sent to your `email address` to `verify your email`
5. Proceed to the Dashboard
6. Click `Log out` to log out, keeping your dashboard protected
    - **your private user dashboard will remain protected**
7. Click `login` on the home screen to log back in
8. Enter the `email` and `password` you registered with.
9. Enter the `One-time Passcode` that is sent to your `email` to complete the `two-factor authentication`
10. Proceed to the Dashboard
11. Create journal entries to your liking

## Security Implementations
- Protection against clickjacking attacks is implemented on the Frontend and Backend.
- The frontend protections are implemented in `client/vite.config.js` and `main.jsx`
    - the content security policy and x-frame-options will block URLS from being injected into I-frames
- Backend protections are implemented with `helmet` in `app.js`
    - `helmet` prevents API calls from being injected into I-frames
- reCAPTCHA is implemented to ensure that all users are human
- Session Cookies are used to authenticate the user after login and protect their dashboard from intruders

## Database Tables
1. `user_info`
    - Primary Key: <u>u_id</u>
    - contains registration and login information for each user
    - contains one-time password, one-time password time frame, and user authentication status
2. `journal_entries`
    - Primary Key: (<u>u_id, entry_id</u>)
    - Foreign Key: *u_id* -> used to access `user_info` and `user_growth`
    - stores user journal entries
    - identifies each entry using a composite key
3. `user_growth`
    - Primary Key: <u>u_id</u>
    - stores information about the user's child and their progress

##  API Calls and Endpoints
| Method        | Endpoint                          | Purpose                                                       |
| ---           | ---                               | ---:                                                          |
| POST          | /api/user/otp/email               | Send the 'verify email' OTP to the user's email               |
| POST          | /api/user/otp/2fa                 | Send the 'two-factor authentication' OTP to the user's email  |
| POST          | /api/user/verify-otp              | Confirm the entered OTP is correct                            |
| POST          | /api/user/signup                  | Register a new user   |
| POST          | /api/user/login                   | Log the user in       |
| POST          | /api/user/login                   | Log the user out       |
| POST          | /api/user/journal/entry/new       | Store a new journal entry in the Database       |
| POST          | /api/user/verify-recaptcha        | Verify the user's reCAPTCHA token              |
| GET           | /api/user/profile                 | Fetch the user's data and confirm their session is authenticated |
| GET           | /api/user/profile/entries         | Fetch the user's journal entries and confirm their session is still authenticated |


## Known Issues and Bugs
### Daily Activity Feature
- `not yet implemented`

### User_growth Table
- columns implemented, but the table itself is not yet used in the application

### Email SMTP on deployed site
- the email SMTP is not configured for use over render's server hosting service, so right now users will not be able to receive their one-time passcode and authenticate themselves.
- I am currently working on fixing this issue.

## References
- Dr. Nasreen Arif's lecture notes on HTML, CSS, JavaScript, React, MySQL, PhpMyAdmin, and Express.js<br><br>
- React Router Overview:
https://www.w3schools.com/react/react_router.asp
<br><br>
- MySQL UPDATE Statement:
https://www.w3schools.com/mysql/mysql_update.asp
<br><br>
- List of useful SQL Commands:
https://gist.github.com/bradtraversy/c831baaad44343cc945e76c2e30927b3
<br><br>
- JavaScript Variable Scope Examples:
https://www.w3schools.com/js/js_let.asp
<br><br>
- Adding colors to the console!
https://www.geeksforgeeks.org/node-js/how-to-set-node-js-console-font-color/

## AI Use
### Codex AI
- Asked Codex to implement a strict end-to-end deadline for the `sendMail` function in `email.js` by creating a race condition which times out after a certain number of seconds.
    - This was implemented to help test email SMTP errors
- Asked how to ensure that Render would apply the protections against clickjacking on the frontend.
    - Altered `Response Headers` on Render.
- Added beautiful styling for the reCAPTCHA and error messages
- Added a `Home` button on signup/login pages
- Text alignment and centering for `Journal Entries`
- CSS styling for the `journal` page
- Helped create journal title matching algorithm in `journal.jsx`
<br><br><br>

---
<br><br><br>












# GrowTalkPlay - Milestone 2 Writeup
## Project Description
- Trey Custodio<br>
- CS-518 Fall 2026<br>
- Milestone 2 - 11/2/2026<br><br>

- **GrowTalkPlay** is a web application designed to guide parents through the process of helping their children develop speech skills. The application provides parents with an interface they can use to keep track of their child's progress as they complete daily activities and progress through four different learning milestones.<br>

- **Milestone 2** builds on the user registration process and implements a journal feature along with a more personalized user dashboard. Users can now create journal entries to take notes about activities that they performed with their child, giving them a space to reflect on their child's growth. In the future, a daily activity feature will be implemented, and the application will be fully deployed.

## Technologies Used
### Frontend
- React
- Vite
### Backend
- Node.js
- Express.js
- chalk (for colorful success / failure messages)
- cookie-parser
### Database
- MySQL
### Email SMTP
- Nodemailer
### Security
- bcrypt
- cors
- dotenv

## Installation, Database, and Environment Setup
### Installing Dependencies
1. Clone the repository by running `git clone https://github.com/odu-cs418-webprogramming/fall26-treycustodio.git` in your desired directory
2. Use `npm` to install the required **frontend** dependencies
    - `npm i react react-dom`
    - `npm i react-router-dom`
3. Use `npm` to install the required **backend** dependencies
    - `npm i express.js`
    - `npm i bcrypt`
    - `npm i dotenv`
    - `npm i cors`
    - `npm i mysql2`
    - `npm i nodemailer`
    - `npm i chalk`
    - `npm i cors`
    - `npm i cookie-parser`
4. Create `milestone1.sql` in `phpMyAdmin` and import it into `./database`
5. Configure the following environment variables (*see `./env.example` for an example template*):
    - DB_HOST = 
    - DB_USER = 
    - DB_PASSWORD =
    - DB_NAME = 
    - SMTP_EMAIL=
    - SMTP_PASSWORD=
    - SESSION_SECRET=
6. Run the server locally by running `npm run dev` inside `./server`
7. Run the client locally by running `npm run dev` inside `./client`
8. Access your localhost in your browser

### Database Tables
1. `user_info`
    - Primary Key: <u>u_id</u>
    - contains registration and login information for each user
    - contains one-time password, one-time password time frame, and user authentication status
2. `journal_entries`
    - Primary Key: (<u>u_id, entry_id</u>)
    - Foreign Key: *u_id* -> used to access `user_info` and `user_growth`
    - stores user journal entries
    - identifies each entry using a composite key
3. `user_growth`
    - Primary Key: <u>u_id</u>
    - stores information about the user's child and their progress
## Authentication Workflow
1. Sign up for a new account by clicking `Sign up`
2. Enter your `first name`, `last name`, `email address`, and `password` in the UI fields
3. `Confirm your password` and press `register`
4. Enter the `One-time Passcode` that is sent to your `email address` to `verify your email`
5. Proceed to the Dashboard
6. Click `Log out` to log out, keeping your dashboard protected
7. Click `login` on the home screen to log back in
8. Enter the `email` and `password` you registered with.
9. Enter the `One-time Passcode` that is sent to your `email` to complete the `two-factor authentication`
10. Proceed to the Dashboard


##  API Calls and Endpoints
| Method        | Endpoint                          | Purpose                                                       |
| ---           | ---                               | ---:                                                          |
| POST          | /api/user/otp/email               | Send the 'verify email' OTP to the user's email               |
| POST          | /api/user/otp/2fa                 | Send the 'two-factor authentication' OTP to the user's email  |
| POST          | /api/user/verify-otp              | Confirm the entered OTP is correct                            |
| POST          | /api/user/signup                  | Register a new user   |
| POST          | /api/user/login                   | Log the user in       |
| POST          | /api/user/login                   | Log the user out       |
| POST          | /api/user/journal/entry/new       | Store a new journal entry in the Database       |
| GET           | /api/user/profile                 | Fetch the user's data and confirm their session is authenticated |
| GET           | /api/user/profile/entries         | Fetch the user's journal entries and confirm their session is still authenticated |




## Known Issues and Bugs
### Daily Activity Feature
- `not yet implemented`

### User_growth Table
- columns implemented, but the table itself is not yet used in the application

## References
- Dr. Nasreen Arif's lecture notes on HTML, CSS, JavaScript, React, MySQL, PhpMyAdmin, and Express.js<br><br>
- React Router Overview:
https://www.w3schools.com/react/react_router.asp
<br><br>
- MySQL UPDATE Statement:
https://www.w3schools.com/mysql/mysql_update.asp
<br><br>
- List of useful SQL Commands:
https://gist.github.com/bradtraversy/c831baaad44343cc945e76c2e30927b3
<br><br>
- JavaScript Variable Scope Examples:
https://www.w3schools.com/js/js_let.asp
<br><br>
- Adding colors to the console!
https://www.geeksforgeeks.org/node-js/how-to-set-node-js-console-font-color/
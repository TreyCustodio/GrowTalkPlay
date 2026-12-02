# GrowTalkPlay - Milestone 1 Writeup
## Project Description
- Trey Custodio<br>
- CS-518 Fall 2026<br>
- Milestone 1 - 10/8/2026<br><br>

- **GrowTalkPlay** is a web application designed to guide parents through the process of helping their children develop speech skills. The application provides parents with an interface they can use to keep track of their child's progress as they complete daily activities and progress through four different learning milestones.<br>
- **Milestone 1** lays the foundation of the application by implementing the user registration process, login, email verification, two-factor authentication, logout, and protected access to the user's dashboard. **Milestone 2** will include project-specific features including a more personalized user dashboard and examples of daily activities that parents can do with their child to foster growth.

## Technologies Used
### Frontend
- React
- Vite
### Backend
- Node.js
- Express.js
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

## Authentication Workflow
1. Sign up for a new account by clicking `Sign up`
2. Enter your `first name`, `last name`, `email address`, and `password` in the UI fields
3. `Confirm your password` and press `register`
4. Enter the `One-time Passcode` that is sent to your `email address` to `verify your email`
5. Proceed to the `login` screen and press `login`
6. Enter the `One-time Passcode` that is sent to your `email` to complete the `two-factor authentication`
7. Proceed to the Dashboard


##  API Calls and Endpoints
| Method        | Endpoint                      | Purpose                                                       |
| ---           | ---                           | ---:                                                          |
| POST          | /api/user/otp/email                | Send the 'verify email' OTP to the user's email               |
| POST          | /api/user/otp/2fa                  | Send the 'two-factor authentication' OTP to the user's email  |
| POST          | /api/user/verify-otp              | Confirm the entered OTP is correct                            |
| POST          | /api/user/signup                  | Register a new user   |
| POST          | /api/user/login                   | Log the user in       |
|               |                               |                       |
| GET           | /api/user/profile                 | Fetch the user's data |

## Known Issues and Bugs
### Two-Factor Authentication and Email Verification
- Upon signing up or logging in, the server will send an email to the user which contains their One-time passcode (OTP). However, the application does not yet successfully verify the OTP.
### Sessions and Cookies
- `not yet implemented`
### User Dashboard
- `not yet implemented`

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
/**
 * =================================
 * ========== User Router ==========
 * Handle API CRUD Requests Sent by
 * the user, and store user data
 * inside the database.
 * 
 * CRUD Response code originally
 * written by Dr. Nasreen Arif.
 * Modified by Trey Custodio.
 * =================================
 */

import { Router } from "express";
import { connection } from "../utils/connection.js";
import { comparePassword, hashPassword } from "../utils/hash.js";
import { sendEmail } from "../utils/email.js";

const user = Router();

/**
 * ===================
 * GET User Data API
 * ===================
 */
user.get("/user/profile", (req, res) => {
    console.log(req);
    res.json({
        status: 200,
        message: "Fetched user data successfully",
        data: req.session.user
    })
    console.log("Fetched user data!");
})


/**
 * =====================
 * User Signup POST API
 * Create a new user
 * =====================
 */
user.post("/user/signup", async (req, res) => {
    console.log("POST Received...");
    try {
        console.log(connection)
        console.log(req.body)
        const {
            u_first_name,
            u_last_name,
            u_email,
            u_password,
            u_is_verified,
        } = req.body;

        // Confirm each of the fields are present
        if (!u_first_name || !u_last_name || !u_email || !u_password) {
            console.log("Error");
            return res.status(400).json({
                status: 400,
                message: "Missing required fields",
                data: null
            });
        }
        
        // Hash the password immediately
        const hashedPassword = hashPassword(u_password);
        
        // Insert the user into the database by performing Queries
        const [rows] = await connection.execute(
            `INSERT INTO user_info
            (u_first_name, u_last_name, u_email, u_password, u_is_verified)
            VALUES (?, ?, ?, ?, ?)`,
            [   
                u_first_name,
                u_last_name,
                u_email,
                hashedPassword,
                u_is_verified ?? 0,
            ]
        );

        // Complete and confirm the registration
        res.status(201).json({
            status: 201,
            message: "User created successfully",
            data: { insertId: rows.insertId }
        });

        // Create a session for the user
        // req.session.user = {
        //     u_id: userData.u_id,
        //     u_email: userData.u_email,
        //     u_first_name: userData.u_first_name,
        //     u_last_name: userData.u_last_name,
        //     u_is_admin: userData.u_is_admin,
        //     u_is_verified: userData.u_is_verified,
        // };

        console.log("Success");


    // Status 500 -> Error creating user
    } catch (err) {
        console.log(err.message);
        res.status(500).json({
        status: 500,
        message: err.message,
        data: null
        });
    }
});







/**
 * =========================
 * User Login POST API
 * Log an existing user in
 * =========================
 */

user.post("/user/login", async (req, res) => {
    console.log("Received POST Request for Login");
    try {
        // Grab the email and password from the request body
        const {u_email, u_password} = req.body || {}
        console.log(u_email, u_password);

        // Confirm the required fields are present
        if (!u_email || !u_password) {
            console.log("Error");
            return res.status(400).json({
                status: 400,
                message: "Email and password are required for login",
                data: null
            });
        }

        // Query the user database by email
        const [rows] = await connection.execute(
            "SELECT * FROM user_info WHERE u_email = ? LIMIT 1",
            [u_email]
        );

        // Return an error if we find no rows
        if (rows.length === 0) {
            return res.status(401).json({
                status: 401,
                message: "Invalid email or password",
                data: null
            });
        }

        // Get the user data
        const userData = rows[0];

        // Compare the password in the database to the provided password
        if (!comparePassword(u_password, userData.u_password)) {
            return res.status(401).json({
                status: 401,
                message: "Invalid email or password",
                data: null
            })
        }

        // Remove the password from userData to avoid sending it back to the client
        const {u_password: _, ...safeUser } = userData;
        
        // Generate OTP and store it in the DB
        // Dr. Arif's code:
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

        await connection.execute(
            `
          INSERT INTO email_otp (email, otp, expires_at)
          VALUES (?, ?, ?)
          ON DUPLICATE KEY UPDATE
            otp = VALUES(otp),
            expires_at = VALUES(expires_at)
          `,
            [u_email, otp, expiresAt]
        );

        // Send the OTP via email
        const subject = "GrowTalkPlay Login OTP";
        const body = `
          <h2>Login Verification</h2>
          <p>Your OTP is:</p>
          <h1 style="letter-spacing:2px;">${otp}</h1>
          <p>This OTP will expire in 5 minutes.</p>
        `;
        
        sendEmail(u_email, subject, body);

        return res.status(200).json({
            status: 200,
            message: "A one-time password has been sent to your email. Please verify to complete login",
            email: u_email
        });

    } catch (err) {
        console.log(err.message);
        return res.status(500).json({
            status: 500,
            message: err.message,
            data: null
        })
    }
});


/**
 * =======================
 * User Email verification
 * OTP POST API
 * =======================
 */
user.post('/user/verify-otp', async (req, res) => {
    console.log("Received POST Request for OTP...");

    try {
        const {email, otp} = req.body || {};
        console.log(req.body);
        // Ensure the requried info is present
        if (!email || !otp) {
            console.log("No email");
            return res.status(400).json({
                status: 400,
                message: "Email and OTP are required",
                data: null,
            });
        }

        // Get the necessary rows from the DB by email
        const [rows] = await connection.execute(
            `SELECT otp, expires_at FROM email_otp WHERE email = ? LIMIT 1`,
            [email]
        )
        
        // Fail if no rows match the query
        if (rows.length === 0) {
            console.log("No match in DB");
            return res.status(400).json({
                status: 400,
                message: "OTP not found. Please request again.",
                data: null,
            });
        }
        
        const record = rows[0];
        const expiresAt = new Date(record.expires_at);

        // Check the OTP expiration date
        if (Date.now() > expiresAt.getTime()) {
            console.log("Expired OTP");
            // Remove the email from the OTP DB
            await connection.execute(`DELETE FROM email_otp WHERE email = ?`, [email]);
            return res.status(400).json({
                status: 400,
                message: "OTP expired. Please request again.",
                data: null,
            });
        }
        
        // Check that the OTP input matches the actual OTP
        if (record.otp !== otp) {
            console.log("Incorrect OTP");
            return res.status(400).json({
                status: 400,
                message: "Invalid OTP.",
                data: null,
            });
        }

        // OTP is correct, so delete it from the data and authenticate the user
        await connection.execute(`DELETE FROM email_otp WHERE email = ?`, [email]);

        // Fetch the user from the DB
        const [userRows] = await connection.execute(
            "SELECT * FROM user_info WHERE u_email = ? LIMIT 1",
            [email]
        );

        const userRecord = userRows[0];

        // Return the safeUser (no password)
        const { u_password: _, ...safeUser } = userRecord;
        
        // Create session here...

        // Return the ok message
        return res.status(200).json({
            status: 200,
            message: "OTP verified. Login complete.",
            otp_required: false,
            data: safeUser,
        });

    } catch (err) {
        console.err("Failed verifying otp", err)
    }

    // console.log(req.body);
});


// Handle a basic GET Request
user.get('/', (req, res) => {
    res.json({
        "status":200,
        "message": "Response by get api"
    });

    console.log(`${req.method} request received from ${req.hostname}${req.ip} from path ${req.path} using ${req.protocol} with url ${req.url}`)
});  


export default user
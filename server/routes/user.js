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
import { generateOtp } from "../utils/generateOtp.js";

const user_id = 45;

async function sendOtp(process, req, res) {
    // Endpoint: /api/otp/
    // Get the email from the request
    const u_email = req.body?.email;
    console.log("Obtaining user data for email:", u_email)

    // Get the user's row in the database
    // const [rows] = await connection.execute(
    //         "SELECT * FROM user_info WHERE u_email = ? LIMIT 1",
    //         [u_email]
    // );

    // DEBUG OP
    const [rows] = await connection.execute(
            "SELECT * FROM user_info WHERE u_id = ? LIMIT 1",
            [user_id]
    );

    console.log("Rows:", rows);

    if (rows.length === 0) {
        return res.json({
        status: 404,
        message: "User not found",
        data: null
        })
    }

    // Generate OTP and store it in the DB
    const [otp, expiresAt] = generateOtp();
    
    await connection.execute(
        `
        UPDATE user_info
        SET otp = ?, otp_expiration_date = ?
        WHERE u_id = ?
        `,
        [otp, expiresAt, rows[0].u_id]
    );

    // Send the OTP via email
    let subject = "";
    if (process === "2fa") {
        subject = "GrowTalkPlay Two-Factor Authentication OTP";
    } else {
        subject = "GrowTalkPlay Email Verification OTP"
    }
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
}




const user = Router();

/**
 * ===================
 * GET User Data API
 * for Dashboard
 * (WIP)
 * ===================
 */
user.get("/user/profile", (req, res) => {
    res.json({
        status: 500,
        message: "Unable to fetch user data",
        data: null
    })
})



/**
 * ===================
 * GET Otp for
 * Email Verification
 * ===================
 */
user.post("/api/otp/email", async (req, res) => {
    sendOtp("email", req, res);
})


/**
 * ===================
 * GET Otp for
 * 2FA
 * ===================
 */
user.post("/api/otp/2fa", async (req, res) => {
    sendOtp("2fa", req, res);
})


/**
 * =======================
 * User Email verification
 * OTP POST API
 * =======================
 */
user.post('/api/verify-otp', async (req, res) => {
    console.log("Received POST Request for OTP...");

    try {
        // Obtain and display the email and otp
        const {email, otp} = req.body || {};
        console.log("Email and Otp:", email, otp);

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
            `SELECT otp, otp_expiration_date FROM user_info WHERE u_id = ? LIMIT 1`,
            [user_id]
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
        
        // Create session after successful OTP verification
        // req.session.user = {
        //     u_id: userRecord.u_id,
        //     u_email: userRecord.u_email,
        //     u_first_name: userRecord.u_first_name,
        //     u_last_name: userRecord.u_last_name,
        //     u_is_admin: userRecord.u_is_admin,
        //     u_is_verified: userRecord.u_is_verified,
        // };

        // req.session.isAuthenticated = true;

        // console.log(req.session.user)
        // console.log(req.session.isAuthenticated)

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



/**
 * =====================
 * User Signup POST API
 * Create a new user
 * =====================
 */
user.post("/user/signup", async (req, res) => {
    console.log("Signup POST Received...");
    try {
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
        
        // Compare the user's email to the DB
        const [matching_rows] = await connection.execute(
            "SELECT * FROM user_info WHERE u_email = ? LIMIT 1",
            [u_email]
        );

        if (matching_rows.length > 0) {
            console.log("Error: Found existing user");
            res.status(400).json({
                status: 400,
                message: "A user with the same email already exists",
                data: null
            });

            return;
        }
        
        // Hash the password immediately
        const hashedPassword = hashPassword(u_password);

        // Insert the user into the database by performing Queries
        const [info_rows] = await connection.execute(
            `INSERT INTO user_info
            (u_first_name, u_last_name, u_email, u_password, u_is_verified, account_creation)
            VALUES (?, ?, ?, ?, ?, CURRENT_DATE())`,
            [   
                u_first_name,
                u_last_name,
                u_email,
                hashedPassword,
                u_is_verified ?? 0,
            ]
        );

        // Create Otp and insert relevant information into the table
        const [otp, expiresAt] = generateOtp();

        const [otp_rows] = await connection.execute(
            `INSERT INTO email_otp
            (email, expires_at, otp)
            VALUES (?, ?, ?)`,
            [   
                u_email,
                expiresAt,
                otp,
            ]
        );

        // Complete and confirm the registration
        res.status(201).json({
            status: 201,
            message: "User created successfully",
            data: { insertId: info_rows.insertId }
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
        
        // Check if the user is blacklisted
        if (userData.blacklisted) {
            return res.status(403).json({
                status: 403,
                message: "Blacklisted user",
                data: null
            });
        }

        // Compare the password in the database to the provided password
        if (!comparePassword(u_password, userData.u_password)) {
            return res.status(401).json({
                status: 401,
                message: "Invalid email or password",
                data: null
            });
        } else {
            return res.status(200).json({
                status: 200,
                message: "Successful login. Sending over user verification status",
                data: userData.u_is_verified
            });
        }


        

    } catch (err) {
        console.log(err.message);
        return res.status(500).json({
            status: 500,
            message: err.message,
            data: null
        })
    }
});




// Resend the verification email
// user.post('/user/send-otp', async (req, res) => {
//     try {
//         const {u_email} = req.body || {};

//         // Generate OTP
//         const [otp, expiresAt] = generateOtp();
        
//         console.log(u_email);
//         // Store in DB
//         await connection.execute(
//             `
//           INSERT INTO email_otp (email, otp, expires_at)
//           VALUES (?, ?, ?)
//           ON DUPLICATE KEY UPDATE
//             otp = VALUES(otp),
//             expires_at = VALUES(expires_at)
//           `,
//             [u_email, otp, expiresAt]
//         );

//         // Send the OTP via email
//         const subject = "GrowTalkPlay Login OTP";
//         const body = `
//           <h2>Login Verification</h2>
//           <p>Your OTP is:</p>
//           <h1 style="letter-spacing:2px;">${otp}</h1>
//           <p>This OTP will expire in 5 minutes.</p>
//         `;
        
//         sendEmail(u_email, subject, body);

//         return res.status(200).json({
//             status: 200,
//             message: "A one-time password has been sent to your email. Please verify to complete login",
//             email: u_email
//         });

//     } catch(err) {
//         console.error("Error fetching user", err);
//     }
// })



// Handle a basic GET Request
// user.get('/', (req, res) => {
//     res.json({
//         "status":200,
//         "message": "Response by get api"
//     });

//     console.log(`${req.method} request received from ${req.hostname}${req.ip} from path ${req.path} using ${req.protocol} with url ${req.url}`)
// });  


export default user
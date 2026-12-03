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

import chalk from 'chalk';

/**
 * Console Logging Functions using Chalk
 */
function logStart(message) {
    console.log("\n=================================");
    console.log(message + "\n");
    console.log(chalk.green("=========== API START ==========="));
}

function logFail(message) {
    console.log(chalk.red(message));
    console.log(chalk.red("============ API END ============\n"));
}

function logSuccess(message) {
    console.log(chalk.green(message));
    console.log(chalk.green("============ API END ============\n"));
}

function logGreen(message) {
    console.log(chalk.green(message));
}

async function createSession(req, email) {
    // Fetch the user from the DB
    console.log("Fetching data from the database to create user's session...");
    const [userRows] = await connection.execute(
        "SELECT * FROM user_info WHERE u_email = ? LIMIT 1",
        [email]
    );

    const userRecord = userRows[0];

    // Return the safeUser (no password)
    const { u_password: _, ...safeUser } = userRecord;
    
    // Create session after successful OTP verification
    req.session.user = {
        u_id: userRecord.u_id,
        u_email: userRecord.u_email,
        u_first_name: userRecord.u_first_name,
        u_last_name: userRecord.u_last_name,
        u_is_verified: userRecord.u_is_verified,
    };

    req.session.isAuthenticated = true;

    console.log(chalk.yellow("Session user:"), req.session.user);
    console.log(chalk.yellow("Authentication status:"), req.session.isAuthenticated);
    logGreen("Session created!\n")
}

/**
 * Generate and send a one-time passcode to the user
 * @param {*} process specifies whether the user is verifying for '2FA' or for 'email' verification
 * @param {*} req the JSON request
 * @param {*} res the JSON response
 * @returns JSON Status Response
 */
async function sendOtp(process, req, res) {
    try{
        // Get the email from the request
        const u_email = req.body?.email;

        // DEBUG: Test for failure response
        // const u_email = res.body?.email;


        // Create Otp and store this information in the DB
        console.log("Generating Otp...")
        const [otp, expiresAt] = generateOtp();
        logGreen("Otp generated.\n")

        console.log(`Storing Otp info into row with email key: ${u_email}...`)
        const [otp_rows] = await connection.execute(
            `UPDATE user_info
            SET otp = ?,
                otp_expiration_date = ?
            WHERE u_email = ?`,
            [   
                otp,
                expiresAt,
                u_email
            ]
        );
        logGreen("Successfully stored OTP info.\n")

        // FAIL: User does not exist in DB
        // if (otp_rows.length === 0) {
        //     console.log(chalk.red(`\nFailed find user's email in the Database...`));
        //     console.log(chalk.red("============ API END ============\n"));

        //     return res.json({
        //     status: 404,
        //     message: "User not found",
        //     data: null
        //     })
        // }

        // Send the OTP via email
        console.log("Sending email with Otp...")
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
        
        await sendEmail(u_email, subject, body);
        
        // SUCCESS!
        console.log(chalk.green("\nSuccessfully sent One-time Passcode to the user's email!"));
        console.log(chalk.green("============ API END ============\n"));
        return res.status(200).json({
            status: 200,
            message: "A one-time password has been sent to your email. Please verify to complete login",
            email: u_email
        });
    
    // FAIL...
    } catch (err){
        logFail(`Failed to execute sendOtp() function...\nError: ${err.message}`);

        return res.status(500).json({
            status: 500,
            message: "Server failed to send one-time password to the user's email",
        });
    }
}

const user = Router();


/**
 * ===================
 * GET User Data API
 * for Dashboard
 * ===================
 */
user.get("/api/user/profile", (req, res) => {
    logStart("User Profile GET Received.\nExecuting User Profile API Protocol...");
    console.log("Checking session authentication data...");
    console.log(chalk.yellow("Session:"), req.session);
    console.log(chalk.yellow("User:"), req.session.user);
    console.log(chalk.yellow("Authentication status:"), req.session.isAuthenticated);
    if (!req.session || !req.session.isAuthenticated) {
        logFail("User is unauthorized.");
        return res.status(401).json({
            status: 401,
            message: "Unauthorized",
            data: null
        });
    }

    logSuccess("Successfully fetched user!");
    return res.status(200).json({
        status: 200,
        message: "Successfully fetched user data",
        data: req.session.user
    })
});



/**
 * ===================
 * GET User Data API
 * for Journal Entries
 * ===================
 */
user.get("/api/user/profile/entries", async (req, res) => {
    logStart("User Entries GET Received.\nExecuting API Protocol...");

    try {
        // Check the user's authentication status
        console.log("Checking session authentication data...");
        console.log(chalk.yellow("Session:"), req.session);
        console.log(chalk.yellow("User:"), req.session.user);
        console.log(chalk.yellow("Authentication status:"), req.session.isAuthenticated);
        if (!req.session || !req.session.isAuthenticated) {
            logFail("User is unauthorized.");
            return res.status(401).json({
                status: 401,
                message: "Unauthorized",
                data: null
            });
        }
        logGreen("User is authorized!\n");
        
        // Query the journal_entries for user data
        console.log("Finding user's journal entries...")
        const user_id = req.session.user.u_id;
        const journal_rows = await connection.execute(
            `SELECT * from journal_entries
            WHERE u_id = ?`,
            [
                user_id
            ]
        )
        if (journal_rows.length === 0) {
            logSuccess("Successfully fetched; user has no entries!");
            return res.status(200).json({
            status: 200,
            message: "Successfully fetched user data",
            data: null
            })
        }

        // Return the Journal Entries
        logSuccess("Successfully fetched user's journals!");
        return res.status(200).json({
            status: 200,
            message: "Successfully fetched user data",
            data: {
                journals: [journal_rows]
            }
            
        })

    } catch (err) {
        logFail(`Unable to fetch user's journal entries.\nError: ${err.stack}`);
        return res.status(500).json({
                status: 500,
                message: "Failed fetching user data",
                data: null
        })
    }

    
});

/**
 * ===================
 * POST Otp for
 * Email Verification
 * ===================
 */
user.post("/api/user/otp/email", async (req, res) => {
    logStart("Email OTP POST Received.\nExecuting Email OTP API Protocol...");
    return sendOtp("email", req, res);
})


/**
 * ===================
 * GET Otp for
 * 2FA
 * ===================
 */
user.post("/api/user/otp/2fa", async (req, res) => {
    logStart("2FA OTP POST Received.\nExecuting 2FA OTP API Protocol...");
    return sendOtp("2fa", req, res);
})


/**
 * =======================
 * User Email verification
 * OTP POST API
 * =======================
 */
user.post('/api/user/verify-otp', async (req, res) => {
    logStart("Verify-otp POST Received.\nExecuting Verify-otp API Protocol...")

    try {
        // Obtain and display the email and otp from the request body
        console.log("Extracting user's", chalk.yellow("email"), "and", chalk.yellow("inputted Otp"), "from request body...")
        const {email, otp} = req.body || {};

        // Ensure the requried info is present
        if (!email || !otp) {
            logFail("Verification failed due to missing fields...")
            return res.status(401).json({
                status: 401,
                message: "Please enter your one-time passcode",
                data: null,
            });
        }
        logGreen("Successfully extracted the following data from request body:");
        console.log(chalk.yellow(`User Email:`), chalk.green(`${email}`), chalk.yellow(`\nInputted OTP:`), chalk.green(`${otp}\n`));

        // Get the necessary rows from the DB by email
        console.log("Querying database for user data...")
        const [rows] = await connection.execute(
            `SELECT otp, otp_expiration_date FROM user_info WHERE u_email = ? LIMIT 1`,
            [email]
        )
        
        // Fail if no rows match the query
        if (rows.length === 0) {
            logFail("Failed verification due to user email fetching no results in Database.");
            return res.status(404).json({
                status: 404,
                message: "User not found...",
                data: null,
            });
        }
        logGreen("User found.\n");

        // Check the OTP expiration date
        console.log("Fetching user's OTP information...")
        const record = rows[0];
        const expiresAt = new Date(record.otp_expiration_date);
        logGreen("Data found.\n");
        
        console.log("Checking OTP expiration date...");
        if (Date.now() > expiresAt.getTime()) {
            logFail("Verification failed due to the user having an expired OTP...");
            return res.status(400).json({
                status: 400,
                message: "Your one-time passcode has expired. Please click the \'Re-send Passcode\` button to request a new code.",
                data: null,
            });
        }
        logGreen("OTP still valid.\n")
        
        // Check that the OTP input matches the actual OTP
        console.log("Checking if the entered OTP matches the actual OTP stored in the DB...")
        if (record.otp !== otp) {
            logFail("Verification failed due to the user entering an invalid OTP...");
            return res.status(401).json({
                status: 401,
                message: "Invalid OTP.",
                data: null,
            });
        }

        // OTP is correct, so delete it from the data and authenticate the user
        logGreen("Successful OTP Verification!\n");
        console.log("Updating", chalk.yellow("u_is_verified"), "to 1 and removing otp data from the database...");
        await connection.execute(
            `UPDATE user_info
            SET otp = null,
                otp_expiration_date = null,
                u_is_verified = ?
            WHERE u_email = ?`,
            [
                1,
                email
            ]
        );
        logGreen("Successfully updated user_info!\n");

        // Fetch the user from the DB
        console.log("Fetching data from the database to create user's session...");
        const [userRows] = await connection.execute(
            "SELECT * FROM user_info WHERE u_email = ? LIMIT 1",
            [email]
        );

        const userRecord = userRows[0];

        // Return the safeUser (no password)
        const { u_password: _, ...safeUser } = userRecord;
        
        // Create session after successful OTP verification
        req.session.user = {
            u_id: userRecord.u_id,
            u_email: userRecord.u_email,
            u_first_name: userRecord.u_first_name,
            u_last_name: userRecord.u_last_name,
            u_is_verified: userRecord.u_is_verified,
        };

        req.session.isAuthenticated = true;

        console.log(chalk.yellow("Session user:"), req.session.user);
        console.log(chalk.yellow("Authentication status:"), req.session.isAuthenticated);
        logGreen("Session created!\n")

        // Return the ok message
        logSuccess("One-time passcode successfully verified!\nProceed to user dashboard!");
        return res.status(200).json({
            status: 200,
            message: "OTP verified. Login complete.",
            otp_required: false,
            data: safeUser,
        });

    } catch (err) {
        logFail(`Failed verifying otp...\n${err.stack}`)
        return res.status(500).json({
            status: 500,
            message: "Failed to verify user..."
        })
    }

    // console.log(req.body);
});



/**
 * =====================
 * User Signup POST API
 * Create a new user
 * =====================
 */
user.post("/api/user/signup", async (req, res) => {
    logStart("Signup POST Received.\nExecuting Signup API Protocol...");
    console.log("Confirming all necessary fields exist...")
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
        console.log("Checking if user already exists...")
        const [matching_rows] = await connection.execute(
            "SELECT * FROM user_info WHERE u_email = ? LIMIT 1",
            [u_email]
        );

        // Email already registered
        if (matching_rows.length > 0) {
            console.log(chalk.red("\nError: Found existing user in database:"));
            console.log(matching_rows);
            res.status(400).json({
                status: 400,
                message: "A user with the same email already exists",
                data: null
            });
            console.log(chalk.red("============ API END ============\n"));
            return;
        }
        console.log("No such existing user.")
        
        // Hash the password immediately
        console.log("Hasing Password...")
        const hashedPassword = hashPassword(u_password);

        // ====== User Registration ====
        // (1) Insert the user into the mySQL DB
        console.log("Inserting user into database...")
        const [user_info] = await connection.execute(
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

        // Get the new user's primary key (u_id)
        const user_id = user_info.insertId;

        console.log("Sending JSON 201 Response...")
        // Complete and confirm the registration
        res.status(201).json({
            status: 201,
            message: "User created successfully",
            data: { insertId: user_id }
        });
        
        console.log(chalk.green("\nSuccessfully signed the user up!\nProceed to OTP verification!"));
        console.log(chalk.green("============ API END ============\n"));


    // Status 500 -> Error creating user
    } catch (err) {
        console.log("\nSending JSON 500 Response with message: ", err.message);
        res.status(500).json({
        status: 500,
        message: err.message,
        data: null
        });
        console.log(chalk.red("\nFailed signing the user up...\nSee error message for details:"));
        console.log(chalk.red("============ API END ============\n"));



        // Delete the user from the table if they exist
        // Unable to get this to work due to u_email's scope...
        // console.log(`Removing user information from DB using email: ${u_email}...`)
        // const [existing_data] = await connection.execute(
        // `DELETE FROM user_info
        // WHERE u_email = ?`,
        // u_email
        // );
    }
});

/**
 * =========================
 * User Login POST API
 * Log an existing user in
 * =========================
 */
user.post("/api/user/login", async (req, res) => {
    logStart("Login POST Received.\nExecuting Login API Protocol...");
    try {
        // Grab the email and password from the request body
        console.log("Obtaining user's", chalk.yellow("email"), "and", chalk.yellow("password"), "from the request body...");
        const {u_email, u_password} = req.body || {}

        // Confirm the required fields are present
        console.log("Confirming the fields above are present...")
        if (!u_email || !u_password) {
            logFail("Failed login due to missing fields...");
            return res.status(400).json({
                status: 400,
                message: "Email and password are required for login",
                data: null
            });
        }
        logGreen("All necessary fields are present.\n");

        // Query the user database by email
        console.log("Finding the user's row in the database...");
        const [rows] = await connection.execute(
            "SELECT * FROM user_info WHERE u_email = ? LIMIT 1",
            [u_email]
        );

        // Return an error if we find no rows
        if (rows.length === 0) {
            logFail("Unable to find the user's email in the database...");
            return res.status(401).json({
                status: 401,
                message: "Invalid email or password",
                data: null
            });
        }
        logGreen("Found user.\n");

        // Get the user data
        const userData = rows[0];
        
        // Check if the user is blacklisted
        if (userData.blacklisted) {
            logFail("Blacklisted user detected...")
            return res.status(403).json({
                status: 403,
                message: "Blacklisted user",
                data: null
            });
        }

        // Compare the password in the database to the provided password
        console.log("Comparing inputted password to stored password inside the Database...")
        if (!comparePassword(u_password, userData.u_password)) {
            logFail("Failed to log the user in due to an invalid password.")
            return res.status(401).json({
                status: 401,
                message: "Invalid email or password",
                data: null
            });
        } else {
            logSuccess("Successful user login!");

            // Create the user's session if they are a dev
            if (userData.skip_2fa === 1) {
                await createSession(req, u_email);
            }

            return res.status(200).json({
                status: 200,
                message: "Successful login. Sending over user verification status",
                data: {
                    is_verified: userData.u_is_verified,
                    skip_2fa: userData.skip_2fa
                }
            });
        }

    } catch (err) {
        logFail(`Failed logging the user in.\nError: ${err.message}`);
        return res.status(500).json({
            status: 500,
            message: err.message,
            data: null
        })
    }
});


/**
 * =========================
 * User Logout POST API
 * Log the current user out
 * =========================
 */
user.post("/api/user/logout", (req, res) => {
    logStart("Logging the user out.\n");
    console.log("Destroying session...");
    req.session.destroy((err) => {
        if (err) {
            logFail(`Logout has failed.\nError:${err.stack}`);
            return res.status(500).json({
                status: 500,
                message: "Logout failed",
                data: null
            });
        }
        // remove session cookie from browser
        console.log("Removing cookie session");
        res.clearCookie("connect.sid");
        
        logSuccess("Successfully logged the user out!");
        return res.status(200).json({
            status: 200,
            message: "Logged out successfully",
            data: null
        });
    });
});


/**
 * =========================
 * New Journal Entry POST API
 * Post a journal entry to the DB
 * =========================
 */

user.post("/api/user/journal/entry/new", async (req, res) => {
    logStart("Beginning Journal Save Protocol\n");

    try {
        const { entry_title: title, entry_content: content, entry_id } = req.body || {};
        const user_id = req.session?.user?.u_id;

        if (!req.session?.isAuthenticated || !user_id) {
            logFail("Unable to save entry: user is unauthorized.");
            return res.status(401).json({
                status: 401,
                message: "Unauthorized"
            });
        }

        if (!title || typeof content !== "string") {
            logFail("Failed. Missing fields.")
            return res.status(400).json({
                status: 400,
                message: "Missing necessary inputs"
            });
        }

        // An entry_id indicates this request should update an existing journal.
        if (entry_id !== undefined && entry_id !== null) {
            const [existingRows] = await connection.execute(
                `SELECT entry_id FROM journal_entries
                WHERE u_id = ? AND entry_id = ? LIMIT 1`,
                [user_id, entry_id]
            );

            if (existingRows.length === 0) {
                logFail("Unable to update entry: journal entry was not found.");
                return res.status(404).json({
                    status: 404,
                    message: "Journal entry not found"
                });
            }

            await connection.execute(
                `UPDATE journal_entries
                SET title = ?, content = ?, date_created = CURRENT_TIMESTAMP
                WHERE u_id = ? AND entry_id = ?`,
                [title, content, user_id, entry_id]
            );

            logSuccess("Successfully updated journal entry!");
            return res.status(200).json({
                status: 200,
                message: "Updated journal entry"
            });
        }

        // Find the user's journal entries
        console.log("Finding user's journal entries...")
        const [journal_rows] = await connection.execute(
            `SELECT entry_id from journal_entries
            WHERE u_id = ?`,
            [user_id]
        );
        const new_entry_id = journal_rows.reduce(
            (largestId, row) => Math.max(largestId, Number(row.entry_id)),
            0
        ) + 1;
        const user_email = req.session.user.u_email;
        console.log(new_entry_id);

        console.log("Inserting into database...")
        const [saved_entry] = await connection.execute(
            `INSERT INTO journal_entries
            (u_id, entry_id, title, content)
            VALUES (?, ?, ?, ?)`,
            [
                user_id,
                new_entry_id,
                title,
                content

            ]
        )
        logSuccess("Successfully stored entry!");
        await createSession(req, user_email);
        return res.status(200).json({
            status:200,
            message: "Saved journal entry",
            entry_id: new_entry_id
        })

    } catch (err) {
        logFail(`Unable to save entry\nError:${err.stack}`);
        return res.status(500).json({
            status: 500,
            message: "Error saving entry"
        })
    }
})



/**
 * =========================
 * Verify ReCAPTCHA
 * Post Request
 * =========================
 */
user.post("/api/user/verify-recaptcha", async (req, res) => {
    logStart("Verifying ReCAPTCHA...")
    const token = req.body.token;
    if (!token) {
        logFail("FAIL: No token provided")
        return res
            .status(400)
            .json({ success: false, message: "No token provided" });
    }
    logGreen("Token found:", token);
    const secret = process.env.RECAPTCHA_SECRET;
    const verifyURL = "https://www.google.com/recaptcha/api/siteverify";
    const params = new URLSearchParams({ secret, response: token });

    try {
        const googleRes = await fetch(verifyURL, { method: "POST", body: params });
        const data = await googleRes.json();

        console.log("Google status:", googleRes.status);
        console.log("Google response:", data);
        res.json(data);
        logSuccess("Successfully verified reCAPTCHA token!")

    } catch (err) {
        logFail(`Error verifying reCAPTCHA: ${err}`, )
        res.status(500).json({ success: false, message: err.message });
    }
});

export default user

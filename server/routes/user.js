import { Router } from "express";
import { connection } from "../utils/connection.js";

/**
 * =================================
 * ========== User Router ==========
 * Handle API CRUD Requests Sent by
 * the user, and store user data
 * inside the database.
 * =================================
 */
const user = Router();

// Create a new user
user.post("/", async (req, res) => {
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
        
        // Status 400 -> Missing Fields
        if (!u_first_name || !u_last_name || !u_email || !u_password) {
            console.log("Error");
            return res.status(400).json({
                status: 400,
                message: "Missing required fields",
                data: null
            });
        }

        // Insert the user into the database by performing Queries
        const [result] = await connection.execute(
            `INSERT INTO user_info
            (u_first_name, u_last_name, u_email, u_password, u_is_verified)
            VALUES (?, ?, ?, ?, ?)`,
            [   
                u_first_name,
                u_last_name,
                u_email,
                u_password,
                u_is_verified ?? 0,
            ]
        );

        // Status 201 -> Successful Registration
        console.log("Success");
        res.status(201).json({
            status: 201,
            message: "User created successfully",
            data: { insertId: result.insertId }
        });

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


// Handle a basic GET Request
user.get('/', (req, res) => {
    res.json({
        "status":200,
        "message": "Response by get api"
    });

    console.log(`${req.method} request received from ${req.hostname}${req.ip} from path ${req.path} using ${req.protocol} with url ${req.url}`)
});  


export default user
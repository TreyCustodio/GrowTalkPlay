import { Router } from "express";
// import { connection } from "../connection/connection.js"

/**
 * Handle User API CRUD Responses
 */
const user = Router();

// Handle a basic GET Request
user.get('/', (req, res) => {
    res.json({
        "status":200,
        "message": "Response by get api"
    });

    console.log(`${req.method} request received from ${req.hostname}${req.ip} from path ${req.path} using ${req.protocol} with url ${req.url}`)
})

export default user
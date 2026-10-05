import express from 'express';
import user from "./routes/user.js";
import cors from "cors";

/**
 * ==============================================
 * ====== Server Backend Driver Code ========
 * Accept CRUD requests, receive data from React,
 * and store user data in the database using
 * the user route.
 * ==============================================
 * @author Trey Custodio
 */


// Define the app and the port number
const app = express();
const port = 8080;

// Listen for CRUD requests
app.listen(port, ()=>{
    console.log(`Server is listening on ${port}`);
});

// Allow cross origin resource sharing
app.use(cors({
    origin: "http://localhost:5173",
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type']
}));

// Use Express Middleware
app.use(express.json());

// Use the user routing scheme in routes/user.js
app.use(user);

export default app;
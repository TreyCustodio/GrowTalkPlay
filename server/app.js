import cookieParser from 'cookie-parser';
import express from 'express';
import session from "express-session";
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

app.set('trust proxy', 1);



// Allow cross origin resource sharing
app.use(cors({
    origin: process.env.CORS_ORGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type']
}));

// Use Express Middleware
app.use(express.json());

// Use Cookie Parser
app.use(cookieParser());

// Use Sessions
app.use(
    session({
        secret: process.env.SESSION_SECRET || "secretkey",
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,   // JS cannot read cookie
            secure: true,    // true in production with HTTPS
            sameSite: "none", // change from lax to none for deployment
            maxAge: 1000 * 60 * 60, // 1 hour
        },
    })
);


// Listen for CRUD requests
app.listen(port, ()=>{
    console.log(`Server is listening on ${port}`);
});


const requestTime = function (req, res, next) {
    req.requestTime = Date.now()
    next()
}

app.use(requestTime);
// Use the user routing scheme in routes/user.js
app.use(user);

export default app;
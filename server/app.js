import 'dotenv/config';
import cookieParser from 'cookie-parser';
import cors from "cors";
import express from 'express';
import session from "express-session";
import helmet from 'helmet';
import user from "./routes/user.js";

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
const port = process.env.PORT || 8080;

// Allow cross origin resource sharing
app.use(cors({
    origin: process.env.CORS_ORGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type']
}));

// Use Helmet Middleware
app.use(helmet())
app.use(
    helmet.contentSecurityPolicy({
        directives: {
            defaultSrc: ["'self'"],
            frameAncestors: ["'self'"], // prevent framing from other sites
        },
    })
);

// Use Express Middleware
app.use(express.json());

// Use Cookie Parser
app.use(cookieParser());

// Issue secure cookies behind a reverse proxy
//  Reverse Proxy = server in front of application that
//  receives incoming requests and forwards them to backend
app.set('trust proxy', 1);


// Use Sessions: LOCAL
// app.use(
//     session({
//         secret: process.env.SESSION_SECRET || "secretkey",
//         resave: false,
//         saveUninitialized: false,

//         cookie: {
//             httpOnly: true,   // JS cannot read cookie
//             secure: false,    // true in production with HTTPS
//             sameSite: "lax", // change from lax to none for deployment
//             maxAge: 1000 * 60 * 60, // 1 hour
//         },
//     })
// );


// Use Sessions: DEPLOYED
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

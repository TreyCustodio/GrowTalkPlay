import express from 'express';
import user from "./routes/user.js";

/**
 * Driver code for server
 * @author Trey Custodio
 */

const app = express();
const port = 8080;

app.listen(port, ()=>{
    console.log(`Server is listening on ${port}`);
});

app.use(user);




export default app;
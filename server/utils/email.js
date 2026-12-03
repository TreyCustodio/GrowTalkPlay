import "dotenv/config";
import { createTransport } from "nodemailer";
import chalk from 'chalk';

/**
* Sends an email using SMTP (Gmail in this case)
* @author Dr. Nasreen Arif
* Modified by Trey Custodio
* 
* @param {string} email - Recipient's email address
* @param {string} mailSubject - Subject of the email
* @param {string} body - HTML content of the email
*/
export async function sendEmail(email, mailSubject, body) {
    // Create a transporter object using SMTP transport
    const transport = createTransport({
        host: "smtp.gmail.com",    // Gmail SMTP server
        port: 587,                 // TLS port for Gmail
        secure: false,             // Use TLS, not SSL
        requireTLS: true,          // Force TLS
        auth: {
            user: process.env.SMTP_EMAIL,     // Your Gmail address (from .env)
            pass: process.env.SMTP_PASSWORD,  // Your Gmail app password (from .env)
        },
    });

    // Define email options
    const mailOptions = {
        from: process.env.SMTP_EMAIL, // Sender address (must match authenticated user)
        to: email,                    // Recipient email
        subject: mailSubject,         // Email subject line
        html: body,                   // Email body as HTML
    };
    // Enforce a 20-second end-to-end deadline for sending this message.
    let timeoutId;
    try {
        const result = await Promise.race([
            transport.sendMail(mailOptions),
            new Promise((_, reject) => {
                timeoutId = setTimeout(() => {
                    const error = new Error("Email send timed out after 20 seconds.");
                    error.code = "ETIMEDOUT";
                    reject(error);
                }, 20_000);
            }),
        ]);
        console.log(chalk.green(`Email successfully sent to ${email}.`));
        return result;
    } catch (err) {
        console.error("Error in sending email:", err);
        throw err;
    } finally {
        clearTimeout(timeoutId);
    }
}



import {useState} from "react";
import {useNavigate} from "react-router-dom";
import Header from "./Header.jsx";
import Field from "./Field.jsx";
import "./Signup.css";

function Otp({label}) {
    // Use navigate
    const navigate = useNavigate();

    // Define States
    const [error, setError] = useState("");

    // Track values in the form
    const [form, setForm] = useState({
        otp: "",
    });

    function validate() {
        const e = {};

        if (!form.otp.trim()) {
            e.otp = "Please enter the OTP you have received"
        }

        return e;
    }

    // Update changes to the input field
    function updateField(field, value) {
        setForm((prev) => ({...prev, [field]: value}));
    }

    // Grab the email stored in local storage
    const email = localStorage.getItem("pendingOtpEmail") || "";
    const is_verified = localStorage.getItem("verificationStatus") || 0;

    // async function reSendOtp(e) {
    //     e.preventDefault();
    //     console.log("Resending email...");
    //     try {
    //         const response = await fetch('http://localhost:8080/user/send-otp', {
    //             method: "POST",
    //             headers: {"Content-Type": "application/json"},
    //             body: JSON.stringify({
    //                 email
    //             })
    //         })

    //         const result = await response.json().catch(() => ({}));

    //         if(!response.ok){
    //             setError(result?.message || "Failed verifying OTP");
    //         }

    //         else {
    //             console.log("Successfully sent email")
    //         }

    //     } catch(err) {
    //         console.error("Error sending email", err);
    //     }
    // }

    async function verifyEmail(e){
        e.preventDefault();

        // Display any errors
        const err = validate();
        setError(err);

        const cleanedOtp = form.otp.trim();

        try {
            // Send a POST Request to origin api/user/verify-otp
            const response = await fetch('http://localhost:8080/api/user/verify-otp', {
                method: "POST",

                headers: {"Content-Type": "application/json"},

                body: JSON.stringify({
                    email,
                    otp: cleanedOtp,
                }),
            });
            const json = await response.json().catch(() => ({}));
            
            // Confirm that the response is good
            if (!response.ok) {
                setError({otp: json?.message || "Failed verifying OTP"});
                console.log("Email verification failed. JSON:", json);
                return;
            }

            // Get the user
            const user = json?.data ?? null;
            if (!user) {
                setError({otp: "Failed to obtain user data."});
                return;
            }

            // Email verified successfully
            console.log("Successful verification and login for User: ", user);
            localStorage.setItem("loggedInUser", JSON.stringify(user));
            localStorage.removeItem("pendingOtpEmail");
            navigate("/dashboard");


        } catch (err) {
            setError(err?.message || "Unable to verify email");
        } 
    }

    async function sendOtp(e) {
        e.preventDefault();

        try {
            // Email Verification API Call
            let origin;

            if (is_verified === 0) {
                origin = 'http://localhost:8080/api/user/otp/email';
            } else {
                origin = 'http://localhost:8080/api/user/otp/2fa'
            }
            console.log("Origin:", origin);
            const response_email = await fetch(origin, {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    email: email
                }),
            });

            // Await the server's response
            const result_email = await response_email.json().catch(() => ({}));
            if (!response_email.ok) {
                    console.log("Error sending one-time passcode to the user's email. JSON:", result_email);
                    const err = {otp: "We were unable to send a verification passcode to your email due to an internal server error. Please try logging in again later..."};
                    setError(err);
                    return;
            } else {
                console.log("Successfully sent one-time passcode to the user's email! JSON:", result_email);
                const err = {otp: "Your one-time passcode has successfully been sent to your email. Please check your email."};
                setError(err);
            }

        } catch (err) {
            console.log("Failed to re-send one-time passcode:", err.message);
        }
    }
    
    return (
        <>
            <Header></Header>
            <section id="signup-box">
                <h1>{label}</h1>

                <form id="signup-form" onSubmit = {verifyEmail}>

                    <Field label="One-time Passcode" error = {error.otp}>
                        <input
                            type="text"
                            value = {form.otp}
                            inputMode = "numeric"
                            maxLength = {6}
                            onChange = {(e) => updateField("otp", e.target.value)}
                            placeholder = "Input 6-digit OTP"
                        />
                    </Field>

                    <button type="submit" id="signup-btn">Verify</button><br></br>
                    <button id="signup-btn" onClick={sendOtp}>Re-send Passcode</button>


                </form>

                {/* <button id="signup-btn" onClick = {reSendOtp}>Re-send Otp</button> */}

            </section>
            
            <section id="spacer"></section>

        </>
    )
}

export default Otp
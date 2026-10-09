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

        console.log("Verifying email...");
        const cleanedOtp = form.otp.trim();

        try {
            const response = await fetch('http://localhost:8080/api/verify-otp', {
                method: "POST",

                headers: {"Content-Type": "application/json"},

                body: JSON.stringify({
                    email,
                    otp: cleanedOtp,
                }),
            });
            console.log("POST Request Sent");

            const json = await response.json().catch(() => ({}));
            
            // Confirm that the response is good
            if (!response.ok) {
                setError(json?.message || "Failed verifying OTP");
                return;
            }

            // Get the user
            const user = json?.data ?? null;
            if (!user) {
                setError("Failed to obtain user data.");
                return;
            }

            // Email verified successfully
            console.log("Successful verification and login");
            localStorage.setItem("loggedInUser", JSON.stringify(user));
            localStorage.removeItem("pendingOtpEmail");
            navigate("/dashboard");


        } catch (err) {
            setError(err?.message || "Unable to verify email");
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

                    <button type="submit" id="signup-btn">Verify</button>

                </form>

                {/* <button id="signup-btn" onClick = {reSendOtp}>Re-send Otp</button> */}

            </section>
            
            <section id="spacer"></section>

        </>
    )
}

export default Otp
import {useState} from "react";
import {useNavigate} from "react-router-dom";
import Header from "./Header.jsx";
import Field from "./Field.jsx";
import "./Signup.css";

function Otp() {

    const [otp, setOtp] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);


    const navigate = useNavigate();

    // Grab the email stored in local storage
    const email = localStorage.getItem("pendingOtpEmail") || "";

    async function verifyEmail(e){
        e.preventDefault();
        console.log("Verifying email...");
        setLoading(true);
        const cleanedOtp = otp.trim();

        try {
            const response = await fetch('http://localhost:8080/user/verify-otp', {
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
            localStorage.setItem("loggedInUser", JSON.stringify(user));
            // localStorage.removeItem("pendingOtpEmail");
            console.log("Successful verification and login");
            navigate("/dashboard");


        } catch (err) {
            setError(err?.message || "Unable to verify email");
        } finally {
            setLoading(false);
        }

    }
    
    return (
        <>
            <Header></Header>
            <section id="signup-box">
                <h1>Verify Email</h1>

                <form id="signup-form" onSubmit = {verifyEmail}>

                    <Field label="One-time Passcode">
                        <input
                            type="text"
                            inputMode = "numeric"
                            maxLength = {6}
                            value = {otp}
                            onChange = {(e) => setOtp(e.target.value)}
                            placeholder = "Input 6-digit OTP"
                        />
                    </Field>

                    <button type="submit" id="signup-btn">Verify</button>
                </form>
            </section>
            
            <section id="spacer"></section>

        </>
    )
}

export default Otp
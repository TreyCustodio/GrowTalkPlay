import {useState} from "react";
import {Link, useNavigate} from "react-router-dom";
import Header from "./Header.jsx";
import Field from "./Field.jsx";
import ReCAPTCHA from "react-google-recaptcha";
import "./Signup.css";

/**
 * =============================================
 * ================ Signup Page ================
 * Send user data to the server for processing.
 * =============================================
 */
function Signup() {
    // Define navigate
    const navigate = useNavigate();

    // Track values in the form
    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        uid: "",
        email: "",
        password: "",
        confirmPassword: ""
    });
    
    // Keep track of errors in the form
    const [errors, setErrors] = useState({});

    // Token from CAPTCHA
    const [token, setToken] = useState(null);

    // Validate the form's fields and check for errors
    function validate() {
        const e = {};
        if (!form.firstName.trim()) {
            e.firstName = "First name is required";
        }

        if (!form.lastName.trim()) {
            e.lasttName = "Last name is required";
        }

        if (!form.email.includes("@")) {
            e.email = "Invalid email";
        }

        if (form.password.length < 6) {
            e.password = "Password must be at least 6 characters";
        }

        if (!form.confirmPassword || form.password !== form.confirmPassword) {
            e.confirmPassword = "Passwords do not match";
        }

        return e;
    }

    // Update a specific value in a field
    function updateField(field, value) {
        setForm((prev) => ({...prev, [field]: value}));
    }

    // Submit user data to the server
    async function handleSubmit(e) {
        // Prevent default clicking behavior
        e.preventDefault();

        // Display errors
        const errs = validate();
        setErrors(errs);

        // Prevent registration if there are any errors
        if (Object.keys(errs).length > 0) {
            return;
        }

        if (!token) {
            setErrors({ ...errs, captcha: "Please complete the reCAPTCHA" });
            return;
        }

        try {
            // Verify the reCAPTCHA token before creating the account
            const captchaRes = await fetch(
                import.meta.env.VITE_API_KEY + "api/user/verify-recaptcha",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ token }),
                }
            );
            const captchaJson = await captchaRes.json().catch(() => ({}));

            if (!captchaRes.ok || !captchaJson.success) {
                setErrors({
                    captcha: captchaJson.message || "reCAPTCHA verification failed. Please try again.",
                });
                return;
            }

            // Send a POST Request to the server
            const response = await fetch(import.meta.env.VITE_API_KEY + 'api/user/signup', {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },
                
                credentials: "include",


                // The body contains the user's data
                body: JSON.stringify({
                    u_first_name: form.firstName,
                    u_last_name: form.lastName,
                    u_email: form.email.trim().toLowerCase(),
                    u_password: form.password,
                    u_is_verified: 0,
                })
            });

            // Wait for the response and log it
            const result = await response.json().catch(() => ({}));
            
            // Evaluate the error
            if (!response.ok) {
                if (response.status === 400) {
                    // Email already exists
                    const err = {email : "A user with this email already exists. Please use another email or log in with your existing account."};
                    setErrors(err);

                } else if (response.status === 500) {
                    // Other Error
                    // Could display this error on another field
                    const err = {confirmPassword : "There was an error creating your account. Please try again."};
                    setErrors(err);
                }
            }

            // User Created Successfully! 
            // Proceed to email verification
            else {
                console.log("User successfully registered! JSON:", result, "\n");
                localStorage.setItem("pendingOtpEmail", form.email.trim().toLowerCase());
                localStorage.setItem("verificationStatus", 0);

                // Email Verification API Call
                const response_email = await fetch(import.meta.env.VITE_API_KEY + 'api/user/otp/email', {
                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    credentials: "include",

                    body: JSON.stringify({
                        email: form.email.trim().toLowerCase()
                    }),
                });
                
                // Await the response and update the form based on any possible errors
                const result_email = await response_email.json().catch(() => ({}));
                if (!response_email.ok) {
                    console.log("Error sending one-time passcode to the user's email. JSON:", result_email);
                    const err = {confirmPassword : "You have been registered, but we were unable to send a verification passcode to your email due to an internal server error. Please try logging in again later..."};
                    setErrors(err)
                    return;
                } else {
                    console.log("Successfully sent one-time passcode to the user's email! JSON:", result_email);
                    navigate("/verify-email");
                }
            }
        
        // Catch any errors and display them
        } catch (error) {
            console.error("Failed to fetch: ", error);
            setErrors({ confirmPassword: "Unable to complete signup. Please try again." });
        }
    }

    return (
        <>
        <Header></Header>
        <button className="home-button" type="button" onClick={() => navigate("/")}>
            Home
        </button>
        <section id="signup-box">
            <h1>Create Account</h1>

            <form id="signup-form" onSubmit = {handleSubmit}>

                <Field label="First Name" error = {errors.firstName}>
                    <input
                        value={form.firstName}
                        onChange={(e) => updateField("firstName", e.target.value)}
                    />
                </Field>

                <Field label="Last Name" error = {errors.lasttName}>
                    <input
                        value={form.lastName}
                        onChange={(e) => updateField("lastName", e.target.value)}
                    />
                </Field>

                <Field label="Email" error = {errors.email}>
                    <input
                        value={form.email}
                        onChange={(e) => updateField("email", e.target.value)}
                    />
                </Field>

                <Field label="Password" error = {errors.password}>
                    <input
                        type="password"
                        value = {form.password}
                        onChange={(e) => updateField("password", e.target.value)}
                    />
                </Field>

                <Field label="Confirm Password" error = {errors.confirmPassword}>
                    <input
                        type="password"
                        value = {form.confirmPassword}
                        onChange={(e) => updateField("confirmPassword", e.target.value)}
                    />
                </Field>

                <br></br>
                {errors.captcha && <p className="form-error" role="alert">{errors.captcha}</p>}
                <div style={{ display: "flex", justifyContent: "center" }}>
                    <ReCAPTCHA
                        sitekey={import.meta.env.VITE_SITE_KEY}
                        onChange={(value) => {
                            setToken(value);
                            if (value) {
                                setErrors((prev) => {
                                    const next = { ...prev };
                                    delete next.captcha;
                                    return next;
                                });
                            }
                        }}
                    />
                </div>
                
                <div>
                    <button id="signup-btn" type="submit">Register</button>
                    <br></br><br></br>
                    Already have an account?<br></br>
                    <Link to="/login" className="link" style={{ textAlign: "center", fontSize: "12pt" }}>
                        Login
                    </Link>
                </div>
            </form>

        </section>
        
        <section id="spacer"></section>

        </>
    )
}

export default Signup

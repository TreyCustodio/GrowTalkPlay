import {useState} from "react";
import {useNavigate} from "react-router-dom";
import Header from "./Header.jsx";
import Field from "./Field.jsx";

function Login() {
    // Use Navigate
    const navigate = useNavigate();

    // Track values in the form
    const [form, setForm] = useState({
        email: "",
        password: "",
    });

    // Track errors in the form
    const [errors, setErrors] = useState({});

    // Validate the form's fields and check for errors
    function validate() {
        const e = {};
        if (!form.email.trim()) {
            e.email = "Please enter your email";
        } else if (!form.email.includes("@")) {
            e.email = "Please enter a valid email with an '@' symbol";
        }
        if (!form.password.trim()) {
            e.password = "Please enter your password";
        }

        return e;
    }

    // Update changes to the input field
    function updateField(field, value) {
        setForm((prev) => ({...prev, [field]: value}));
    }

    /**
     * Send a POST Request to the server
     * and try to authenticate the user
     * with the information they have provided.
     */
    async function handleLogin(e) {
        // Prevent default clicking behavior
        e.preventDefault();

        // Display any errors
        const errs = validate();
        setErrors(errs);

        // Prevent login if there are any errors
        if (Object.keys(errs).length > 0) {
            return;
        }

        try {
            // (1) Send a login data via a POST request to the server
            const response = await fetch(import.meta.env.VITE_API_KEY + 'api/user/login', {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },
                
                credentials: "include",

                // The body contains the user's data
                body: JSON.stringify({
                    u_email: form.email.trim(),
                    u_password: form.password.trim(),
                })
            });

            // (2) Wait for the response and interpret it
            const result = await response.json().catch(() => ({}));

            // Blacklisted User!
            if (response.status === 403) {
                console.log("You are banned! The ban hammer hath spoken! JSON:", result);
                navigate("/unauthorized");
                return;
            }
            
            // Login failed for some other reason
            else if (!response.ok) {
                // Set the errors in the form
                const errs = {};
                errs.email = "Login failed"
                errs.password = "Incorrect Email or Password";
                setErrors(errs);

                // Log the error to the console
                console.log("Login Failed. JSON:", result);
                // setError(result?.message || "Login failed");
                return;
            }

            // (3) The user exists and password matches!
            console.log("Succesful login attempt! JSON:", result);
            localStorage.setItem("pendingOtpEmail", form.email.trim().toLowerCase());

            // Get the verified status form the resultant JSON data
            const verified = result.data.is_verified;
            const skip_2fa = result.data.skip_2fa

            if (skip_2fa === 1) {
                console.log("Skipping two-factor authentication for developer")
                navigate("/dashboard");
                return;
            }

            // (4) Route the user based on their verification status
            // Store the email in localStorage
            localStorage.setItem("pendingOtpEmail", form.email.trim().toLowerCase());
            
            if (verified === 1){
                localStorage.setItem("verificationStatus", 1);

                // 2FA API Call
                const response_2FA = await fetch(import.meta.env.VITE_API_KEY + 'api/user/otp/2fa', {
                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },
                    
                    credentials: "include",


                    body: JSON.stringify({
                        email: form.email.trim().toLowerCase()
                    })
                });

                

                // Await the response and update the form based on any possible errors
                const result_2FA = await response_2FA.json().catch(() => ({}));
                if (!response_2FA.ok) {
                    console.log("Error sending two-factor authentication email to the user. JSON:", result_2FA);
                    const err = {password : "We were unable to send a verification passcode to your email due to an internal server error. Please try logging in again later..."};
                    setErrors(err);
                    return;
                } else {
                    console.log("Successfully sent one-time passcode to the user's email! JSON:", result_2FA);
                    //  Navigate to the 2fa page
                    navigate("/2fa");
                }


                
            }
            else {
                localStorage.setItem("verificationStatus", 0);

                // Same code as in Signup.jsx -> Should make this into its own component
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
                // Different from Signup.jsx due to having different fields
                const result_email = await response_email.json().catch(() => ({}));
                if (!response_email.ok) {
                    console.log("Error sending one-time passcode to the user's email. JSON:", result_email);
                    const err = {password : "We were unable to send a verification passcode to your email due to an internal server error. Please try logging in again later..."};
                    setErrors(err);
                    return;
                } else {
                    console.log("Successfully sent one-time passcode to the user's email! JSON:", result_email);
                    navigate("/verify-email");
                }
            }
        
        // Catch any errors and display them
        } catch (err) {
            console.log("Failed to log user in:", err.message);
        }
    }


    // === Return HTML Code ===
    return (
        <>
        <Header></Header>
        <section id="signup-box">
            <h1>User Login</h1>

            <form id="signup-form" onSubmit={(e) => handleLogin(e)}>

                <Field label="Email" error = {errors.email}>
                    <input
                        value={form.email}
                        onChange={(e) => updateField("email", e.target.value)}
                    />
                </Field>

                <Field label="Password" error = {errors.password}>
                    <input
                        type="password"
                        value={form.password}
                        onChange={(e) => updateField("password", e.target.value)}
                    />
                </Field>

                <button id="signup-btn" type="submit">Log in</button>
            </form>
                {/* <button id="signup-btn" type="submit" onClick={() => navigate("/dashboard")}>Dashboard</button> */}


        </section>
        
        <section id="spacer"></section>
        </>
    )
}

export default Login
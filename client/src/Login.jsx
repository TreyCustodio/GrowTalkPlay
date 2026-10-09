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
            console.log("logging in");
            const response = await fetch('http://localhost:8080/user/login', {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },
                
                // The body contains the user's data
                body: JSON.stringify({
                    u_email: form.email.trim(),
                    u_password: form.password.trim(),
                })
            });

            // (2) Wait for the response and interpret it
            const result = await response.json().catch(() => ({}));
            console.log(result);

            // Blacklisted User!
            if (response.status === 403) {
                console.log("You are banned! The ban hammer hath spoken!");
                navigate("/unauthorized");
                return;
            }
            
            // Login failed for some other reason
            else if (!response.ok) {
                const errs = {};
                errs.email = "Login failed"
                errs.password = "Incorrect Email or Password";
                setErrors(errs);
                console.log("Login Failed.");
                // setError(result?.message || "Login failed");
                return;
            }

            // (3) The user exists and password matches!
            // Get the verified status form the resultant JSON data
            const verified = result.data;

            // (4) Route the user based on their verification status
            // Store the email in localStorage
            localStorage.setItem("pendingOtpEmail", form.email.trim().toLowerCase());
            
            if (verified === 1){
                // 2FA API Call
                const response_2FA = await fetch('http://localhost:8080/api/otp/2fa', {
                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    body: JSON.stringify({
                        email: form.email.trim().toLowerCase()
                    })
                });

                const result_2FA = await response_2FA.json().catch(() => ({}));
                console.log(result_2FA);
                if (!response_2FA.ok) {
                    console.log("Error sending 2FA email...")
                    return;
                }

                //  Navigate to the 2fa page
                navigate("/2fa");
            }
            else {
                // Email Verification API Call
                const response_email = await fetch('http://localhost:8080/api/otp/email', {
                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    body: JSON.stringify({
                        email: JSON.stringify(form.email.trim().toLowerCase())

                    }),
                });

                const result_email = await response_email.json().catch(() => ({}));
                console.log(result_email);
                if (!response_email.ok) {
                    console.log("Error sending Email Verification email...")
                    return;
                }

                // Navigate to the email verification page
                navigate("/verify-email");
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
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
                console.log("Login Failed.");
                // setError(result?.message || "Login failed");
                return;
            }

            // (3) User exists and password matches!
            // (3a) Now Check if the user is already verified by fetching their data
            // localStorage.setItem("current_email", form.email.trim())
            // const data_response = await fetch('http://localhost:8080/user/login/data', {
            //     method: 'GET',

            //     headers: {
            //         'Content-Type': 'application/json'
            //     },

            // });
        
            // const data_result = await data_response.json().catch(() => ({}));
            // console.log(data_result);

            // if (!data_response.ok) {
            //     console.error("There was an error confirming the user's verification status", data_result.error);
            //     return;
            // }
            

            // (3b) Get the verified status form the resultant JSON data
            const verified = result.data;

            // (4) Route the user based on their verification status
            if (verified === 1){
                navigate("/2fa");
            }
            else {
                navigate("/verify-email");
            }
            // localStorage.setItem("pendingOtpEmail", form.email);
        
        // Catch any errors and display them
        } catch (err) {
            console.log("Failed to fetch login data:", err.message);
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
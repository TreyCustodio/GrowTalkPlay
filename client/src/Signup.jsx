import {useState} from "react";
import {useNavigate} from "react-router-dom";
import Header from "./Header.jsx";
import Field from "./Field.jsx";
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

    // Set a state for the form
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


    // Update a specific value in a field
    function updateField(field, value) {
        setForm((prev) => ({...prev, [field]: value}));
    }

    // Implement validate function here...

    // Submit user data to the server
    async function handleSubmit(e) {
        // Prevent default clicking behavior
        e.preventDefault();

        // onSignUp({
        //     firstName: form.firstName,
        //     lastName: form.lastName,
        //     uid: form.uid,
        //     email: form.email.toLowerCase()
        // });

        try {
            console.log("submit")
            // Send a POST Request to the server
            const response = await fetch('http://localhost:8080/user/signup', {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },
                
                // The body contains the user's data
                body: JSON.stringify({
                    u_first_name: form.firstName,
                    u_last_name: form.lastName,
                    u_email: form.email.toLowerCase(),
                    u_password: form.password,
                    u_is_verified: 0,
                })
            });

            // Wait for the response and log it
            const result = await response.json();
            console.log(result);
            navigate("/login");

            // Proceed to the OTP Verification Page

        
        // Catch any errors and display them
        } catch (error) {
            console.error("Failed to fetch: ", error);
        }
    }

    return (
        <>
        <Header></Header>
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

                <button id="signup-btn" type="submit">Register</button>
            </form>

        </section>
        
        <section id="spacer"></section>

        </>
    )
}

export default Signup
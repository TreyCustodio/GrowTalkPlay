/**
 * Custom Form Component used for login/signup
 */

import {useState} from "react";
import {useNavigate} from "react-router-dom";
import Header from "./Header.jsx";
import Field from "./Field.jsx";
import "./Signup.css";


export default CustomForm(api_endpoint, page_header, submitBtn_name) {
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
        

        try {
            console.log("submit")
            // Send a POST Request to the server
            const response = await fetch(api_endpoint, {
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


            if (!response.ok) {
                console.log("Email already exists");
                const err = {email : "A user with this email already exists"};
                setErrors(err);
            }

            // Proceed to email verification :D
            else {
                localStorage.setItem("pendingOtpEmail", form.email.toLowerCase());
                navigate("/verify-email");
            }
            
        
        // Catch any errors and display them
        } catch (error) {
            console.error("Failed to fetch: ", error);
        }
    }

    // Return HTML Code
    return (
        <>
        <Header></Header>
        <section id="signup-box">
            <h1>{page_header}</h1>

            <form id="signup-form" onSubmit = {handleSubmit}>
                <button id="signup-btn" type="submit">{submitBtn_name}</button>
            </form>

            <Field label="Field 1">

            </Field>
        </section>

        <section id="spacer"></section>
        </>
    );
}
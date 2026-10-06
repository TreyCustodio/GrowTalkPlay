import {useState} from "react";
import {useNavigate} from "react-router-dom";
import Header from "./Header.jsx";
import Field from "./Field.jsx";

function Login() {
    const [enteredEmail, setEnteredEmail] = useState("");
    const [enteredPassword, setEnteredPassword] = useState("");
    const navigate = useNavigate();

    // Update changes to the input field
    function handleInputChange(identifier, value) {
        if (identifier === "email") setEnteredEmail(value);
        else setEnteredPassword(value);
    }

    async function handleLogin(e) {
        // Prevent default clicking behavior
        e.preventDefault();
        try {
            console.log("logging in")
            // Send a login data via a POST request to the server
            const response = await fetch('http://localhost:8080/user/login', {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },
                
                // The body contains the user's data
                body: JSON.stringify({
                    u_email: enteredEmail,
                    u_password: enteredPassword,
                })
            });

            // Wait for the response and log it
            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                console.log("Login Failed.");
                // setError(result?.message || "Login failed");
                return;
            }
            console.log(result);
            localStorage.setItem("pendingOtpEmail", enteredEmail);
            navigate("/otp");
        
        // Catch any errors and display them
        } catch (err) {
            console.log("Failed to fetch login data:", err.message);
            // setError(err?.message || "Failed to fetch");
        }
    }

    return (
        <>
        <Header></Header>
        <section id="signup-box">
            <h1>User Login</h1>

            <form id="signup-form">

                <Field label="Email">
                    <input
                        type="email"
                        value={enteredEmail}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                    />
                </Field>

                <Field label="Password">
                    <input
                        type="password"
                        value={enteredPassword}
                        onChange={(e) => handleInputChange("password", e.target.value)}
                    />
                </Field>

                <button id="signup-btn" type="submit" onClick={(e) => handleLogin(e)}>Log in</button>
            </form>

        </section>
        
        <section id="spacer"></section>
        </>
    )
}

export default Login
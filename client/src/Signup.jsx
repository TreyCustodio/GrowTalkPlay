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
    async function handleSubmit(e) {
        
        // Prevent default clicking behavior
        e.preventDefault();
        try {
            console.log("submit")
            // Send a POST Request to the server
            const response = await fetch('http://localhost:8080/', {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },
                
                // The body contains the user's data
                body: JSON.stringify({
                    u_first_name: 'Jace',
                    u_last_name: 'Custard',
                    u_email: 'JC@example.com',
                    u_password: '123',
                    u_is_verified: 1,
                })
            });

            // Wait for the response and log it
            const result = await response.json();
            console.log(result);
        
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

            <form id="signup-form">

                <Field label="Email">
                </Field>

                <Field label="Password">
                </Field>

                <button id="signup-btn" type="submit" onClick={(e) => handleSubmit(e)}>Register</button>
            </form>

        </section>
        
        <section id="spacer"></section>

        </>
    )
}

export default Signup
import Header from "./Header.jsx";
import Field from "./Field.jsx";
import "./Signup.css";

function Otp() {
    
    return (
        <>
            <Header></Header>
            <section id="signup-box">
                <h1>Verify Email</h1>

                <form id="signup-form">

                    <Field label="One-time Passcode">
                    </Field>

                    <button id="signup-btn">Verify</button>
                </form>
            </section>
            
            <section id="spacer"></section>

        </>
    )
}

export default Otp
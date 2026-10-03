import {useNavigate} from 'react-router-dom';

import Header from "./Header.jsx";
import Field from "./Field.jsx";
import "./Signup.css";

function Signup() {
    const navigate = useNavigate();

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

                <button id="signup-btn" onClick={() => navigate("/otp")}>Register</button>
            </form>

        </section>
        
        <section id="spacer"></section>

        </>
    )
}

export default Signup
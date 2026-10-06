import {useNavigate} from 'react-router-dom';
import Header from "./Header.jsx";

function Home() {
  const navigate = useNavigate();
  return (
    <>
      {/* Landing Page */}
        <Header></Header>

        <section id="login">
          <button onClick={() => navigate("/login")}>Login</button>
          <button onClick={() => navigate("/signup")}>Sign Up</button>
        </section>


        {/* Debug Buttons */}
        {/* <section id="login">
          <button onClick={() => navigate("/2fa")}>2FA</button>
          <button onClick={() => navigate("/verify-email")}>Verify Email</button>
          <button onClick={() => navigate("/unauthorized")}>Unauthorized</button>
        </section> */}
    </>
  );
}

export default Home

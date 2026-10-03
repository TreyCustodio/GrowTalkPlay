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
    </>
  );
}

export default Home

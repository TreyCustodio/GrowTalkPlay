import {useNavigate} from 'react-router-dom';
import Header2 from "./Header2.jsx";

export default function Activity() {
  const navigate = useNavigate();
  return (
    <>
        <Header2></Header2>

        <h1>Daily Activity</h1>

    </>
  );
}
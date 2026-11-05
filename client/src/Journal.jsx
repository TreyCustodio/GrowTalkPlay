import {useNavigate} from 'react-router-dom';
import Header2 from "./Header2.jsx";

export default function Journal() {
  const navigate = useNavigate();
  return (
    <>
        <Header2></Header2>

        <h1>Journal</h1>

    </>
  );
}
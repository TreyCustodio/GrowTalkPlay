import {BrowserRouter, Routes, Route} from 'react-router-dom';
import Home from "./Home.jsx";
import Signup from "./Signup.jsx";
import Login from "./Login.jsx";
import Dashboard from "./Dashboard.jsx";
import Otp from "./Otp.jsx";

import './App.css'

/**
 * The foundation of GrowTalkPlay.
 * Routes each of the pages, providing
 * efficient navigation of the pages
 */
function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element = {<Home />} />
          <Route path="/signup" element = {<Signup />} />
          <Route path="/otp" element = {<Otp />} />
          <Route path="/login" element = {<Login />} />
          <Route path="/dashboard" element = {<Dashboard />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App

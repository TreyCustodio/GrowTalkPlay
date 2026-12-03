import {BrowserRouter, Routes, Route} from 'react-router-dom';
import Home from "./Home.jsx";
import Signup from "./Signup.jsx";
import Login from "./Login.jsx";
import Dashboard from "./Dashboard.jsx";
import Otp from "./Otp.jsx";
import Unauthorized from './Unauthorized.jsx';
import TwoFactor from './TwoFactor.jsx';
import VerifyEmail from './VerifyEmail.jsx';

import Journal from './Journal.jsx';
import Entry from './Entry.jsx';
import Activity from './Activity.jsx';

import ClickjackTest  from './ClickjackTest.jsx';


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
          <Route path="/verify-email" element = {<VerifyEmail />} />
          <Route path="/2fa" element = {<TwoFactor />} />
          <Route path="/login" element = {<Login />} />

          <Route path="/dashboard" element = {<Dashboard />} />
          <Route path="/dashboard/journal" element = {<Journal />} />
          <Route path="/dashboard/journal/entry" element = {<Entry />} />

          <Route path="/dashboard/activity" element = {<Activity />} />
          
          
          <Route path="/clickjackTest" element = {<ClickjackTest />} />
          <Route path="/unauthorized" element = {<Unauthorized />} />

          


        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App

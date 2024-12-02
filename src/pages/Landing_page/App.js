import React, { useEffect } from 'react';
import { HashRouter as Router, Route, Routes, useNavigate } from 'react-router-dom';
import './App.css';
import Login from '../Login_page/Login';
import Registration_Page from '../Registration_Page/Sign';
import ForgotPasswordPage from '../ForgotPassword_Page/Forgot';
import HomePage from '../Homepage/Homepage';
import {Settings} from '../Settings/SettingsIdx'
import OAuthLogin from '../OAuthLogin/OAuthLogin';
import Callback from '../Callback/Callback';
import Profile from '../Profile/profile';
import Playlist from '../Playlist/playlist';


// Utility function to get cookie by name
function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
}

export default function AppWrapper() {
  return (
    <Router basename="/">
      <Routes>
        {/* Check login status and redirect accordingly */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Registration_Page />} />
        <Route path="/forgot" element={<ForgotPasswordPage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="spotify" element={<OAuthLogin/>}/>
        <Route path="/callback" element={<Callback/>}/>
        <Route path="/profile/:username" element={<Profile />} />
        <Route path="/playlist" element={<Playlist/>}/>
        

      </Routes>
    </Router>
  );
}

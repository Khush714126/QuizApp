import React from "react";
import { useAuth } from "../context/AuthContext";
import "../styles/googlelogin.css";
import GoogleIcon from '@mui/icons-material/Google';
export default function GoogleLoginButton() {
  const { googleLogin } = useAuth();

  return (
    <button className="google-login-btn" onClick={googleLogin}>
         <GoogleIcon/>
      <span></span>
    </button>
  );
}

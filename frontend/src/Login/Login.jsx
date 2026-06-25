import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Login.css";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";
import { GoogleLogin } from "@react-oauth/google";
import { useNavigate, useLocation } from "react-router-dom";

const API_BASE_URL = "http://localhost:5000/api";

const Login = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [signUpName, setSignUpName] = useState("");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [preselectedRole, setPreselectedRole] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  // ✅ FIX useEffect with async wrapper
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");
      const role = localStorage.getItem("role");

      if (token && role) {
        if (role === "Citizen") {
          await checkCitizenProfile(token);
        } else if (role === "Government Officer") {
          await checkOfficerProfile(token);
        } else if (role === "System Administrator") {
          navigate("/admin-dashboard");
        }
      }
    };

    checkAuth();
  }, [navigate]);

  const checkCitizenProfile = async (token) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/citizen/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.profile_completed) {
        navigate("/citizen-dashboard");
      } else {
        navigate("/citizen-profile");
      }
    } catch (err) {
      console.error("Error checking citizen profile:", err);
      localStorage.clear();
      navigate("/login");
    }
  };

  const validatePassword = (password) => {
    const regex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&^#_])[A-Za-z\d@$!%*?&^#_]{8,}$/;
    return regex.test(password);
  };


  const checkOfficerProfile = async (token) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.profile_completed) {
        navigate("/officer-dashboard");
      } else {
        navigate("/officer-profile");
      }
    } catch (err) {
      console.error("Error checking officer profile:", err);
      localStorage.clear();
      navigate("/login");
    }
  };

  const roles = [
    { icon: "👥", title: "Citizen", description: "Report issues, submit suggestions, track progress" },
    { icon: "🛡️", title: "Government Officer", description: "Manage complaints, update status, coordinate responses" },
    { icon: "🔒", title: "System Administrator", description: "Full system access, user management, system configuration" },
  ];

  const roleGreeting = selectedRole ? `Hello, ${selectedRole}!` : "Hello, Friend!";

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      setError("Please enter email and password.");
      setMessage("");
      return;
    }

    try {
      setError("");
      const res = await axios.post(`${API_BASE_URL}/auth/login`, {
        email: loginEmail,
        password: loginPassword,
      });

      const { token, role } = res.data;
      setMessage("Login successful!");
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      localStorage.setItem("email", loginEmail);

      if (role === "Citizen") {
        await checkCitizenProfile(token);
      } else if (role === "Government Officer") {
        await checkOfficerProfile(token);
      } else if (role === "System Administrator") {
        navigate("/admin-dashboard");
      }
    } catch (err) {
      setMessage("");
      if (err.response?.status === 403 && err.response?.data?.error?.toLowerCase().includes("banned")) {
        setError("Your account has been banned. Please contact support.");
      } else {
        setError(err.response?.data?.error || "Login failed. Please try again.");
      }
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    if (!signUpName || !signUpEmail || !signUpPassword || !selectedRole) {
      setError("Please fill all fields and select your role.");
      setMessage("");
      return;
    }
    if (!validatePassword(signUpPassword)) {
      setError(
        "Password must be at least 8 characters long, include 1 uppercase, 1 lowercase, 1 number, and 1 special character."
      );
      return;
    }
    try {
      setError("");
      const res = await axios.post(`${API_BASE_URL}/auth/signup`, {
        name: signUpName,
        email: signUpEmail,
        password: signUpPassword,
        role: selectedRole,
      });

      const { token, role } = res.data;
      setMessage("Signup successful!");
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      localStorage.setItem("email", signUpEmail);

      if (role === "Citizen") {
        await checkCitizenProfile(token);
      } else if (role === "Government Officer") {
        await checkOfficerProfile(token);
      } else if (role === "System Administrator") {
        navigate("/admin-dashboard");
      }

      setIsSignUp(false);
      setSignUpName("");
      setSignUpEmail("");
      setSignUpPassword("");
    } catch (err) {
      setError(err.response?.data?.error || "Signup failed.");
      setMessage("");
    }
  };

  const handleGoogleLogin = async (credentialResponse) => {
    try {
      const googleToken = credentialResponse.credential;
      const res = await axios.post(`${API_BASE_URL}/auth/google-login`, {
        token: googleToken,
        role: selectedRole,
      });

      const { token, role } = res.data;
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      localStorage.setItem("email", res.data.email || "");

      setMessage("Google login successful!");
      setError("");

      if (role === "Citizen") {
        await checkCitizenProfile(token);
      } else if (role === "Government Officer") {
        await checkOfficerProfile(token);
      } else if (role === "System Administrator") {
        navigate("/admin-dashboard");
      }
    } catch (err) {
      setMessage("");
      if (err.response?.status === 403 && err.response?.data?.error?.toLowerCase().includes("banned")) {
        setError("Your account has been banned. Please contact support.");
      } else {
        setError(err.response?.data?.error || "Google Login failed. Please try again.");
      }
    }
  };
  useEffect(() => {
    if (location.state?.preselectedRole) {
      setPreselectedRole(location.state.preselectedRole);
    }
  }, [location.state]);


  return (
    <>
      <Navbar />
      <div className="role-selection">
        <h2 className="role-title">Choose Your Role</h2>
        <p className="role-subtitle">Select the role that best describes your participation in CIVINET</p>
        <div className="role-grid">
          {roles.map((role, index) => (
            <div
              className={`role-card ${selectedRole === role.title ? "active" : ""}`}
              key={index}
              onClick={() => setSelectedRole(role.title)}
            >
              <div className="role-icon">{role.icon}</div>
              <h3>{role.title}</h3>
              <p>{role.description}</p>
            </div>
          ))}
        </div>
      </div>

      {selectedRole ? (
        <div className={`auth-login-wrapper ${isSignUp ? "auth-signup-mode" : ""}`}>
          {/* Login Form */}
          <div className="auth-form-container auth-signin-container">
            <form className="auth-form" onSubmit={handleLogin}>
              <h1 className="auth-title">Login</h1>
              <GoogleLogin
                onSuccess={handleGoogleLogin}
                onError={() => setError("Google login failed.")}
                theme="outline"
                shape="rectangular"
                text="signin_with"
              />
              <span className="auth-subtext">or use your email password</span>
              <input type="email" placeholder="Email" className="auth-input"
                value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required />
              <input type="password" placeholder="Password" className="auth-input"
                value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required />
              <a href="#" className="auth-link">Forgot your password?</a>
              <button className="auth-btn" type="submit">Login</button>
            </form>
          </div>

          {/* Signup Form */}
          <div className="auth-form-container auth-signup-container">
            <form className="auth-form" onSubmit={handleSignUp}>
              <h1 className="auth-title">Create Account</h1>
              <GoogleLogin
                onSuccess={handleGoogleLogin}
                onError={() => setError("Google login failed.")}
                theme="outline"
                shape="rectangular"
                text="signin_with"
              />
              <span className="auth-subtext">or use your email for registration</span>
              <input type="text" placeholder="Name" className="auth-input"
                value={signUpName} onChange={(e) => setSignUpName(e.target.value)} required />
              <input type="email" placeholder="Email" className="auth-input"
                value={signUpEmail} onChange={(e) => setSignUpEmail(e.target.value)} required />
              <input type="password" placeholder="Password" className="auth-input"
                value={signUpPassword} onChange={(e) => setSignUpPassword(e.target.value)} required />
              <button className="auth-btn" type="submit">Sign Up</button>
            </form>
          </div>

          {/* Overlay Panels */}
          <div className="auth-overlay-container">
            <div className="auth-overlay">
              <div className="auth-overlay-panel auth-overlay-left">
                <h1>Welcome Back!</h1>
                <p>Enter your personal details to access all site features</p><br />
                <button className="auth-btn ghost" onClick={() => { setIsSignUp(false); setError(""); setMessage(""); }}>
                  Login
                </button>
              </div>
              <div className="auth-overlay-panel auth-overlay-right">
                <h1>{roleGreeting}</h1>
                <p>Register to get started and explore our platform</p><br />
                <button className="auth-btn ghost" onClick={() => { setIsSignUp(true); setError(""); setMessage(""); }}>
                  Sign Up
                </button>
              </div>
            </div>
          </div>

          {/* Error Popup */}
          {error && (
            <div className="popup-overlay">
              <div className="popup-box">
                <h3>{error.toLowerCase().includes("banned") ? "Account Banned" : "Login Error"}</h3>
                <p>{error}</p>
                <button onClick={() => setError("")}>Close</button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="role-placeholder">
          <div className="placeholder-icon">⚠️</div>
          <p>Please select your role above to continue</p>
        </div>
      )}
      <Footer />
    </>
  );
};

export default Login;

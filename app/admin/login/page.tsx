"use client";

import { useState } from "react";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaSignInAlt,
} from "react-icons/fa";
import Image from "next/image";
import "./Adminlogin.css";
import toast from "react-hot-toast";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();

  const loadingToast = toast.loading("Signing in...");

  try {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        email,
        password,
      }),
    });

    toast.dismiss(loadingToast);

    if (res.ok) {
      toast.success("Login successful!");

      setTimeout(() => {
        window.location.replace("/admin/dashboard");
      }, 700);

      return;
    }

    const data = await res.json().catch(() => null);

    toast.error(data?.message || "Invalid admin credentials");
  } catch (error) {
    toast.dismiss(loadingToast);
    console.error(error);
    toast.error("Something went wrong. Please try again.");
  }
};

  return (
    <div className="adminLoginPage">
      <div className="adminLoginCard">

       <div className="adminLogo">
  <Image
    src="/imgs/ethniq-logo-new.png"
    alt="Ethniq Logo"
    width={140}
    height={60}
    priority
  />
</div>

        <h1>Admin Portal</h1>

        <p className="adminSubtitle">
          Sign in to manage products, orders and customers.
        </p>

        <form onSubmit={handleLogin} className="adminForm">

          {/* Email */}
          <div className="inputGroup">
            <label>Email Address</label>

            <div className="inputWrapper">
              <FaEnvelope className="inputIcon" />

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="inputGroup">
            <label>Password</label>

            <div className="inputWrapper">
              <FaLock className="inputIcon" />

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="eyeBtn"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          {/* Login Button */}
          <button type="submit" className="loginBtn">
            <FaSignInAlt />
            <span>Sign In</span>
          </button>

        </form>

      </div>
    </div>
  );
}
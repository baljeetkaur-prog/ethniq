"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import "./SignUp.css";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function AuthPage() {
  const router = useRouter();

  const [isLogin, setIsLogin] = useState(true);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e: any) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    setLoading(true);

    try {
      // SIGNUP
      if (!isLogin) {
        const res = await fetch(
          "/api/auth/signup",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify(form),
          }
        );

        const data = await res.json();

        if (!res.ok) {
          toast.error(
            data.error || "Signup failed"
          );
          setLoading(false);
          return;
        }

        toast.success(
          "Account created successfully"
        );
      }

      // LOGIN
      const result = await signIn(
        "credentials",
        {
          email: form.email,
          password: form.password,
          redirect: false,
        }
      );

      if (result?.error) {
        toast.error(
          "Invalid email or password"
        );
        setLoading(false);
        return;
      }

      toast.success(
        isLogin
          ? "Login successful"
          : "Account created & logged in"
      );

      // Redirect
      setTimeout(() => {
        window.location.href =
          "/account?merge=true";
      }, 1000);

    } catch {
      toast.error("Something went wrong");
    }

    setLoading(false);
  };

  // GOOGLE LOGIN
  const handleGoogleSignIn = () => {
    toast.loading("Redirecting to Google...", {
      id: "google-login",
    });

    signIn("google", {
      callbackUrl:
        "/account?merge=true",
    });
  };

  return (
    <div className="signup-wrapper">
      <div className="signup-box">

        {/* LOGO */}
        <div className="signup-logo">
          <Image
            src="/imgs/logo_new.png"
            alt="Logo"
            width={170}
            height={50}
          />
        </div>

        {/* HEADING */}
        <h2 className="signup-title">
          {isLogin
            ? "Welcome Back"
            : "Create your account"}
        </h2>

        <p className="signup-subtitle">
          {isLogin
            ? "Login to continue shopping"
            : "Join Riwaaz to start shopping premium ethnic wear"}
        </p>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="signup-form"
        >
          <input
            name="email"
            placeholder="Email Address"
            type="email"
            onChange={handleChange}
            required
          />

          <input
            name="password"
            placeholder="Password"
            type="password"
            onChange={handleChange}
            required
          />

          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? isLogin
                ? "Logging in..."
                : "Processing..."
              : isLogin
              ? "Login"
              : "Sign Up"}
          </button>
        </form>

        {/* DIVIDER */}
        <div className="divider">
          <span></span>
          <p>OR</p>
          <span></span>
        </div>

        {/* GOOGLE LOGIN */}
        <button
          className="google-btn"
          onClick={handleGoogleSignIn}
        >
          <Image
            src="/imgs/google.webp"
            alt="Google"
            width={18}
            height={18}
          />
          Continue with Google
        </button>

        {/* TOGGLE */}
        <p className="terms">
          {isLogin ? (
            <>
              Don’t have an account?{" "}
             <span
  className="toggle-auth"
  onClick={() =>
    setIsLogin(false)
  }
>
  Sign up
</span>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <span
  className="toggle-auth"
  onClick={() =>
    setIsLogin(true)
  }
>
  Login
</span>
            </>
          )}
        </p>

        <p className="privacy">
          <Link href="/privacy-policy">
            Privacy Policy
          </Link>
        </p>

      </div>
    </div>
  );
}
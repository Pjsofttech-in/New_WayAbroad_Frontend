
"use client";

import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

import styles from "./LoginModal.module.css";
import { useAuth } from "./AuthProvider";

import {
  loginUser,
  submitFormSubmission,
  getAllContinents,
  getAllCourseNames,
} from "../services/api";

export default function LoginModal({
  onClose,
  initialMode = "login",
  redirectTo = null,
}) {
  const router = useRouter();
  const { login } = useAuth();
  const [mode, setMode] = useState(initialMode);

  /* ================= LOGIN FORM STATE ================= */

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  /* ================= SIGNUP FORM STATE ================= */

  const initialSignupForm = {
    name: "",
    email: "",
    phone: "",
    password: "",
    continentId: "",
    courseId: "",
    visitPurpose: "",
    agreeTerms: false,
    contactPermission: false,
    marketingPermission: false,
  };

  const [signupForm, setSignupForm] = useState(initialSignupForm);

  /* ================= DYNAMIC DATA ================= */

  const [continents, setContinents] = useState([]);
  const [courses, setCourses] = useState([]);

  /* ================= STATUS STATES ================= */

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const loginSubmitting = useRef(false);

  /* ================= UPDATE MODE ================= */

  useEffect(() => {
    setMode(initialMode);
    setMessage("");
    setError("");
  }, [initialMode]);

  /* ================= FETCH CONTINENTS & COURSES ================= */

  useEffect(() => {
    const loadData = async () => {
      try {
        const [continentsData, coursesData] = await Promise.all([
          getAllContinents(),
          getAllCourseNames(),
        ]);

        setContinents(
          Array.isArray(continentsData) ? continentsData : []
        );

        setCourses(
          Array.isArray(coursesData) ? coursesData : []
        );
      } catch (err) {
        console.error(
          "Failed to load signup dropdown data:",
          err
        );
      }
    };

    loadData();
  }, []);

  /* ================= SWITCH TO SIGNUP ================= */

  const showSignup = () => {
    setMode("signup");
    setMessage("");
    setError("");
  };

  /* ================= SWITCH TO LOGIN ================= */

  const showLogin = () => {
    setMode("login");
    setMessage("");
    setError("");
  };

  /* ================= LOGIN INPUT CHANGE ================= */

  const handleLoginChange = (e) => {
    const { name, value } = e.target;

    setLoginForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* ================= SIGNUP INPUT CHANGE ================= */

  const handleSignupChange = (e) => {
    const {
      name,
      value,
      type,
      checked,
    } = e.target;

    setSignupForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  /* ================= LOGIN SUBMIT ================= */

  const handleLoginSubmit = async (e) => {
    e.preventDefault();

    if (loginSubmitting.current) {
      return;
    }

    loginSubmitting.current = true;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await loginUser({
        email: loginForm.email.trim(),
        password: loginForm.password,
      });

      const responseBody = response?.data ?? response;
      const result = responseBody?.data ?? responseBody;
      const user = result?.user ?? result;

      const token =
        result?.token ?? responseBody?.token ?? response?.token;

      if (typeof token !== "string" || !token.trim()) {
        throw new Error(
          result?.message ||
            result?.massage ||
            "Login succeeded but the server did not return an authentication token."
        );
      }

      login(token, user);

      setMessage("Login successful!");

      if (typeof onClose === "function") {
        onClose();
      }

      // Return users to the protected job or plans page when login was opened from Job Finder.
      const safeRedirect =
        typeof redirectTo === "string" && redirectTo.startsWith("/") && !redirectTo.startsWith("//")
          ? redirectTo
          : "/student/dashboard";
      router.push(safeRedirect);

    } catch (err) {
      const loginError =
        err?.response?.data?.message ||
        err?.response?.data?.massage ||
        err?.message ||
        "Login failed. Please check your email and password.";

      setError(
        err?.status === 401
          ? "Invalid email or password. Please try again."
          : loginError
      );

    } finally {
      loginSubmitting.current = false;
      setLoading(false);
    }
  };

  /* ================= SIGNUP SUBMIT ================= */

  const handleSignupSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!signupForm.agreeTerms) {
      setError(
        "Please agree to Wayabroad Terms and Privacy Policy."
      );
      return;
    }

    if (!signupForm.visitPurpose.trim()) {
      setError("Please select your visit purpose.");
      return;
    }

    setLoading(true);

    try {
      await submitFormSubmission({
        formType: "SIGNUP",

        name: signupForm.name.trim(),
        email: signupForm.email.trim(),
        phoneNumber: signupForm.phone.trim(),

        continentId: Number(signupForm.continentId),
        courseId: Number(signupForm.courseId),

        // Required by backend
        visitPurpose: signupForm.visitPurpose,

        password: signupForm.password,

        createdByEmail: null,
        role: null,
        branchCode: null,
        status: "NEW",
      });

      setMessage(
        "Your signup request has been submitted successfully!"
      );

      // Clear signup form
      setSignupForm({
        ...initialSignupForm,
      });

    } catch (err) {
      console.error("Signup Error:", err);

      setError(
        err?.response?.data?.message ||
          err?.response?.data?.massage ||
          err.message ||
          "Signup failed. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  /* ================= LOGIN ================= */

  if (mode === "login") {
    return (
      <div
        className={styles.overlay}
        onClick={onClose}
      >
        <div
          className={styles.loginModal}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close"
          >
            <X size={30} />
          </button>

          <h2 className={styles.loginTitle}>
            Login
          </h2>

          <form onSubmit={handleLoginSubmit}>

            {/* EMAIL */}

            <label>Email</label>

            <input
              type="email"
              name="email"
              placeholder="Enter Email"
              value={loginForm.email}
              onChange={handleLoginChange}
              required
            />

            {/* PASSWORD */}

            <label>Password</label>

            <input
              type="password"
              name="password"
              placeholder="Enter Password"
              value={loginForm.password}
              onChange={handleLoginChange}
              required
            />

            {/* REMEMBER / FORGOT */}

            <div className={styles.loginOptions}>
              <label className={styles.remember}>
                <input type="checkbox" />

                <span>
                  Remember me
                </span>
              </label>

              <button
                type="button"
                className={styles.forgot}
              >
                Forgot password?
              </button>
            </div>

            {/* LOGIN BUTTON */}

            <button
              type="submit"
              className={styles.loginButton}
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>

            {/* SUCCESS MESSAGE */}

            {message && (
              <p>{message}</p>
            )}

            {/* ERROR MESSAGE */}

            {error && (
              <p>{error}</p>
            )}

            {/* SWITCH TO SIGNUP */}

            <p className={styles.switchText}>
              Don't have an account?{" "}

              <button
                type="button"
                onClick={showSignup}
              >
                Sign up
              </button>
            </p>

          </form>
        </div>
      </div>
    );
  }

  /* ================= SIGNUP ================= */

  return (
    <div
      className={styles.overlay}
      onClick={onClose}
    >
      <div
        className={styles.signupModal}
        onClick={(e) => e.stopPropagation()}
      >

        {/* CLOSE BUTTON */}

        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Close"
        >
          <X size={30} />
        </button>

        <div className={styles.container}>

          {/* ================= LEFT SIDE ================= */}

          <div className={styles.leftSide}>

            <Image
              src="/images/signup-image.jpg"
              alt="Study Abroad"
              width={800}
              height={534}
              sizes="(max-width: 600px) 300px, 320px"
              className={styles.accountImage}
            />

            <h2>
              Create your Wayabroad account
            </h2>

            <p className={styles.subtitle}>
              One account for all your study abroad needs.
              <br />
              Sign up today.
            </p>

            <ul className={styles.benefits}>
              <li>
                ✓ Access your personalised dashboard.
              </li>

              <li>
                ✓ Shortlist and save your favourite courses.
              </li>

              <li>
                ✓ Same account can be used on the Wayabroad Live app.
              </li>
            </ul>

            <p className={styles.note}>
              Note: Creating an account won't result in a call;
              you'll only be contacted after submitting a successful
              enquiry form.
            </p>

          </div>

          {/* ================= RIGHT SIDE ================= */}

          <div className={styles.rightSide}>

            <h2 className={styles.signupTitle}>
              Create an account
            </h2>

            <form onSubmit={handleSignupSubmit}>

              {/* NAME */}

              <input
                type="text"
                name="name"
                placeholder="Enter your Name"
                value={signupForm.name}
                onChange={handleSignupChange}
                required
              />

              {/* PHONE */}

              <input
                type="tel"
                name="phone"
                placeholder="Mobile Number"
                value={signupForm.phone}
                onChange={handleSignupChange}
                required
              />

              {/* EMAIL */}

              <input
                type="email"
                name="email"
                placeholder="Enter your Email"
                value={signupForm.email}
                onChange={handleSignupChange}
                required
              />

              {/* PASSWORD */}

              <input
                type="password"
                name="password"
                placeholder="Enter your Password"
                value={signupForm.password}
                onChange={handleSignupChange}
                required
              />

              {/* VISIT PURPOSE */}

              <select
                name="visitPurpose"
                value={signupForm.visitPurpose}
                onChange={handleSignupChange}
                required
              >
                <option value="" disabled>
                  Select Visit Purpose*
                </option>

                <option value="Job">
                  Job
                </option>

                <option value="Nursing Job">
                  Nursing Job
                </option>

                <option value="Scholarship ">
                  Scholarship
                </option>

                <option value="Other">
                  Other
                </option>
              </select>

              {/* CONTINENT */}

              <select
                name="continentId"
                value={signupForm.continentId}
                onChange={handleSignupChange}
                required
              >
                <option value="" disabled>
                  Select Continent*
                </option>

                {continents.map((continent) => (
                  <option
                    key={continent.id}
                    value={continent.id}
                  >
                    {continent.continentname}
                  </option>
                ))}
              </select>

              {/* COURSE */}

              <select
                name="courseId"
                value={signupForm.courseId}
                onChange={handleSignupChange}
                required
              >
                <option value="" disabled>
                  Select Course*
                </option>

                {courses.map((course) => (
                  <option
                    key={course.id}
                    value={course.id}
                  >
                    {course.courseName}
                  </option>
                ))}
              </select>

              {/* CHECKBOXES */}

              <div className={styles.checkboxes}>

                {/* TERMS */}

                <label>
                  <input
                    type="checkbox"
                    name="agreeTerms"
                    checked={signupForm.agreeTerms}
                    onChange={handleSignupChange}
                  />

                  <span>
                    I agree to Wayabroad Terms and privacy policy
                  </span>
                </label>

                {/* CONTACT PERMISSION */}

                <label>
                  <input
                    type="checkbox"
                    name="contactPermission"
                    checked={signupForm.contactPermission}
                    onChange={handleSignupChange}
                  />

                  <span>
                    Please contact me by phone, email or SMS to assist
                    with my enquiry
                  </span>
                </label>

                {/* MARKETING */}

                <label>
                  <input
                    type="checkbox"
                    name="marketingPermission"
                    checked={signupForm.marketingPermission}
                    onChange={handleSignupChange}
                  />

                  <span>
                    I agree to receive occasional communications from
                    Wayabroad
                  </span>
                </label>

              </div>

              {/* CREATE ACCOUNT */}

              <button
                type="submit"
                className={styles.signupButton}
                disabled={loading}
              >
                {loading
                  ? "Creating Account..."
                  : "Create an account"}
              </button>

              {/* SUCCESS MESSAGE */}

              {message && (
                <p>{message}</p>
              )}

              {/* ERROR MESSAGE */}

              {error && (
                <p>{error}</p>
              )}

              {/* SWITCH TO LOGIN */}

              <p className={styles.signupSwitch}>
                Already have an account?{" "}

                <button
                  type="button"
                  onClick={showLogin}
                >
                  Sign in
                </button>
              </p>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

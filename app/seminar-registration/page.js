
"use client";

import { useState, useEffect } from "react";
import {
  submitFormSubmission,
  getAllContinents,
  getAllCourseNames,
} from "../services/api";

import styles from "./seminar-registration.module.css";

export default function SeminarRegistrationPage() {
  const [continents, setContinents] = useState([]);
  const [courses, setCourses] = useState([]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    visitPurpose: "",
    continentId: "",
    courseId: "",
    termsAccepted: false,
  });

  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // LOAD CONTINENTS AND COURSES
  useEffect(() => {
    const loadData = async () => {
      try {
        setDataLoading(true);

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
        console.error("Dropdown loading error:", err);
        setError(
          err.message || "Unable to load continents and courses."
        );
      } finally {
        setDataLoading(false);
      }
    };

    loadData();
  }, []);

  // HANDLE INPUT CHANGES
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // SUBMIT FORM
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.termsAccepted) {
      setError("Please accept the Terms and Conditions and Privacy Policy.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      await submitFormSubmission({
        formType: "COUNSELLING",

        name: form.name,
        email: form.email,
        phoneNumber: form.phone,

        visitPurpose: form.visitPurpose || null,

        continentId: form.continentId
          ? Number(form.continentId)
          : null,

        courseId: form.courseId
          ? Number(form.courseId)
          : null,

        password: null,
        createdByEmail: null,
        role: null,
        branchCode: null,
        status: "NEW",
      });

      setMessage(
        "Your seminar registration has been submitted successfully!"
      );

      setForm({
        name: "",
        email: "",
        phone: "",
        visitPurpose: "",
        continentId: "",
        courseId: "",
        termsAccepted: false,
      });
    } catch (err) {
      console.error("Seminar Registration Error:", err);

      setError(
        err.message ||
          "Failed to submit registration. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      <section className={styles.card}>

        {/* LEFT SIDE */}
        <div className={styles.details}>
          <p className={styles.eyebrow}>
            Wayabroad Seminars
          </p>

          <h1>Register for a Seminar</h1>

          <p className={styles.intro}>
            Reserve your place and get expert guidance about
            studying abroad, choosing the right course and
            preparing for the application process.
          </p>

          <div className={styles.benefits}>
            <p><span>✓</span> University and course guidance</p>
            <p><span>✓</span> Country and visa information</p>
            <p><span>✓</span> Scholarship and application advice</p>
          </div>
        </div>

        {/* RIGHT SIDE FORM */}
        <div className={styles.formSection}>
          <h2>Start Your Study Abroad Journey</h2>

          <form onSubmit={handleSubmit}>

            {/* FULL NAME */}
            <div className={styles.formGroup}>
              <input
                type="text"
                name="name"
                placeholder="Enter Full Name*"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            {/* EMAIL */}
            <div className={styles.formGroup}>
              <input
                type="email"
                name="email"
                placeholder="Enter Email*"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            {/* PHONE */}
            <div className={styles.formGroup}>
              <input
                type="tel"
                name="phone"
                placeholder="Phone Number*"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </div>

            {/* VISIT PURPOSE */}
            <div className={styles.formGroup}>
              <select
                name="visitPurpose"
                value={form.visitPurpose}
                onChange={handleChange}
              >
                <option value="">Select Visit Purpose</option>
                <option value="Job">Job</option>
                <option value="Nursing Job">Nursing Job</option>
                <option value="Scholarship">Scholarship</option>
                <option value="Education">Education</option>
              </select>
            </div>

            {/* CONTINENT */}
            <div className={styles.formGroup}>
              <select
                name="continentId"
                value={form.continentId}
                onChange={handleChange}
                disabled={dataLoading}
              >
                <option value="">
                  {dataLoading
                    ? "Loading Continents..."
                    : "Select Continent"}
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
            </div>

            {/* COURSE */}
            <div className={styles.formGroup}>
              <select
                name="courseId"
                value={form.courseId}
                onChange={handleChange}
                disabled={dataLoading}
              >
                <option value="">
                  {dataLoading
                    ? "Loading Courses..."
                    : "Select Course"}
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
            </div>

            {/* TERMS AND CONDITIONS */}
            <div className={styles.termsGroup}>
              <input
                type="checkbox"
                id="seminar-terms"
                name="termsAccepted"
                checked={form.termsAccepted}
                onChange={handleChange}
                required
              />

              <label htmlFor="seminar-terms">
                I have read and agreed to{" "}
                <a
                  href="/terms-and-conditions"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Terms and Conditions
                </a>{" "}
                and{" "}
                <a
                  href="/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Privacy Policy
                </a>
              </label>
            </div>

            {/* SUCCESS MESSAGE */}
            {message && (
              <p className={styles.successMessage}>
                {message}
              </p>
            )}

            {/* ERROR MESSAGE */}
            {error && (
              <p className={styles.errorMessage}>
                {error}
              </p>
            )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading || dataLoading}
            >
              {loading ? "Submitting..." : "Register Now"}
            </button>

          </form>
        </div>
      </section>
    </main>
  );
}

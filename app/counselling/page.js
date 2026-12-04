"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  submitFormSubmission,
  getAllContinents,
  getAllCourseNames,
} from "../services/api";

import styles from "./counselling.module.css";

export default function CounsellingPage() {
  const [continents, setContinents] = useState([]);
  const [courses, setCourses] = useState([]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    visitPurpose: "",
    continentId: "",
    courseId: "",
    agree: false,
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // FETCH CONTINENTS AND COURSES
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
        console.error("Failed to load dropdown data:", err);

        setError(
          err.message || "Failed to load continents and courses."
        );
      }
    };

    loadData();
  }, []);

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // SUBMIT COUNSELLING FORM
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.visitPurpose) {
      setError("Please select your visit purpose.");
      return;
    }

    if (!form.agree) {
      setError("Please agree to terms & privacy policy.");
      return;
    }

    if (!form.continentId) {
      setError("Please select a continent.");
      return;
    }

    if (!form.courseId) {
      setError("Please select a course.");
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

        visitPurpose: form.visitPurpose,

        continentId: Number(form.continentId),
        courseId: Number(form.courseId),

        password: null,
        createdByEmail: null,
        role: null,
        branchCode: null,
        status: "NEW",
      });

      setMessage(
        "Your free consultation request has been submitted successfully!"
      );

      setForm({
        name: "",
        email: "",
        phone: "",
        visitPurpose: "",
        continentId: "",
        courseId: "",
        agree: false,
      });
    } catch (err) {
      console.error("Counselling Error:", err);

      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.counsellingPage}>
      <section className={styles.leftSection}>
        <div className={styles.leftContent}>
          <h1>
            Take The First Step To
            <span>STUDY ABROAD</span>
          </h1>

          <div className={styles.features}>
            {[
              "Visa preparation guidance",
              "Counselling on study options",
              "University application support",
              "Education finance information",
              "Scholarship search guidance",
              "Course and destination selection",
              "Pre-departure planning",
            ].map((feature) => (
              <div className={styles.feature} key={feature}>
                <span className={styles.check}>✓</span>
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.formSection}>
        <div className={styles.formHeader}>
          Start Your Study Abroad Journey
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          {/* NAME */}
          <input
            type="text"
            name="name"
            placeholder="Enter Full Name*"
            value={form.name}
            onChange={handleChange}
            required
          />

          {/* EMAIL */}
          <input
            type="email"
            name="email"
            placeholder="Enter Email*"
            value={form.email}
            onChange={handleChange}
            required
          />

          {/* PHONE */}
          <input
            type="tel"
            name="phone"
            placeholder="Phone Number*"
            value={form.phone}
            onChange={handleChange}
            required
          />

          {/* VISIT PURPOSE */}
          <select
            name="visitPurpose"
            value={form.visitPurpose}
            onChange={handleChange}
            required
          >
            <option value="" disabled>
              Select Visit Purpose*
            </option>

            <option value="Job">Job</option>
            <option value="Nursing Job">Nursing Job</option>
            <option value="Scholarship">Scholarship</option>
            <option value="Other">Other</option>
          </select>

          {/* CONTINENT */}
          <select
            name="continentId"
            value={form.continentId}
            onChange={handleChange}
            required
          >
            <option value="" disabled>
              Select Continent*
            </option>

            {continents.map((continent) => (
              <option key={continent.id} value={continent.id}>
                {continent.continentname}
              </option>
            ))}
          </select>

          {/* COURSE */}
          <select
            name="courseId"
            value={form.courseId}
            onChange={handleChange}
            required
          >
            <option value="" disabled>
              Select Course*
            </option>

            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.courseName}
              </option>
            ))}
          </select>

          {/* TERMS AND CONDITIONS */}
          <label className={styles.terms}>
            <input
              type="checkbox"
              name="agree"
              checked={form.agree}
              onChange={handleChange}
              required
            />

            <span>
              I have read and agreed to{" "}
              <Link href="/terms-and-conditions">
                Terms and Conditions
              </Link>{" "}
              and{" "}
              <Link href="/privacy-policy">
                Privacy Policy
              </Link>
            </span>
          </label>

          {/* SUBMIT */}
          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Register for Seminar"}
          </button>

          {message && (
            <p className={styles.successMessage}>
              {message}
            </p>
          )}

          {error && (
            <p className={styles.errorMessage}>
              {error}
            </p>
          )}
        </form>
      </section>
    </main>
  );
}
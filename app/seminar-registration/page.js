"use client";

import { useState } from "react";
import { submitFormSubmission } from "../services/api";
import styles from "./seminar-registration.module.css";

export default function SeminarRegistrationPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    seminarType: "",
    preferredLocation: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await submitFormSubmission({
        formType: "COUNSELLING",
        name: form.name,
        email: form.email,
        phoneNumber: form.phone,
        visitPurpose: [
          "Seminar Registration",
          form.seminarType,
          form.preferredLocation
            ? `Location: ${form.preferredLocation}`
            : "",
        ].filter(Boolean).join(" - "),
        continentId: null,
        courseId: null,
        password: null,
        createdByEmail: null,
        role: null,
        branchCode: null,
        status: "NEW",
      });

      setMessage("Your seminar registration has been submitted successfully!");
      setForm({
        name: "",
        email: "",
        phone: "",
        seminarType: "",
        preferredLocation: "",
      });
    } catch (submitError) {
      console.error("Seminar Registration Error:", submitError);
      setError(
        submitError?.message ||
          "Failed to submit seminar registration. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <div className={styles.details}>
          <p className={styles.eyebrow}>Wayabroad Seminars</p>
          <h1>Register for a Seminar</h1>
          <p className={styles.intro}>
            Reserve your place and get expert guidance about studying abroad,
            choosing the right course and preparing for the application process.
          </p>

          <div className={styles.benefits}>
            <p><span>✓</span> University and course guidance</p>
            <p><span>✓</span> Country and visa information</p>
            <p><span>✓</span> Scholarship and application advice</p>
          </div>
        </div>

        <div className={styles.formSection}>
          <h2>Seminar Registration Form</h2>

          <form onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
              <label htmlFor="seminar-name">Full Name <span>*</span></label>
              <input
                id="seminar-name"
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="seminar-email">Email Address <span>*</span></label>
              <input
                id="seminar-email"
                type="email"
                name="email"
                placeholder="Enter your email address"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="seminar-phone">Phone Number <span>*</span></label>
              <input
                id="seminar-phone"
                type="tel"
                name="phone"
                placeholder="Enter your phone number"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="seminar-type">Seminar Interest</label>
              <select
                id="seminar-type"
                name="seminarType"
                value={form.seminarType}
                onChange={handleChange}
              >
                <option value="">Select a seminar</option>
                <option value="Study Abroad Seminar">Study Abroad Seminar</option>
                <option value="University Application Seminar">University Application Seminar</option>
                <option value="Scholarship Seminar">Scholarship Seminar</option>
                <option value="Visa Guidance Seminar">Visa Guidance Seminar</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="preferred-location">Preferred Location</label>
              <input
                id="preferred-location"
                type="text"
                name="preferredLocation"
                placeholder="City or seminar location"
                value={form.preferredLocation}
                onChange={handleChange}
              />
            </div>

            {message && <p className={styles.successMessage}>{message}</p>}
            {error && <p className={styles.errorMessage}>{error}</p>}

            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? "Submitting..." : "Register Now"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

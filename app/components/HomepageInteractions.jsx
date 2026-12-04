"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import {
  getAllContinents,
  getAllCourseNames,
  submitFormSubmission,
} from "../services/api";

import styles from "../home.module.css";

// ==========================================
// CONTINENT TABS
// ==========================================

export function ContinentTabs({ countries = [] }) {
  const [tab, setTab] = useState("Australia");

  const featuredCountries = [
    "Australia",
    "Canada",
    "UK",
    "USA",
  ];

  return (
    <section className={styles.continents} id="exams">
      <h2>Explore Study Destinations</h2>

      <div className={styles.tabs}>
        {featuredCountries.map((country) => (
          <button
            key={country}
            type="button"
            className={tab === country ? styles.selected : ""}
            onClick={() => setTab(country)}
            aria-pressed={tab === country}
          >
            {country}
          </button>
        ))}
      </div>

      <h3 className={styles.destinationHeading}>
        Study Abroad Guides
      </h3>

      {countries.length > 0 ? (
        <ul className={styles.destinationLinks}>
          {countries.map(({ id, name }) => (
            <li key={id}>
              <Link
                href={`/study-abroad/${encodeURIComponent(id)}`}
                className={styles.destinationLink}
              >
                Study abroad in {name}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p
          className={styles.destinationUnavailable}
          role="status"
        >
          Destination guides are temporarily unavailable.
          Please try again later.
        </p>
      )}
    </section>
  );
}

// ==========================================
// HOMEPAGE CONSULTATION FORM
// ==========================================

export function HomepageConsultationForm() {
  const formRef = useRef(null);

  const [continents, setContinents] = useState([]);
  const [courses, setCourses] = useState([]);

  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    visitPurpose: "",
    continentId: "",
    courseId: "",
    agree: false,
  });

  // FETCH DATA WHEN FORM IS NEAR VIEWPORT
  useEffect(() => {
    let observer;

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
        console.error("Failed to load dropdown data:", err);

        setError(
          err.message || "Unable to load dropdown data."
        );
      } finally {
        setDataLoading(false);
      }
    };

    const formElement = formRef.current;

    if (!formElement) return;

    if (!("IntersectionObserver" in window)) {
      loadData();
      return;
    }

    observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          loadData();
        }
      },
      { rootMargin: "600px 0px" }
    );

    observer.observe(formElement);

    return () => {
      if (observer) observer.disconnect();
    };
  }, []);

  // HANDLE INPUT CHANGE
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // SUBMIT FORM
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.visitPurpose) {
      setError("Please select your visit purpose.");
      return;
    }

    if (!form.agree) {
      setError("Please agree to the terms & privacy policy.");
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
    setSent(false);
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

      setSent(true);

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
      console.error("Consultation Error:", err);

      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      <h3>Start Your Study Abroad Journey</h3>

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
        disabled={dataLoading}
      >
        <option value="" disabled>
          {dataLoading ? "Loading Continents..." : "Select Continent*"}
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
        disabled={dataLoading}
      >
        <option value="" disabled>
          {dataLoading ? "Loading Courses..." : "Select Course*"}
        </option>

        {courses.map((course) => (
          <option key={course.id} value={course.id}>
            {course.courseName}
          </option>
        ))}
      </select>

      {/* TERMS AND CONDITIONS */}
      <label>
        <input
          type="checkbox"
          name="agree"
          checked={form.agree}
          onChange={handleChange}
          required
        />

        I have read and agreed to{" "}
        <Link href="/terms-and-conditions">
          Terms and Conditions
        </Link>{" "}
        and{" "}
        <Link href="/privacy-policy">
          Privacy Policy
        </Link>
      </label>

      {/* SUBMIT */}
      <button
        type="submit"
        disabled={loading || dataLoading}
      >
        {loading ? "Submitting..." : "Register for Seminar"}
      </button>

      {sent && (
        <p className={styles.success}>
          Request submitted successfully!
        </p>
      )}

      {error && (
        <p className="text-red-600" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
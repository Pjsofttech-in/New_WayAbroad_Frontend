"use client";

import { useState, useEffect } from "react";

import {
  submitFormSubmission,
  getAllContinents,
  getAllCourseNames,
} from "../services/api";

export default function ConsultationForm() {
  const [continents, setContinents] = useState([]);
  const [courses, setCourses] = useState([]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    visitPurpose: "",
    continentId: "",
    courseId: "",
  });

  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // FETCH CONTINENTS AND COURSES
  useEffect(() => {
    const loadData = async () => {
      try {
        setDataLoading(true);
        setError("");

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
          err.message || "Unable to load courses and continents."
        );

        setContinents([]);
        setCourses([]);
      } finally {
        setDataLoading(false);
      }
    };

    loadData();
  }, []);

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  // SUBMIT FORM
  const handleSubmit = async (e) => {
    e.preventDefault();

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
        "Thank you! Your consultation request has been submitted successfully."
      );

      setForm({
        name: "",
        email: "",
        phone: "",
        visitPurpose: "",
        continentId: "",
        courseId: "",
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
    <form onSubmit={handleSubmit}>
      {/* NAME */}
      <div>
        <label>Full Name</label>

        <input
          type="text"
          name="name"
          placeholder="Enter Full Name"
          value={form.name}
          onChange={handleChange}
          required
        />
      </div>

      {/* EMAIL */}
      <div>
        <label>Email Address</label>

        <input
          type="email"
          name="email"
          placeholder="Enter Email Address"
          value={form.email}
          onChange={handleChange}
          required
        />
      </div>

      {/* PHONE */}
      <div>
        <label>Phone Number</label>

        <input
          type="tel"
          name="phone"
          placeholder="Enter Phone Number"
          value={form.phone}
          onChange={handleChange}
          required
        />
      </div>

      {/* VISIT PURPOSE */}
      <div>
        <label>Visit Purpose</label>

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
      </div>

      {/* CONTINENT */}
      <div>
        <label>Preferred Continent</label>

        <select
          name="continentId"
          value={form.continentId}
          onChange={handleChange}
          required
          disabled={dataLoading}
        >
          <option value="" disabled>
            {dataLoading
              ? "Loading Continents..."
              : "Select Continent"}
          </option>

          {continents.map((continent) => (
            <option key={continent.id} value={continent.id}>
              {continent.continentname}
            </option>
          ))}
        </select>
      </div>

      {/* COURSE */}
      <div>
        <label>Preferred Course</label>

        <select
          name="courseId"
          value={form.courseId}
          onChange={handleChange}
          required
          disabled={dataLoading}
        >
          <option value="" disabled>
            {dataLoading ? "Loading Courses..." : "Select Course"}
          </option>

          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.courseName}
            </option>
          ))}
        </select>
      </div>

      {/* ERROR */}
      {error && (
        <p className="text-red-600">
          {error}
        </p>
      )}

      {/* SUCCESS */}
      {message && (
        <p className="text-green-600">
          {message}
        </p>
      )}

      {/* SUBMIT */}
      <button
        type="submit"
        disabled={loading || dataLoading}
      >
        {loading ? "Submitting..." : "Book Free Consultation"}
      </button>
    </form>
  );
}
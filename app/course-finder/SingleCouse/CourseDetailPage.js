"use client";

import React from "react";
import styles from "./SingleCourse.module.css";

const firstValue = (...values) => {
  const value = values.find(
    (item) => item !== undefined && item !== null && String(item).trim() !== ""
  );
  return value === undefined ? "N/A" : value;
};

const formatFee = (value) => {
  if (value === undefined || value === null || String(value).trim() === "") {
    return "N/A";
  }
  if (typeof value === "number" || /^\d+(\.\d+)?$/.test(String(value).replace(/,/g, ""))) {
    const amount = Number(String(value).replace(/,/g, ""));
    return `₹${amount.toLocaleString("en-IN")}`;
  }
  return String(value);
};

const validUrl = (value) => {
  if (!value || typeof value !== "string") return "";
  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[\w.-]+\.[a-z]{2,}([/:?#].*)?$/i.test(trimmed)) return `https://${trimmed}`;
  return "";
};

function DetailField({ label, value, link }) {
  const url = validUrl(link);
  return (
    <div className={styles.field}>
      <span className={styles.fieldLabel}>{label}</span>
      {url ? (
        <a className={styles.fieldValueLink} href={url} target="_blank" rel="noopener noreferrer">
          {value === "N/A" ? "Open link" : String(value)}
        </a>
      ) : (
        <strong className={styles.fieldValue}>{String(value)}</strong>
      )}
    </div>
  );
}

export default function CourseDetailPage({ course = {}, college = {}, university = {}, onBack }) {
  const courseName = firstValue(course.name, course.courseName);
  const collegeName = firstValue(college.collegeName, college.name);
  const universityName = firstValue(university.universityName, university.name);
  const website = validUrl(course.websiteLink || college.websiteLink);
  const application = validUrl(course.applicationLink || course.applyLink || college.applicationLink);

  const sections = [
    {
      title: "Course Information",
      fields: [
        ["College Name", collegeName],
        ["University Name", universityName],
        ["Course Name", courseName],
        ["Stream Name", firstValue(course.streamName, course.stream?.streamName, course.stream)],
        ["Description", firstValue(course.description)],
        ["Duration", firstValue(course.duration)],
        ["Institute Rank", firstValue(course.institute_rank, course.instituteRank, college.institute_rank, college.instituteRank)],
        ["Intake", firstValue(course.intake)],
      ],
    },
    {
      title: "Fees and Requirements",
      fields: [
        ["Tuition Fees", formatFee(firstValue(course.tutionFees, course.tuitionFees, course.tuitionFee) === "N/A" ? "" : firstValue(course.tutionFees, course.tuitionFees, course.tuitionFee))],
        ["Application Fees", formatFee(firstValue(course.applicationFees, course.applicationFee) === "N/A" ? "" : firstValue(course.applicationFees, course.applicationFee))],
        ["Tuition Fees (INR)", formatFee(firstValue(course.tutionFeesINR, course.tuitionFeesINR) === "N/A" ? "" : firstValue(course.tutionFeesINR, course.tuitionFeesINR))],
        ["Total Fees (INR)", formatFee(firstValue(course.feesINR, course.totalFeesINR) === "N/A" ? "" : firstValue(course.feesINR, course.totalFeesINR))],
        ["Academic Requirements", firstValue(course.academicRequirements)],
        ["English Exam Requirements", firstValue(course.englishExamRequirements, course.englishRequirement, course.englishRequirements)],
        ["Exam Score", firstValue(course.examScore)],
        ["Exam Type", firstValue(course.examType)],
        ["Additional Requirements", firstValue(course.additionalRequirements)],
      ],
    },
    {
      title: "Additional Facilities",
      fields: [
        ["Scholarship", firstValue(course.scholarship)],
        ["Hostel Available", firstValue(course.hostel)],
        ["Hostel Fees", formatFee(firstValue(course.hostelFees) === "N/A" ? "" : course.hostelFees)],
      ],
    },
  ];

  return (
    <main className={styles.page}>
      <button type="button" className={styles.backButton} onClick={onBack}>
        <span aria-hidden="true">←</span> Back to Course Finder
      </button>

      <header className={styles.header}>
        <span className={styles.eyebrow}>COURSE DETAILS</span>
        <h1>{courseName}</h1>
        <p>{collegeName} <span aria-hidden="true">·</span> {universityName}</p>
      </header>

      {sections.map((section) => (
        <section className={styles.section} key={section.title}>
          <h2>{section.title}</h2>
          <div className={styles.grid}>
            {section.fields.map(([label, value]) => (
              <DetailField key={label} label={label} value={value} />
            ))}
          </div>
        </section>
      ))}

      {/* <section className={styles.section}>
        <h2>Useful Links</h2>
        <div className={styles.grid}>
          <DetailField label="Website" value={website || "N/A"} link={website} />
          <DetailField label="Application Link" value={application || "N/A"} link={application} />
        </div>
      </section> */}

      <div className={styles.actions}>
        {application ? (
          <a className={styles.primaryAction} href={application} target="_blank" rel="noopener noreferrer">Apply Now</a>
        ) : (
          <span className={styles.disabledAction}>Application link unavailable</span>
        )}
        {website ? (
          <a className={styles.secondaryAction} href={website} target="_blank" rel="noopener noreferrer">Visit Website</a>
        ) : null}
      </div>
    </main>
  );
}

import { canonicalMetadata } from "../seo-utils";
import BreadcrumbJsonLd from "../components/BreadcrumbJsonLd";

export const metadata = {
  ...canonicalMetadata("/seminar-registration"),
  title: "Seminar Registration",
  description:
    "Register for a Wayabroad seminar to get guidance on study abroad destinations, universities, applications and visas.",
};

export default function Layout({ children }) {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          {
            name: "Seminar Registration",
            path: "/seminar-registration",
          },
        ]}
      />
      {children}
    </>
  );
}

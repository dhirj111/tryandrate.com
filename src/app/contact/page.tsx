import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { getEnv } from "@/lib/env";

export function generateMetadata(): Metadata {
  const siteUrl = getEnv().NEXT_PUBLIC_SITE_URL;
  return {
    title: "Contact Us",
    description:
      "Send questions, editorial corrections, or feedback to the TryAndRate team.",
    alternates: { canonical: `${siteUrl}/contact` },
  };
}

export default function ContactPage() {
  const env = getEnv();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: env.NEXT_PUBLIC_SITE_URL },
            {
              "@type": "ListItem",
              position: 2,
              name: "Contact",
              item: `${env.NEXT_PUBLIC_SITE_URL}/contact`,
            },
          ],
        }}
      />
      <div className="container section">
        <div className="prose-container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Contact</span>
          </nav>

          <div className="card">
            <h1>Contact TryAndRate</h1>
            <p className="muted">
              Have a question about our tools, spotted an error in an editorial
              guide, or want to share feedback? Use the form below to reach us.
            </p>
            {env.CONTACT_EMAIL && (
              <p className="small muted">
                Direct email:{" "}
                <a href={`mailto:${env.CONTACT_EMAIL}`}>{env.CONTACT_EMAIL}</a>
              </p>
            )}
            <ContactForm />
          </div>
        </div>
      </div>
    </>
  );
}

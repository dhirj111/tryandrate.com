import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { getEnv } from "@/lib/env";
import { getSiteUrl } from "@/lib/site-url";

export function generateMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  return {
    title: "Contact TryAndRate",
    description:
      "Send questions, editorial corrections, or feedback to the TryAndRate team using our contact form or listed email address.",
    alternates: { canonical: `${siteUrl}/contact` },
  };
}

export default function ContactPage() {
  const env = getEnv();
  const siteUrl = getSiteUrl();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
            {
              "@type": "ListItem",
              position: 2,
              name: "Contact",
              item: `${siteUrl}/contact`,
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

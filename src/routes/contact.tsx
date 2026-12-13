import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/site/Button";
import { useContactSettings } from "@/hooks/useContactSettings";
import { adminService } from "@/services/adminService";
import { showToast } from "@/lib/toast";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { LocalBusinessSchema } from "@/components/site/StructuredData";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Root · Truly Natural" },
      {
        name: "description",
        content:
          "Talk to us — email, Instagram, phone, or the contact form. We read and respond to every message.",
      },
      { property: "og:title", content: "Contact Root — Truly Natural" },
      {
        property: "og:description",
        content: "Talk to us — email, Instagram, phone, or the contact form.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Contact Root — Truly Natural" },
      {
        name: "twitter:description",
        content: "Talk to us — email, Instagram, phone, or the contact form.",
      },
    ],
    links: [{ rel: "canonical", href: "https://trulyroot.com/contact" }],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const contactSettings = useContactSettings();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !message) {
      showToast.error("Form Validation", "Please fill in all required fields.");
      return;
    }

    const newMessage = {
      id: `msg-${Date.now()}`,
      name: fullName.trim(),
      email: email.trim(),
      subject: subject.trim() || "Store Inquiry",
      message: message.trim(),
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    adminService.saveContactMessage(newMessage);
    showToast.success(
      "Message Transmitted",
      "We read every message. Our curators will respond shortly.",
    );
    setSent(true);

    // Clear fields
    setFullName("");
    setEmail("");
    setSubject("");
    setMessage("");
  };

  return (
    <div className="pt-8 sm:pt-12 pb-20 sm:pb-32">
      <LocalBusinessSchema />
      <section className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mb-6 sm:mb-8">
        <Breadcrumbs items={[{ label: "Contact" }]} dark />
      </section>
      <section className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12">
        <Reveal>
          <p className="eyebrow mb-4 sm:mb-6">Contact</p>
        </Reveal>
        <Reveal delay={100}>
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-9xl text-bone leading-[1.02] sm:leading-[0.98] max-w-5xl">
            We would love to hear from you.
          </h1>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-12 mt-12 sm:mt-20 grid lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-5 space-y-10">
          <Reveal>
            <div>
              <p className="eyebrow mb-3">Write to us</p>
              <a
                href={`mailto:${contactSettings.email}`}
                className="font-display text-3xl text-bone link-underline inline-block"
              >
                {contactSettings.email}
              </a>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div>
              <p className="eyebrow mb-3">Speak to us</p>
              <a
                href={`tel:${contactSettings.phone.replace(/\s+/g, "")}`}
                className="font-display text-3xl text-bone link-underline inline-block"
              >
                {contactSettings.phone}
              </a>
            </div>
          </Reveal>
          <Reveal delay={160}>
            <div>
              <p className="eyebrow mb-3">Follow</p>
              <a
                href={contactSettings.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="font-display text-3xl text-bone link-underline inline-block"
              >
                {contactSettings.instagramUrl.includes("instagram.com/")
                  ? `@${contactSettings.instagramUrl.split("instagram.com/")[1]?.replace(/\/$/, "") || "trulyroot"}`
                  : "@trulyroot"}
              </a>
            </div>
          </Reveal>
          <Reveal delay={240}>
            <div>
              <p className="eyebrow mb-3">Headquarters</p>
              <p className="text-bone/70 leading-[1.8] whitespace-pre-line">
                {contactSettings.address ||
                  "The Root Headquarter — Katra Gulab Singh, Pratapgarh, UP, India, 230402"}
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal as="div" className="lg:col-span-7" delay={120}>
          <form onSubmit={handleSubmit} className="bg-charcoal p-10 lg:p-14">
            <p className="eyebrow mb-8">Send a note</p>
            <div className="space-y-6">
              <Field label="Your name" required value={fullName} onChange={setFullName} />
              <Field label="Email" type="email" required value={email} onChange={setEmail} />
              <Field label="Subject" value={subject} onChange={setSubject} />
              <Field label="Message" textarea required value={message} onChange={setMessage} />
            </div>
            <div className="mt-10">
              <Button variant="filled" type="submit" className="w-full">
                {sent ? "Sent — thank you" : "Send Message"}
              </Button>
            </div>
          </form>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1500px] px-6 lg:px-12 mt-32">
        <Reveal>
          <div className="relative aspect-[21/9] bg-charcoal overflow-hidden flex items-center justify-center">
            <svg
              className="absolute inset-0 w-full h-full opacity-30"
              viewBox="0 0 200 100"
              preserveAspectRatio="none"
            >
              <defs>
                <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path
                    d="M 10 0 L 0 0 0 10"
                    fill="none"
                    stroke="rgba(233,228,216,0.15)"
                    strokeWidth="0.2"
                  />
                </pattern>
              </defs>
              <rect width="200" height="100" fill="url(#grid)" />
              <circle cx="100" cy="50" r="2" fill="#1F6B47" />
              <circle cx="100" cy="50" r="6" fill="none" stroke="#1F6B47" strokeOpacity="0.4" />
              <circle cx="100" cy="50" r="12" fill="none" stroke="#1F6B47" strokeOpacity="0.2" />
            </svg>
            <div className="relative text-center px-4">
              <p className="font-display text-2xl sm:text-3xl text-bone">The Root Headquarter</p>
              <p className="eyebrow mt-2 leading-relaxed">
                Katra Gulab Singh, Pratapgarh, UP, India · 230402
              </p>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

function Field({
  label,
  type = "text",
  required,
  textarea,
  value,
  onChange,
}: {
  label: string;
  type?: string;
  required?: boolean;
  textarea?: boolean;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="eyebrow text-bone/55 block mb-2">
        {label}
        {required && " *"}
      </span>
      {textarea ? (
        <textarea
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={5}
          className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-3 text-bone resize-none transition-colors"
        />
      ) : (
        <input
          type={type}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent border-b border-hairline focus:border-emerald outline-none py-3 text-bone transition-colors"
        />
      )}
    </label>
  );
}

"use client";

import axios from "axios";
import { motion } from "framer-motion";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { useSection, useSiteData } from "@/components/SiteDataProvider";
import { createEventId, trackLead } from "@/lib/metaPixel";

const DEFAULT_HEADING = "Got questions? We're always here to help";
const filled = (v) => (typeof v === "string" && v.trim() ? v.trim() : "");

export default function ContactSection() {
  // Admin: Page content → Other sections → Office addresses (any number of addresses).
  const offices = useSection("offices").items.map((o) => ({ ...o, address: String(o.address || "").split("\n").filter(Boolean) }));
  // Admin: Settings → Contact (phone/email) wins, then Page content → Contact.
  const { settings, contact: page } = useSiteData();
  const cms = page || {};
  const phone = filled(settings?.contact?.phone) || filled(cms.phone) || "8178939033";
  const supportEmail = filled(settings?.contact?.email) || filled(cms.email) || "reply@suhtech.in";
  const hours = filled(cms.hours);
  // Only Google Maps embed links are shown in the map frame.
  const mapUrl = /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/.test(filled(cms.mapUrl)) ? filled(cms.mapUrl) : "";
  const customHeading =
    filled(cms.heading) && cms.heading.replace(/\s+/g, " ").trim() !== DEFAULT_HEADING ? cms.heading : null;

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [shareWithMeta, setShareWithMeta] = useState(false);
  const isSubmittingRef = useRef(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Phone: digits only, exactly 10 digits
    const next = name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;
    setFormData((prev) => ({ ...prev, [name]: next }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setSubmitStatus(null);

    if (!/^\d{10}$/.test(formData.phone)) {
      setSubmitStatus({ type: "error", message: "Please enter a valid 10-digit phone number." });
      isSubmittingRef.current = false;
      setTimeout(() => setSubmitStatus(null), 5000);
      return;
    }
    setIsSubmitting(true);

    try {
      // One ID per submission, shared by the browser and server Lead events.
      const eventId = createEventId();
      const response = await axios.post("/api/contact", { ...formData, eventId });

      if (response.data.success) {
        setSubmitStatus({ type: "success", message: "Message sent successfully!" });
        setFormData({ name: "", email: "", phone: "", message: "" });

        // Meta Lead: only after the server confirms the submission. The visitor's details
        // are added (hashed) only if they ticked the box.
        trackLead(response.data.eventId || eventId, shareWithMeta ? formData : null);
        setShareWithMeta(false);
      }
    } catch (error) {
      setSubmitStatus({
        type: "error",
        message: error.response?.data?.error || "Failed to send message. Please try again.",
      });
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      setTimeout(() => setSubmitStatus(null), 5000);
    }
  };

  return (
    <section
      className="
        relative py-12 sm:py-16 lg:py-24 px-4 sm:px-6 md:px-10 overflow-hidden
        bg-gradient-to-b from-[#f6f4ff] via-[#f4f3ff] to-[#f2f1ff]
        dark:from-[#060615] dark:via-[#08081c] dark:to-[#09091f]
      "
    >
      {/* Pink planet glow */}
      <div
        className="
          absolute bottom-[-120px] left-[-120px] w-[420px] h-[420px]
          bg-gradient-to-tr from-fuchsia-400/500 to-purple-400/100
          blur-[140px] rounded-full pointer-events-none
          dark:from-fuchsia-500/60 dark:to-purple-500/40
        "
      />

      {/* Noise texture */}
      <div
        className="
          absolute inset-0 opacity-[0.25] pointer-events-none
          bg-[url('https://grainy-gradients.vercel.app/noise.svg')]
          mix-blend-soft-light
          dark:opacity-[0.15]
        "
      ></div>

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-left sm:text-center mb-12 lg:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-4">
            {customHeading ? (
              <span className="bg-gradient-to-r from-purple-600 to-blue-500 bg-clip-text text-transparent dark:from-purple-400 dark:to-blue-300">
                {customHeading}
              </span>
            ) : (
              <>
                <span className="bg-gradient-to-r from-purple-600 to-blue-500 bg-clip-text text-transparent dark:from-purple-400 dark:to-blue-300">
                  Got questions?
                </span>{" "}
                <span className="text-gray-600 dark:text-gray-300">
                  We're <br className="hidden sm:block" /> always here to help
                </span>
              </>
            )}
          </h2>

          <p className="text-gray-600 dark:text-gray-400 max-w-xl sm:mx-auto">
            {filled(cms.subheading) || "We're open to feedback, collabs, or curious minds. Drop us a message."}
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* LEFT SIDE INFO */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6 lg:space-y-10"
          >
            {/* Phone */}
            <div className="flex items-start gap-4 lg:gap-6">
              <div
                className="
                  w-10 h-10 lg:w-12 lg:h-12 rounded-xl flex items-center justify-center
                  bg-purple-500/15 text-purple-600
                  dark:bg-purple-600/20 dark:text-purple-400
                "
              >
                <Phone size={20} className="lg:w-[22px] lg:h-[22px]" />
              </div>
              <div>
                <h4 className="text-gray-900 dark:text-white font-semibold text-base lg:text-lg">
                  Phone Number
                </h4>
                <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 text-sm lg:text-base">{phone}</a>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start gap-4 lg:gap-6">
              <div
                className="
                  w-10 h-10 lg:w-12 lg:h-12 rounded-xl flex items-center justify-center
                  bg-blue-500/15 text-blue-600
                  dark:bg-blue-600/20 dark:text-blue-300
                "
              >
                <Mail size={20} className="lg:w-[22px] lg:h-[22px]" />
              </div>
              <div>
                <h4 className="text-gray-900 dark:text-white font-semibold text-base lg:text-lg">
                  Email Support
                </h4>
                <a
                  href={`mailto:${supportEmail}`}
                  className="text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors cursor-pointer text-sm lg:text-base break-all"
                >
                  {supportEmail}
                </a>
              </div>
            </div>

            {/* Locations */}
            <div className="flex items-start gap-4 lg:gap-6">
              <div
                className="
                  w-10 h-10 lg:w-12 lg:h-12 rounded-xl flex items-center justify-center shrink-0
                  bg-cyan-500/15 text-cyan-600
                  dark:bg-cyan-500/20 dark:text-cyan-300
                "
              >
                <MapPin size={20} className="lg:w-[22px] lg:h-[22px]" />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-gray-900 dark:text-white font-semibold text-base lg:text-lg">
                  Office Locations
                </h4>
                <div className="mt-4 grid gap-3">
                  {offices.map((office) => (
                    <address
                      key={office.title}
                      className="
                        not-italic rounded-2xl border border-white/60 bg-white/55 p-4
                        shadow-sm backdrop-blur-sm
                        dark:border-white/10 dark:bg-white/[0.04]
                      "
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-200">
                          {office.region}
                        </span>
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                          {office.title}
                        </span>
                      </div>
                      {office.company && (
                        <p className="mt-3 text-sm font-medium text-gray-800 dark:text-gray-200">
                          {office.company}
                        </p>
                      )}
                      <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
                        {office.address.map((line) => (
                          <span key={line} className="block">
                            {line}
                          </span>
                        ))}
                      </p>
                    </address>
                  ))}
                </div>
              </div>
            </div>

            {/* Working hours (admin: Page content → Contact) */}
            {hours && (
              <div className="flex items-start gap-4 lg:gap-6">
                <div
                  className="
                    w-10 h-10 lg:w-12 lg:h-12 rounded-xl flex items-center justify-center shrink-0
                    bg-purple-500/15 text-purple-600
                    dark:bg-purple-600/20 dark:text-purple-400
                  "
                >
                  <Clock size={20} className="lg:w-[22px] lg:h-[22px]" />
                </div>
                <div>
                  <h4 className="text-gray-900 dark:text-white font-semibold text-base lg:text-lg">
                    Working Hours
                  </h4>
                  <p className="text-gray-600 dark:text-gray-400 text-sm lg:text-base">{hours}</p>
                </div>
              </div>
            )}

            {/* Map (admin: Page content → Contact → Google Maps embed URL) */}
            {mapUrl && (
              <div className="overflow-hidden rounded-2xl border border-white/60 dark:border-white/10 shadow-sm">
                <iframe
                  src={mapUrl}
                  title="Office location map"
                  className="w-full h-64 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            )}
          </motion.div>

          {/* RIGHT FORM */}
          <div className="flex justify-center lg:justify-end">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="
                relative p-6 sm:p-8 md:p-10 rounded-2xl lg:rounded-3xl overflow-hidden
                border border-white/20 dark:border-white/10
                bg-white/80 dark:bg-white/[0.05]
                backdrop-blur-2xl shadow-2xl
                w-full max-w-md
              "
            >
              {/* Bottom Purple Glow */}
              <div
                className="
                  absolute bottom-[-250px] left-[120px] w-[420px] h-[420px]
                  bg-gradient-to-tr from-fuchsia-400/200 to-purple-400/40
                  blur-[140px] rounded-full pointer-events-none
                  dark:from-fuchsia-500/60 dark:to-purple-500/40
                "
              />

              <form onSubmit={handleSubmit} className="space-y-6 relative z-10">

                {/* Name */}
                <div>
                  <label className="text-gray-700 dark:text-gray-300 text-sm mb-1 block">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Write your name"
                    required
                    className="
                      w-full px-4 py-3 rounded-xl
                      bg-purple-50/60 border border-purple-200 text-gray-900
                      placeholder-gray-400
                      focus:outline-none focus:ring-2 focus:ring-purple-500/40

                      dark:bg-[#1A1F2E]/60 dark:border-white/10 dark:text-white
                      dark:placeholder-gray-400
                    "
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="text-gray-700 dark:text-gray-300 text-sm mb-1 block">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="xyz@mail.com"
                    required
                    className="
                      w-full px-4 py-3 rounded-xl
                      bg-purple-50/60 border border-purple-200 text-gray-900
                      placeholder-gray-400
                      focus:outline-none focus:ring-2 focus:ring-purple-500/40

                      dark:bg-[#1A1F2E]/60 dark:border-white/10 dark:text-white
                      dark:placeholder-gray-400
                    "
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="text-gray-700 dark:text-gray-300 text-sm mb-1 block">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    inputMode="tel"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    title="Enter a 10-digit phone number"
                    autoComplete="tel"
                    required
                    className="
                      w-full px-4 py-3 rounded-xl
                      bg-purple-50/60 border border-purple-200 text-gray-900
                      placeholder-gray-400
                      focus:outline-none focus:ring-2 focus:ring-purple-500/40

                      dark:bg-[#1A1F2E]/60 dark:border-white/10 dark:text-white
                      dark:placeholder-gray-400
                    "
                  />
                </div>

                {/* Message */}
                <div>
                  <label className="text-gray-700 dark:text-gray-300 text-sm mb-1 block">
                    Message
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows={5}
                    placeholder="Write your message"
                    required
                    className="
                      w-full px-4 py-3 rounded-xl resize-none
                      bg-purple-50/60 border border-purple-200 text-gray-900
                      placeholder-gray-400
                      focus:outline-none focus:ring-2 focus:ring-purple-500/40

                      dark:bg-[#1A1F2E]/60 dark:border-white/10 dark:text-white
                      dark:placeholder-gray-400
                    "
                  ></textarea>
                </div>

                {/* Optional consent: without it, no contact details go to Meta */}
                <label className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400">
                  <input
                    type="checkbox"
                    name="shareWithMeta"
                    checked={shareWithMeta}
                    onChange={(e) => setShareWithMeta(e.target.checked)}
                    className="mt-0.5 accent-purple-600"
                  />
                  <span>
                    Optional: share my name, email and phone in hashed form with Meta to measure ads. See our{" "}
                    <Link href="/privacy-policy" className="underline">privacy policy</Link>.
                  </span>
                </label>

                {/* Status Message */}
                {submitStatus && (
                  <div
                    className={`p-3 rounded-lg text-sm ${submitStatus.type === "success"
                      ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300"
                      : "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300"
                      }`}
                  >
                    {submitStatus.message}
                  </div>
                )}

                {/* Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="
                    w-full py-4 rounded-xl text-white font-semibold cursor-pointer
                    bg-gradient-to-r from-purple-600 to-fuchsia-500
                    hover:from-purple-700 hover:to-fuchsia-600
                    transition shadow-[0_0_25px_rgba(180,50,255,0.4)]
                    disabled:opacity-50 disabled:cursor-not-allowed
                  "
                >
                  {isSubmitting ? "Sending..." : "Send Message"}
                </button>

              </form>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}

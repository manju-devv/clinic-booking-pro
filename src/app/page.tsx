"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Star,
  ShieldCheck,
  Clock,
  MapPin,
  Phone,
  MessageCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { BookingWidget } from "@/components/BookingWidget";

interface ShowcaseCarouselProps {
  children: React.ReactNode;
  itemCount: number;
  intervalMs?: number;
  ariaLabel: string;
  autoPlay?: boolean;
}

function ShowcaseCarousel({
  children,
  itemCount,
  intervalMs = 3000,
  ariaLabel,
  autoPlay = false,
}: ShowcaseCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const scrollByStep = useCallback((direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;

    const firstCard = el.firstElementChild as HTMLElement | null;
    const step = firstCard ? firstCard.offsetWidth + 20 : 340;

    if (direction === "next") {
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
      if (atEnd) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: step, behavior: "smooth" });
      }
    } else {
      if (el.scrollLeft <= 8) {
        el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
      } else {
        el.scrollBy({ left: -step, behavior: "smooth" });
      }
    }
  }, []);

  useEffect(() => {
    if (!autoPlay || isPaused || itemCount <= 1) return;

    const timer = window.setInterval(() => {
      scrollByStep("next");
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [autoPlay, isPaused, itemCount, intervalMs, scrollByStep]);

  return (
    <div
      className="relative"
      role="region"
      aria-label={ariaLabel}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        ref={trackRef}
        data-carousel-track=""
        className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory py-3 px-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        {children}
      </div>

      {itemCount > 1 && (
        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => scrollByStep("prev")}
            aria-label={`Previous ${ariaLabel}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-xs hover:border-teal-500 hover:bg-teal-50 hover:text-teal-700 transition"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByStep("next")}
            aria-label={`Next ${ariaLabel}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-xs hover:border-teal-500 hover:bg-teal-50 hover:text-teal-700 transition"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function HomePage() {
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    siteConfig.services[0].id
  );
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const categories = ["All", "Dental Care", "Skin & Aesthetics"];
  const [currentYear, setCurrentYear] = useState<number>(2026);


  const filteredServices =
    activeCategory === "All"
      ? siteConfig.services
      : siteConfig.services.filter((s) => s.category === activeCategory);

  const handleSmoothScrollTo = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) => {
    e.preventDefault();
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleSelectTreatment = (id: string) => {
    setSelectedServiceId(id);
    document.getElementById("book")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };
  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div>
            <span className="text-lg font-extrabold tracking-tight text-teal-700">
              {siteConfig.clinicName}
            </span>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              {siteConfig.area}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={`tel:${siteConfig.phoneDisplay}`}
              className="hidden md:inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-teal-700"
            >
              <Phone className="h-4 w-4" />
              {siteConfig.phoneDisplay}
            </a>
            <a
              href="#book"
              onClick={(e) => handleSmoothScrollTo(e, "book")}
              className="rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 transition"
            >
              Book Now
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-teal-50/70 to-slate-50 py-12 sm:py-20 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-teal-800 shadow-xs">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {siteConfig.googleRating} Rating ({siteConfig.reviewCount} Google
              Reviews)
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              {siteConfig.tagline}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Book your visit online in 30 seconds and get instant confirmation
              on WhatsApp. Zero waiting room delays with senior specialists.
            </p>

            <div className="flex flex-wrap gap-4 pt-1 text-sm text-slate-700">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <ShieldCheck className="h-4 w-4 text-teal-600" /> Sterile &
                Pain-Free Care
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="h-4 w-4 text-teal-600" />{" "}
                {siteConfig.workingHours}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href="#services"
                onClick={(e) => handleSmoothScrollTo(e, "services")}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 transition"
              >
                Explore Treatments <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href={`https://wa.me/${siteConfig.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white hover:bg-emerald-700 transition"
              >
                <MessageCircle className="h-4 w-4" /> Direct WhatsApp Chat
              </a>
            </div>
          </div>

          {/* Interactive Booking Widget */}
          <div id="book" className="lg:col-span-6 scroll-mt-24">
            <BookingWidget
              selectedServiceId={selectedServiceId}
              onSelectService={setSelectedServiceId}
            />
          </div>
        </div>
      </section>

      {/* Interactive Service Catalog */}
      <section
        id="services"
        className="scroll-mt-24 py-14 px-4 sm:px-6 max-w-6xl mx-auto"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Popular Treatments & Transparent Pricing
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Tap any treatment to pre-fill your appointment slot above.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition ${activeCategory === cat
                  ? "bg-teal-600 text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-teal-400 transition"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700">
                    {service.category}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {service.durationMins} mins
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-slate-900">
                  {service.name}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  {service.description}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 block">
                    Consultation / Session
                  </span>
                  <span className="text-lg font-extrabold text-slate-900">
                    ₹{service.priceInr}
                  </span>
                </div>
                <button
                  onClick={() => handleSelectTreatment(service.id)}
                  className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-teal-700 transition"
                >
                  Select & Book
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Achievements / Trust Strip (Soft Mint & Teal Theme) */}
      <section className="border-y border-teal-100 bg-teal-50/70 py-10 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl grid grid-cols-2 lg:grid-cols-4 gap-5 text-center">
          {siteConfig.achievements.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-teal-200/70 bg-white px-4 py-5 shadow-2xs space-y-1"
            >
              <div className="text-2xl sm:text-3xl font-extrabold text-teal-700">
                {item.value}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-600">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Doctors / Specialists (3s Auto-Scroll + Left/Right Arrows) */}
      <section
        id="doctors"
        className=" py-14 px-4 sm:px-6 max-w-7xl mx-auto"
      >
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Meet Our Senior Specialists
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Experienced clinicians dedicated to gentle, evidence-based care.
          </p>
        </div>

        <ShowcaseCarousel
          itemCount={siteConfig.doctors.length}
          autoPlay={false}
          ariaLabel="Senior Specialists"
        >
          {siteConfig.doctors.map((doc) => (
            <div
              key={doc.id}
              className="snap-start shrink-0 w-full sm:w-[calc(50%-0.625rem)] flex flex-row md:flex-row items-center gap-5 rounded-2xl border border-slate-200 bg-white p-3 md:p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-teal-300"
            >
              <img
                src={doc.photoUrl}
                alt={doc.name}
                className="h-28 w-28 rounded-xl object-cover shrink-0 bg-slate-100"
              />
              <div className="space-y-1.5">
                <span className="inline-block rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
                  {doc.experience}
                </span>
                <h3 className="text-lg font-bold text-slate-900">{doc.name}</h3>
                <p className="text-sm font-medium text-teal-700">{doc.role}</p>
                <p className="text-xs text-slate-500">{doc.qualification}</p>
              </div>
            </div>
          ))}
        </ShowcaseCarousel>
      </section>

      {/* Clinic Photo Gallery (3s Auto-Scroll + Left/Right Arrows) */}
      <section className="py-14 px-4 sm:px-6 bg-white border-y border-slate-200">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Inside {siteConfig.clinicName}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Hygienic treatment suites and a welcoming space in {siteConfig.city}.
            </p>
          </div>

          <ShowcaseCarousel
            itemCount={siteConfig.gallery.length}
            intervalMs={3000}
            autoPlay={true}
            ariaLabel="Clinic Photo Gallery"
          >
            {siteConfig.gallery.map((shot) => (
              <div
                key={shot.id}
                className="snap-start shrink-0 w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.84rem)] overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-teal-300"
              >
                <img
                  src={shot.imageUrl}
                  alt={shot.title}
                  className="h-48 w-full object-cover"
                />
                <div className="p-4">
                  <h3 className="text-sm font-bold text-slate-900">
                    {shot.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">{shot.caption}</p>
                </div>
              </div>
            ))}
          </ShowcaseCarousel>
        </div>
      </section>

      {/* Patient Testimonials (3s Auto-Scroll + Left/Right Arrows) */}
      <section className="py-14 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            What Patients Say
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Trusted by families across {siteConfig.city}.
          </p>
        </div>

        <ShowcaseCarousel
          itemCount={siteConfig.testimonials.length}
          autoPlay={false}
          ariaLabel="Patient Testimonials"
        >
          {siteConfig.testimonials.map((t) => (
            <div
              key={t.id}
              className="snap-start shrink-0 w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.84rem)] flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-teal-300"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  “{t.quote}”
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100">
                <div className="text-sm font-bold text-slate-900">
                  {t.patientName}
                </div>
                <div className="text-xs text-slate-500">
                  {t.locality} · {t.treatment}
                </div>
              </div>
            </div>
          ))}
        </ShowcaseCarousel>
      </section>

      {/* Complete Multi-Column Footer + Map */}
      <footer className="border-t border-slate-200 bg-slate-900 text-slate-300 pt-14 pb-8 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xl font-extrabold text-white">
              {siteConfig.clinicName}
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              {siteConfig.tagline}
            </p>
            <p className="flex items-start gap-2 text-sm text-slate-300">
              <MapPin className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" />
              {siteConfig.area}
            </p>
            <p className="flex items-center gap-2 text-sm text-slate-300">
              <Clock className="h-4 w-4 text-teal-400 shrink-0" />
              {siteConfig.workingHours}
            </p>
            <p className="flex items-center gap-2 text-sm text-slate-300">
              <Phone className="h-4 w-4 text-teal-400 shrink-0" />
              {siteConfig.phoneDisplay}
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <h4 className="font-bold text-white uppercase text-xs tracking-wider">
              Quick Links
            </h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="#book"
                  onClick={(e) => handleSmoothScrollTo(e, "book")}
                  className="hover:text-teal-300 transition"
                >
                  Book Appointment
                </a>
              </li>
              <li>
                <a
                  href="#services"
                  onClick={(e) => handleSmoothScrollTo(e, "services")}
                  className="hover:text-teal-300 transition"
                >
                  Treatments & Pricing
                </a>
              </li>
              <li>
                <a
                  href="#doctors"
                  onClick={(e) => handleSmoothScrollTo(e, "doctors")}
                  className="hover:text-teal-300 transition"
                >
                  Our Doctors
                </a>
              </li>
              <li>
                <a href="/admin" className="hover:text-teal-300 transition">
                  Staff Admin Portal
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-5 overflow-hidden rounded-2xl border border-slate-700 h-52">
            <iframe
              src={siteConfig.mapEmbedUrl}
              className="w-full h-full border-0"
              loading="lazy"
              title="Clinic Location Map"
            />
          </div>
        </div>

        <div className="mx-auto max-w-6xl pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            © {currentYear} {siteConfig.clinicName}. All rights reserved.
            reserved.
          </span>
          <span>Instant WhatsApp Booking & Slot Management</span>
        </div>
      </footer>
    </div>
  );
}
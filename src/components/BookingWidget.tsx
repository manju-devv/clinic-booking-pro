"use client";

import { useState, useEffect, useRef } from "react";
import {
    Calendar,
    Clock,
    CheckCircle2,
    MessageCircle,
    AlertCircle,
    ChevronDown,
    Check,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { getBookedSlots, createBookingAction } from "@/app/actions/booking";

interface BookingWidgetProps {
    selectedServiceId: string;
    onSelectService: (id: string) => void;
}

export function BookingWidget({
    selectedServiceId,
    onSelectService,
}: BookingWidgetProps) {
    const [todayStr, setTodayStr] = useState<string>("");
    const [bookingDate, setBookingDate] = useState<string>("");
    const [bookedSlots, setBookedSlots] = useState<string[]>([]);
    const [loadingSlots, setLoadingSlots] = useState<boolean>(false);
    const [timeSlot, setTimeSlot] = useState<string>("");
    const [patientName, setPatientName] = useState<string>("");
    const [patientPhone, setPatientPhone] = useState<string>("");
    const [notes, setNotes] = useState<string>("");

    // Custom dropdown state
    const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const [submitting, setSubmitting] = useState<boolean>(false);
    const [errorMsg, setErrorMsg] = useState<string>("");
    const [confirmedData, setConfirmedData] = useState<{
        bookingCode: string;
        whatsappUrl: string;
    } | null>(null);

    const selectedService =
        siteConfig.services.find((s) => s.id === selectedServiceId) ??
        siteConfig.services[0];

    // Set today's date safely on the client
    useEffect(() => {
        const today = new Date().toISOString().split("T")[0];
        setTodayStr(today);
        setBookingDate(today);
    }, []);

    // Close custom dropdown on outside click or Escape key
    useEffect(() => {
        if (!dropdownOpen) return;

        const handleClickOutside = (e: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(e.target as Node)
            ) {
                setDropdownOpen(false);
            }
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setDropdownOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [dropdownOpen]);

    // Fetch booked slots whenever date changes
    useEffect(() => {
        if (!bookingDate) return;
        let active = true;
        setLoadingSlots(true);
        setTimeSlot("");

        getBookedSlots(bookingDate).then((slots) => {
            if (active) {
                setBookedSlots(slots);
                setLoadingSlots(false);
            }
        });

        return () => {
            active = false;
        };
    }, [bookingDate]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg("");
        setSubmitting(true);

        const res = await createBookingAction({
            serviceId: selectedServiceId,
            bookingDate,
            timeSlot,
            patientName,
            patientPhone,
            notes,
        });

        setSubmitting(false);

        if (!res.success) {
            setErrorMsg(res.error);
            return;
        }

        setConfirmedData({
            bookingCode: res.bookingCode,
            whatsappUrl: res.whatsappUrl,
        });

        if (bookingDate) {
            getBookedSlots(bookingDate).then(setBookedSlots);
        }
    };

    if (confirmedData) {
        return (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 sm:p-8 text-center shadow-sm">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600 mb-3" />
                <h3 className="text-xl font-bold text-slate-900">
                    Slot Reserved! ({confirmedData.bookingCode})
                </h3>
                <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                    Your appointment is saved. Tap below to send your pre-filled booking card to{" "}
                    <span className="font-semibold text-slate-800">{siteConfig.clinicName}</span>{" "}
                    on WhatsApp for instant confirmation.
                </p>

                <a
                    href={confirmedData.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-base font-semibold text-white shadow-md hover:bg-emerald-700 transition"
                >
                    <MessageCircle className="h-5 w-5" />
                    Send Confirmation on WhatsApp
                </a>

                <button
                    type="button"
                    onClick={() => {
                        setConfirmedData(null);
                        setTimeSlot("");
                        setPatientName("");
                        setPatientPhone("");
                        setNotes("");
                        setErrorMsg("");
                    }}
                    className="mt-4 block mx-auto text-xs font-medium text-slate-500 hover:text-slate-800 underline"
                >
                    Book another appointment
                </button>
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-lg space-y-6"
        >
            <div>
                <h3 className="text-xl font-bold text-slate-900">Book Your Appointment</h3>
                <p className="text-sm text-slate-500 mt-1">
                    Select a treatment & time slot. No advance payment required.
                </p>
            </div>

            {/* 1. Custom Scrollable Treatment Dropdown */}
            <div ref={dropdownRef} className="relative">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                    1. Select Treatment
                </label>

                <button
                    type="button"
                    onClick={() => setDropdownOpen((prev) => !prev)}
                    aria-expanded={dropdownOpen}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 text-left text-sm text-slate-900 hover:border-teal-500 focus:border-teal-600 focus:outline-none transition"
                >
                    <span className="truncate">
                        <span className="font-medium">{selectedService.name}</span>
                        <span className="text-slate-500">
                            {" "}
                            — ₹{selectedService.priceInr} ({selectedService.durationMins} mins)
                        </span>
                    </span>
                    <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${dropdownOpen ? "rotate-180 text-teal-600" : ""
                            }`}
                    />
                </button>

                {dropdownOpen && (
                    <div
                        role="listbox"
                        className="absolute left-0 right-0 z-30 mt-1.5 max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl divide-y divide-slate-100"
                    >
                        {siteConfig.services.map((service) => {
                            const isSelected = service.id === selectedService.id;

                            return (
                                <button
                                    key={service.id}
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => {
                                        onSelectService(service.id);
                                        setDropdownOpen(false);
                                    }}
                                    className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition ${isSelected
                                            ? "bg-teal-50/90 text-teal-900 font-semibold"
                                            : "text-slate-700 hover:bg-slate-50"
                                        }`}
                                >
                                    <div className="min-w-0">
                                        <div className="truncate">{service.name}</div>
                                        <div className="text-xs text-slate-500">
                                            {service.category} · {service.durationMins} mins
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className="font-bold text-slate-900">
                                            ₹{service.priceInr}
                                        </span>
                                        {isSelected && (
                                            <Check className="h-4 w-4 text-teal-600 shrink-0" />
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* 2. Date Picker */}
            <div>
                <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 mb-2">
                    <Calendar className="h-4 w-4 text-teal-600" />
                    2. Choose Date
                </label>
                <input
                    type="date"
                    min={todayStr}
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                />
            </div>

            {/* 3. Time Slot Grid */}
            <div>
                <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 mb-2">
                    <Clock className="h-4 w-4 text-teal-600" />
                    3. Select Available Time Slot
                </label>
                {loadingSlots ? (
                    <p className="text-xs text-slate-500 py-2">Checking live availability...</p>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {siteConfig.timeSlots.map((slot) => {
                            const isTaken = bookedSlots.includes(slot);
                            const isSelected = timeSlot === slot;

                            return (
                                <button
                                    key={slot}
                                    type="button"
                                    disabled={isTaken}
                                    onClick={() => setTimeSlot(slot)}
                                    className={`rounded-xl border py-2.5 px-3 text-xs sm:text-sm font-medium transition ${isTaken
                                            ? "border-slate-100 bg-slate-100 text-slate-400 line-through cursor-not-allowed"
                                            : isSelected
                                                ? "border-teal-600 bg-teal-600 text-white shadow-sm"
                                                : "border-slate-200 bg-white text-slate-700 hover:border-teal-500"
                                        }`}
                                >
                                    {slot}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* 4. Patient Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Full Name *
                    </label>
                    <input
                        type="text"
                        placeholder="e.g., Priya Sharma"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        required
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                    />
                </div>
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                        10-Digit Mobile (WhatsApp) *
                    </label>
                    <input
                        type="tel"
                        maxLength={10}
                        placeholder="e.g., 9876543210"
                        value={patientPhone}
                        onChange={(e) => setPatientPhone(e.target.value.replace(/\D/g, ""))}
                        required
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Optional Symptoms / Notes
                </label>
                <input
                    type="text"
                    placeholder="Any specific concern or preferred doctor..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                />
            </div>

            {errorMsg && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-xs sm:text-sm text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                </div>
            )}

            <button
                type="submit"
                disabled={submitting || !timeSlot}
                className="w-full rounded-xl bg-teal-600 py-3.5 px-6 text-base font-semibold text-white shadow-md hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
                {submitting ? "Reserving Slot..." : "Confirm Slot & Open WhatsApp →"}
            </button>
        </form>
    );
}
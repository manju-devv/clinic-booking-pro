"use client";

import { useState, useEffect } from "react";
import {
    LogOut,
    CheckCircle2,
    Clock,
    XCircle,
    MessageCircle,
    RefreshCw,
    Search,
    Lock,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { siteConfig } from "@/config/siteConfig";

interface BookingRow {
    id: string;
    booking_code: string;
    service_name: string;
    price_inr: number;
    patient_name: string;
    patient_phone: string;
    booking_date: string;
    time_slot: string;
    notes: string | null;
    status: "Pending" | "Confirmed" | "Completed" | "Cancelled";
    created_at: string;
}

const PAGE_SIZE = 8;

export default function AdminDashboardPage() {
    const [sessionEmail, setSessionEmail] = useState<string | null>(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [authError, setAuthError] = useState("");

    const [bookings, setBookings] = useState<BookingRow[]>([]);
    const [loadingData, setLoadingData] = useState(false);
    const [statusFilter, setStatusFilter] = useState<string>("All");
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [currentPage, setCurrentPage] = useState<number>(1);

    // Check active Supabase session on load
    useEffect(() => {
        supabase.auth.getSession().then(({ data }) => {
            setSessionEmail(data.session?.user?.email ?? null);
            setAuthLoading(false);
        });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSessionEmail(session?.user?.email ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);

    // Fetch all bookings when authenticated
    const fetchBookings = async () => {
        setLoadingData(true);
        const { data, error } = await supabase
            .from("bookings")
            .select("*")
            .order("booking_date", { ascending: false })
            .order("created_at", { ascending: false });

        if (!error && data) {
            setBookings(data as BookingRow[]);
        }
        setLoadingData(false);
    };

    useEffect(() => {
        if (sessionEmail) {
            fetchBookings();
        }
    }, [sessionEmail]);

    // Reset to page 1 whenever filter or search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [statusFilter, searchQuery]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setAuthError("");
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        if (error) {
            setAuthError(error.message);
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        setBookings([]);
        setCurrentPage(1);
    };

    const updateBookingStatus = async (
        id: string,
        newStatus: BookingRow["status"]
    ) => {
        const { error } = await supabase
            .from("bookings")
            .update({ status: newStatus })
            .eq("id", id);

        if (!error) {
            setBookings((prev) =>
                prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
            );
        }
    };

    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 text-sm">
                Checking clinic session...
            </div>
        );
    }

    // Login Screen
    if (!sessionEmail) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
                <form
                    onSubmit={handleLogin}
                    className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg space-y-5"
                >
                    <div className="flex items-center gap-2.5 text-teal-700">
                        <Lock className="h-5 w-5" />
                        <span className="text-sm font-bold uppercase tracking-wider">
                            Clinic Staff Portal
                        </span>
                    </div>
                    <h1 className="text-2xl font-extrabold text-slate-900">
                        {siteConfig.clinicName}
                    </h1>
                    <p className="text-sm text-slate-500">
                        Sign in to view and manage patient appointments.
                    </p>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Admin Email
                        </label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@auraclinic.in"
                            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Password
                        </label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                        />
                    </div>

                    {authError && (
                        <p className="rounded-lg bg-red-50 p-3 text-xs text-red-700 border border-red-200">
                            {authError}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="w-full rounded-xl bg-teal-600 py-3 text-sm font-semibold text-white hover:bg-teal-700 transition"
                    >
                        Sign In to Dashboard
                    </button>
                </form>
            </div>
        );
    }

    // Filtered bookings, pagination & KPIs
    const filtered = bookings.filter((b) => {
        const matchesStatus = statusFilter === "All" || b.status === statusFilter;
        const q = searchQuery.toLowerCase();
        const matchesQuery =
            !q ||
            b.patient_name.toLowerCase().includes(q) ||
            b.patient_phone.includes(q) ||
            b.booking_code.toLowerCase().includes(q);
        return matchesStatus && matchesQuery;
    });

    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * PAGE_SIZE;
    const paginatedBookings = filtered.slice(startIndex, startIndex + PAGE_SIZE);

    const pageNumbers = Array.from({ length: totalPages }, (_, idx) => idx + 1);

    const pendingCount = bookings.filter((b) => b.status === "Pending").length;
    const confirmedCount = bookings.filter((b) => b.status === "Confirmed").length;
    const estRevenue = bookings
        .filter((b) => b.status !== "Cancelled")
        .reduce((sum, b) => sum + b.price_inr, 0);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            {/* Top Bar */}
            <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/40 backdrop-blur-lg px-4 sm:px-8 py-4">
                <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                            {siteConfig.clinicName} — Appointments
                        </h1>
                        <p className="text-xs text-slate-500">Logged in as {sessionEmail}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={fetchBookings}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                            <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`} />
                            Refresh
                        </button>
                        <button
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                        >
                            <LogOut className="h-3.5 w-3.5" />
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 sm:px-8 py-8 space-y-6">
                {/* KPI Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                        <span className="text-xs font-medium text-slate-500">Total Bookings</span>
                        <p className="mt-1 text-2xl font-extrabold text-slate-900">{bookings.length}</p>
                    </div>
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5">
                        <span className="text-xs font-medium text-amber-800">Pending Action</span>
                        <p className="mt-1 text-2xl font-extrabold text-amber-900">{pendingCount}</p>
                    </div>
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
                        <span className="text-xs font-medium text-emerald-800">Confirmed Slots</span>
                        <p className="mt-1 text-2xl font-extrabold text-emerald-900">{confirmedCount}</p>
                    </div>
                    <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-5">
                        <span className="text-xs font-medium text-teal-800">Est. Pipeline</span>
                        <p className="mt-1 text-2xl font-extrabold text-teal-900">
                            ₹{estRevenue.toLocaleString("en-IN")}
                        </p>
                    </div>
                </div>

                {/* Search & Filter Controls */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                        {["All", "Pending", "Confirmed", "Completed", "Cancelled"].map((st) => (
                            <button
                                key={st}
                                onClick={() => setStatusFilter(st)}
                                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${statusFilter === st
                                    ? "bg-teal-600 text-white"
                                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                                    }`}
                            >
                                {st}
                            </button>
                        ))}
                    </div>

                    <div className="relative w-full sm:w-72">
                        <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search patient, phone, ID..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-4 py-2 text-xs sm:text-sm focus:border-teal-600 focus:outline-none"
                        />
                    </div>
                </div>

                {/* Bookings Table + Pagination */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500 text-center">
                                    <th className="py-3.5 px-4">Date & Slot</th>
                                    <th className="py-3.5 px-4">Patient</th>
                                    <th className="py-3.5 px-4">Treatment</th>
                                    <th className="py-3.5 px-4">Status</th>
                                    <th className="py-3.5 px-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm">
                                {paginatedBookings.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-10 text-center text-slate-500 text-sm">
                                            No appointments match your filter.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedBookings.map((b) => {
                                        const cleanPhone = b.patient_phone.replace(/\D/g, "");
                                        const replyText = encodeURIComponent(
                                            `Hi ${b.patient_name}, your appointment at ${siteConfig.clinicName} for ${b.service_name} on ${b.booking_date} at ${b.time_slot} (${b.booking_code}) is CONFIRMED!`
                                        );

                                        return (
                                            <tr key={b.id} className="hover:bg-slate-50/70 text-center">
                                                <td className="py-3.5 px-4 whitespace-nowrap">
                                                    <div className="text-xs md:text-[0.8rem] font-semibold text-slate-900">{b.booking_date}</div>
                                                    <div className="text-xs text-teal-700 font-medium">{b.time_slot}</div>
                                                    <div className="text-[11px] text-slate-400">{b.booking_code}</div>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <div className="font-semibold text-slate-900">{b.patient_name}</div>
                                                    <div className="text-xs text-slate-600">{b.patient_phone}</div>
                                                    {b.notes && (
                                                        <div className="text-xs text-slate-500 italic mt-0.5">
                                                            “{b.notes}”
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <div className="font-medium text-slate-800 text-xs md:text-[0.8rem]">{b.service_name}</div>
                                                    <div className="text-xs md:text-sm font-semibold text-slate-500">
                                                        ₹{b.price_inr}
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4 whitespace-nowrap">
                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${b.status === "Confirmed"
                                                            ? "bg-emerald-100 text-emerald-800"
                                                            : b.status === "Pending"
                                                                ? "bg-amber-100 text-amber-800"
                                                                : b.status === "Completed"
                                                                    ? "bg-blue-100 text-blue-800"
                                                                    : "bg-slate-100 text-slate-500"
                                                            }`}
                                                    >
                                                        {b.status === "Pending" && <Clock className="h-3 w-3" />}
                                                        {b.status === "Confirmed" && <CheckCircle2 className="h-3 w-3" />}
                                                        {b.status === "Cancelled" && <XCircle className="h-3 w-3" />}
                                                        {b.status}
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <div className="flex flex-col md:flex-row items-center justify-center gap-2">
                                                        {b.status === "Pending" && (
                                                            <button
                                                                onClick={() => updateBookingStatus(b.id, "Confirmed")}
                                                                className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                                                            >
                                                                Confirm
                                                            </button>
                                                        )}
                                                        {b.status === "Confirmed" && (
                                                            <button
                                                                onClick={() => updateBookingStatus(b.id, "Completed")}
                                                                className="rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                                                            >
                                                                Done
                                                            </button>
                                                        )}
                                                        {b.status !== "Cancelled" && (
                                                            <button
                                                                onClick={() => updateBookingStatus(b.id, "Cancelled")}
                                                                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                                                            >
                                                                Cancel
                                                            </button>
                                                        )}
                                                        <a
                                                            href={`https://wa.me/${cleanPhone}?text=${replyText}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            title="Send WhatsApp Confirmation to Patient"
                                                            className="inline-flex items-center gap-1 rounded-lg bg-teal-50 border border-teal-200 px-2.5 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100"
                                                        >
                                                            <MessageCircle className="h-3.5 w-3.5" />
                                                        </a>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Footer */}
                    {totalItems > 0 && (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-slate-600">
                            <div>
                                Showing{" "}
                                <span className="font-semibold text-slate-900">{startIndex + 1}</span>–
                                <span className="font-semibold text-slate-900">
                                    {Math.min(startIndex + PAGE_SIZE, totalItems)}
                                </span>{" "}
                                of <span className="font-semibold text-slate-900">{totalItems}</span>{" "}
                                appointments
                            </div>

                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    disabled={safePage <= 1}
                                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none"
                                >
                                    <ChevronLeft className="h-3.5 w-3.5" />
                                    Prev
                                </button>

                                {pageNumbers.map((page) => (
                                    <button
                                        key={page}
                                        type="button"
                                        onClick={() => setCurrentPage(page)}
                                        className={`min-w-[32px] rounded-lg px-2.5 py-1.5 font-semibold transition ${safePage === page
                                            ? "bg-teal-600 text-white"
                                            : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                                            }`}
                                    >
                                        {page}
                                    </button>
                                ))}

                                <button
                                    type="button"
                                    disabled={safePage >= totalPages}
                                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none"
                                >
                                    Next
                                    <ChevronRight className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
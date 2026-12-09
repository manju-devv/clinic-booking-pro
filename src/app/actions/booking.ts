"use server";

import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { siteConfig } from "@/config/siteConfig";
import { buildWhatsAppBookingUrl } from "@/lib/whatsapp";

const bookingSchema = z.object({
    serviceId: z.string().min(1, "Please select a treatment"),
    bookingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
    timeSlot: z.string().min(1, "Please select a time slot"),
    patientName: z
        .string()
        .trim()
        .min(2, "Name must be at least 2 characters")
        .max(80, "Name is too long"),
    patientPhone: z
        .string()
        .trim()
        .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
    notes: z.string().trim().max(300).optional(),
});

export type BookingInput = z.infer<typeof bookingSchema>;

export async function getBookedSlots(date: string): Promise<string[]> {
    if (!date) return [];
    const { data, error } = await supabase
        .from("bookings")
        .select("time_slot")
        .eq("booking_date", date)
        .in("status", ["Pending", "Confirmed"]);
    if (error) {
        console.error("Error fetching booked slots:", error.message);
        return [];
    }
    return data.map((row) => row.time_slot);
}

export async function createBookingAction(rawInput: BookingInput) {
    // 1. Validate inputs with Zod
    const parsed = bookingSchema.safeParse(rawInput);
    if (!parsed.success) {
        return {
            success: false as const,
            error: parsed.error.issues[0]?.message || "Please check your inputs.",
        };
    }

    const { serviceId, bookingDate, timeSlot, patientName, patientPhone, notes } =
        parsed.data;

    // 2. Look up treatment details from siteConfig
    const service = siteConfig.services.find((s) => s.id === serviceId);
    if (!service) {
        return { success: false as const, error: "Selected service not found." };
    }

    // 3. Generate unique Booking Reference ID (e.g., BK-482910)
    const bookingCode = `BK-${Math.floor(100000 + Math.random() * 900000)}`;

    // 4. Insert into Supabase PostgreSQL
    const { error } = await supabase.from("bookings").insert({
        booking_code: bookingCode,
        service_id: service.id,
        service_name: service.name,
        price_inr: service.priceInr,
        patient_name: patientName,
        patient_phone: `+91${patientPhone}`,
        booking_date: bookingDate,
        time_slot: timeSlot,
        notes: notes || null,
        status: "Pending",
    });

    if (error) {
        // PostgreSQL unique index violation (code 23505) if slot was just taken
        if (error.code === "23505") {
            return {
                success: false as const,
                error: "Sorry! That time slot was just booked. Please pick another slot.",
            };
        }
        return {
            success: false as const,
            error: "Could not save booking right now. Please try again.",
        };
    }

    // 5. Generate pre-filled WhatsApp confirmation URL
    const whatsappUrl = buildWhatsAppBookingUrl({
        bookingCode,
        serviceName: service.name,
        priceInr: service.priceInr,
        date: bookingDate,
        timeSlot,
        patientName,
        patientPhone: `+91 ${patientPhone}`,
        notes,
    });

    return {
        success: true as const,
        bookingCode,
        whatsappUrl,
    };
}
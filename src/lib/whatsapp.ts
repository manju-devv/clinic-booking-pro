import { siteConfig } from "@/config/siteConfig";

interface WhatsAppBookingPayload {
    bookingCode: string;
    serviceName: string;
    priceInr: number;
    date: string;
    timeSlot: string;
    patientName: string;
    patientPhone: string;
    notes?: string;
}

export function buildWhatsAppBookingUrl(data: WhatsAppBookingPayload): string {
    const message = [
        `Hello *${siteConfig.clinicName}*, I'd like to confirm my appointment:`,
        ``,
        `*Booking ID:* ${data.bookingCode}`,
        `*Treatment:* ${data.serviceName} (₹${data.priceInr})`,
        `*Date & Time:* ${data.date} at ${data.timeSlot}`,
        `*Patient:* ${data.patientName} (${data.patientPhone})`,
        data.notes ? `*Notes:* ${data.notes}` : null,
        ``,
        `Please confirm my slot. Thank you!`,
    ]
        .filter(Boolean)
        .join("\n");

    return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(
        message
    )}`;
}
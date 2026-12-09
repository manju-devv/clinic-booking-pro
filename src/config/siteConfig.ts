export interface ServiceItem {
    id: string;
    name: string;
    category: "Dental Care" | "Skin & Aesthetics" | "Diagnostics";
    durationMins: number;
    priceInr: number;
    description: string;
}

export interface DoctorItem {
    id: string;
    name: string;
    role: string;
    qualification: string;
    experience: string;
    photoUrl: string;
}

export interface GalleryItem {
    id: string;
    title: string;
    caption: string;
    imageUrl: string;
}

export interface TestimonialItem {
    id: string;
    patientName: string;
    locality: string;
    treatment: string;
    rating: number;
    quote: string;
}

export const siteConfig = {
    clinicName: "Aura Dental & Skin Studio",
    tagline: "Modern Pain-Free Dental & Dermatology Care in Koramangala",
    city: "Bengaluru",
    area: "4th Block, Koramangala, Bengaluru",
    phoneDisplay: "+91 9985710128",
    // Must include country code without '+' or spaces for wa.me links
    whatsappNumber: "919666702088",
    googleRating: "4.9",
    reviewCount: "320+",
    workingHours: "Mon – Sat: 10:00 AM – 8:30 PM",
    mapEmbedUrl:
        "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3888.5831!2d77.6245!3d12.9352!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTLCsDU2JzA2LjciTiA3N8KwMzcnMjguMiJF!5e0!3m2!1sen!2sin!4v1700000000000",
    timeSlots: [
        "10:30 AM",
        "11:30 AM",
        "12:30 PM",
        "04:30 PM",
        "05:30 PM",
        "06:30 PM",
        "07:30 PM",
    ],
    services: [
        {
            id: "dental-cleaning",
            name: "Ultrasonic Teeth Cleaning & Polishing",
            category: "Dental Care",
            durationMins: 30,
            priceInr: 999,
            description: "Gentle plaque & stain removal with digital oral checkup.",
        },
        {
            id: "root-canal",
            name: "Single-Sitting Painless Root Canal",
            category: "Dental Care",
            durationMins: 45,
            priceInr: 3499,
            description:
                "Microscope-assisted precision treatment by senior endodontist.",
        },
        {
            id: "skin-glow",
            name: "HydraFacial & Medical Skin Glow",
            category: "Skin & Aesthetics",
            durationMins: 45,
            priceInr: 1799,
            description: "Deep pore cleansing, hydration & instant radiance boost.",
        },
        {
            id: "acne-consult",
            name: "Dermatologist Acne & Scar Consultation",
            category: "Skin & Aesthetics",
            durationMins: 20,
            priceInr: 599,
            description: "Personalized skin analysis and custom prescription plan.",
        },
    ] as ServiceItem[],
    achievements: [
        { label: "Years of Clinical Care", value: "12+ Yrs" },
        { label: "Happy Patients Treated", value: "18,000+" },
        { label: "Sterilization & Safety", value: "100% Class-B" },
        { label: "Google Rating", value: "4.9 ★" },
    ],
    doctors: [
        {
            id: "doc-1",
            name: "Dr. Ananya Rao",
            role: "Chief Endodontist & Cosmetic Dentist",
            qualification: "MDS (Conservative Dentistry & Endodontics)",
            experience: "11+ yrs exp",
            photoUrl:
                "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
        },
        {
            id: "doc-2",
            name: "Dr. Rohan Kulkarni",
            role: "Consultant Dermatologist & Trichologist",
            qualification: "MD (Dermatology, Venereology & Leprology)",
            experience: "9+ yrs exp",
            photoUrl:
                "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=600&q=80",
        },
        {
            id: "doc-2",
            name: "Dr. Rohan Kulkarni",
            role: "Consultant Dermatologist & Trichologist",
            qualification: "MD (Dermatology, Venereology & Leprology)",
            experience: "9+ yrs exp",
            photoUrl:
                "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=600&q=80",
        },
        {
            id: "doc-2",
            name: "Dr. Rohan Kulkarni",
            role: "Consultant Dermatologist & Trichologist",
            qualification: "MD (Dermatology, Venereology & Leprology)",
            experience: "9+ yrs exp",
            photoUrl:
                "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=600&q=80",
        },
        {
            id: "doc-2",
            name: "Dr. Rohan Kulkarni",
            role: "Consultant Dermatologist & Trichologist",
            qualification: "MD (Dermatology, Venereology & Leprology)",
            experience: "9+ yrs exp",
            photoUrl:
                "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=600&q=80",
        },
    ] as DoctorItem[],
    gallery: [
        {
            id: "gal-1",
            title: "Modern Consultation & Dental Suite",
            caption: "Ergonomic chairs and digital diagnostics",
            imageUrl:
                "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80",
        },
        {
            id: "gal-2",
            title: "Calm Reception & Patient Lounge",
            caption: "Zero-wait check-in and comfortable seating",
            imageUrl:
                "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80",
        },
        {
            id: "gal-3",
            title: "Aesthetics & Skin Care Room",
            caption: "Medical-grade skin & laser equipment",
            imageUrl:
                "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=800&q=80",
        },
        {
            id: "gal-3",
            title: "Aesthetics & Skin Care Room",
            caption: "Medical-grade skin & laser equipment",
            imageUrl:
                "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=800&q=80",
        },
        {
            id: "gal-3",
            title: "Aesthetics & Skin Care Room",
            caption: "Medical-grade skin & laser equipment",
            imageUrl:
                "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=800&q=80",
        },
        {
            id: "gal-3",
            title: "Aesthetics & Skin Care Room",
            caption: "Medical-grade skin & laser equipment",
            imageUrl:
                "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=800&q=80",
        },
    ] as GalleryItem[],
    testimonials: [
        {
            id: "rev-1",
            patientName: "Karthik Nair",
            locality: "Koramangala 4th Block",
            treatment: "Single-Sitting Root Canal",
            rating: 5,
            quote:
                "Booked online in under a minute and got instant WhatsApp confirmation. Completely painless procedure and on-time slot.",
        },
        {
            id: "rev-2",
            patientName: "Meera Krishnan",
            locality: "HSR Layout",
            treatment: "HydraFacial & Skin Glow",
            rating: 5,
            quote:
                "Super clean clinic, transparent pricing with no hidden surprises, and the doctor explained every step clearly.",
        },
        {
            id: "rev-3",
            patientName: "Siddharth Verma",
            locality: "Indiranagar",
            treatment: "Ultrasonic Teeth Cleaning",
            rating: 5,
            quote:
                "Very polite staff and modern equipment. The slot system meant I walked straight in without waiting.",
        },
        {
            id: "rev-3",
            patientName: "Siddharth Verma",
            locality: "Indiranagar",
            treatment: "Ultrasonic Teeth Cleaning",
            rating: 5,
            quote:
                "Very polite staff and modern equipment. The slot system meant I walked straight in without waiting.",
        },
        {
            id: "rev-3",
            patientName: "Siddharth Verma",
            locality: "Indiranagar",
            treatment: "Ultrasonic Teeth Cleaning",
            rating: 5,
            quote:
                "Very polite staff and modern equipment. The slot system meant I walked straight in without waiting.",
        },
        {
            id: "rev-3",
            patientName: "Siddharth Verma",
            locality: "Indiranagar",
            treatment: "Ultrasonic Teeth Cleaning",
            rating: 5,
            quote:
                "Very polite staff and modern equipment. The slot system meant I walked straight in without waiting.",
        },
    ] as TestimonialItem[],
};

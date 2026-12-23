import localFont from "next/font/local";
import type { Metadata } from "next";
import "./mapalus.css";

const mapalusDisplay = localFont({
  src: [{ path: "../fonts/google/fraunces/normal.woff2", weight: "300 400", style: "normal" }],
  variable: "--font-mapalus-display",
  display: "swap",
});

const mapalusBody = localFont({
  src: [
    { path: "./fonts/PlusJakartaSans-Regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/PlusJakartaSans-Medium.ttf", weight: "500", style: "normal" },
    { path: "./fonts/PlusJakartaSans-SemiBold.ttf", weight: "600", style: "normal" },
  ],
  variable: "--font-mapalus-body",
  display: "swap",
});

const title = "Mapalus: pesan antar untuk Sulawesi Utara";
const description =
  "Aplikasi pesan makanan, belanja, dan laundry yang mempertemukan warga, warung, dan kurir setempat. Sedang dikembangkan, mulai dari Tondano.";

export const metadata: Metadata = {
  title,
  description,
  icons: { icon: "/mapalus/mark.svg" },
  openGraph: { title, description, type: "website" },
};

export default function MapalusLayout({ children }: { children: React.ReactNode }) {
  return <div className={`mapalus ${mapalusDisplay.variable} ${mapalusBody.variable}`}>{children}</div>;
}

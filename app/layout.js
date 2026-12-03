import { Cormorant_Garamond, Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const cormorant = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"] });

export const metadata = {
  title: "Event Photo Finder: guests find their photos with a selfie",
  description: "Wedding and event photographers upload the gallery once. Guests scan a QR, take a selfie and get only the photos they are in.",
};

export const viewport = { themeColor: "#f6f1e9" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geist.variable} ${cormorant.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ColdDrinkTurn — Daily Cold Drink Tracker",
  description: "Track whose turn it is for the daily cold drink!",
  openGraph: {
    title: "ColdDrinkTurn",
    description: "The daily cold drink rotation tracker",
    type: "website",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F40014",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bubbles">
        {children}
      </body>
    </html>
  );
}
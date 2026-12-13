
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { EdgeStoreProvider } from "@/lib/edgestore";
const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "IntervNow Management Dashboard",
  description: "Next.js Management System",
  icons: {
    icon: [
      { url: "/favicon.ico?v=2" }, // Add version query parameter
      // ... other icons
    ],
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <EdgeStoreProvider>
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
    </EdgeStoreProvider>
    </ClerkProvider>
  );
}

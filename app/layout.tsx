import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ToastProvider } from "@/components/ui/toast-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lovora",
  description: "AI fantasy companions with a more curated, immersive chat experience.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  icons: {
    icon: "/icon.png?v=2",
    shortcut: "/icon.png?v=2",
    apple: "/apple-icon.png?v=2",
  },
  openGraph: {
    title: "Lovora",
    description: "AI fantasy companions with a more curated, immersive chat experience.",
    images: [
      {
        url: "/opengraph-image.png",
        width: 768,
        height: 768,
        alt: "Lovora",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lovora",
    description: "AI fantasy companions with a more curated, immersive chat experience.",
    images: ["/opengraph-image.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}

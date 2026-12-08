
import type { Metadata } from "next";
import AuthProvider from "@/components/auth/AuthProvider";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Vendor Portal | Clean Oral Care",
    template: "%s | Vendor Portal",
  },
  description:
    "Manage your products, inventory, orders and settlements through the Clean Oral Care vendor portal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">

      <body>

        <AuthProvider>
          {children}
        </AuthProvider>

      </body>

    </html>
  );
}

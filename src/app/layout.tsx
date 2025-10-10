import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AuthProvider from "@/components/AuthProvider";

export const metadata: Metadata = {
  title: "Ecommerce Store - Quality Products Online",
  description: "Shop the latest products with ease. Browse by category, add to cart, and checkout securely.",
  keywords: ["ecommerce", "online shopping", "products", "electronics", "fashion", "sports"],
  authors: [{ name: "Ecommerce Store" }],
  openGraph: {
    title: "Ecommerce Store - Quality Products Online",
    description: "Shop the latest products with ease",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AuthProvider>
          <Navbar />
          <main className="min-h-screen">
            {children}
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}

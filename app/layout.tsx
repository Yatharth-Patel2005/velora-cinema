import type { Metadata } from "next";
import "./globals.css";

export const metadata:Metadata={title:"Velora — Cinema & Live",description:"See it from your seat. Explore illustrative venues in Ahmedabad."}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}

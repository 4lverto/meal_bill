import type { Metadata, Viewport } from "next";
import { Gabarito } from "next/font/google";
import "./globals.css";

const gabarito = Gabarito({
  variable: "--font-gabarito",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Meal Bill: reparte la cuenta del restaurante",
  description:
    "Reparte la factura de un restaurante cuando algunos comensales pagan solo lo suyo.",
};

export const viewport: Viewport = {
  themeColor: "#f3f1f5",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${gabarito.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}

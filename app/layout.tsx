import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "Minangkabau Robot Contest XI (MRC XI 2027) — UKM Robotik Politeknik Negeri Padang",
  description: "Situs resmi kompetisi robotika nasional Minangkabau Robot Contest XI yang diselenggarakan oleh UKM Robotik Politeknik Negeri Padang di Gedung PKM PNP. Dilengkapi arsip juara terverifikasi dan standar kompetisi rekayasa teknologi nasional.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" data-scroll-behavior="smooth" className={cn("h-full", "antialiased", "font-sans", inter.variable, jakarta.variable)}>
      <body className="min-h-full flex flex-col">
        {children}
        <Toast />
      </body>
    </html>
  );
}

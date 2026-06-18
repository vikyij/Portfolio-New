import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Vikky — AI Engineer, Cloud Engineer & Researcher",
    template: "%s | Vikky",
  },
  description:
    "Personal portfolio of Vikky — Software Engineer, Cloud Engineer, AI Engineer, and MSc researcher in responsible AI and ML fairness.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_SITE_URL,
    siteName: "Vikky's Portfolio",
    title: "Vikky — AI Engineer, Cloud Engineer & Researcher",
    description:
      "Personal portfolio of Vikky — Software Engineer, Cloud Engineer, AI Engineer, and MSc researcher in responsible AI and ML fairness.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* FOUC prevention: apply theme class synchronously before hydration */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function() {
  var t = localStorage.getItem('theme');
  if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark');
  }
})();`,
          }}
        />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}

import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from '@clerk/nextjs';
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme-provider";
import ClientLayout from "@/components/ClientLayout";
import { dark } from "@clerk/themes";

// Optimize font loading
const inter = Inter({ 
  subsets: ["latin"],
  display: 'swap',
  preload: true,
  variable: '--font-inter',
  weight: ['400', '500', '600', '700', '800'],
  fallback: ['system-ui', 'arial'],
});

export const metadata = {
  title: "Arise - AI-Powered Career Growth Platform",
  description: "Empower your career with AI-powered resume building, cover letters, interview prep, and more.",
  keywords: "career, resume, AI, job search, cover letter, interview",
  authors: [{ name: "Arise" }],
  robots: "index, follow",
  manifest: "/manifest.json",
  openGraph: {
    title: "Arise - AI-Powered Career Growth Platform",
    description: "Empower your career with AI-powered resume building, cover letters, interview prep, and more.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Arise - AI-Powered Career Growth Platform",
    description: "Empower your career with AI-powered resume building, cover letters, interview prep, and more.",
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: dark,
      }}
    >
      <html lang="en" suppressHydrationWarning className={inter.variable}>
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link rel="dns-prefetch" href="https://api.clerk.com" />
          <link rel="dns-prefetch" href="https://img.clerk.com" />
        </head>
        <body className={`${inter.className} antialiased gradient-bg`}>
          {/* Optimized Animated Gradient Background */}
          <div className="fixed inset-0 -z-10 w-full h-full bg-gradient-to-br from-[#6c47ff] via-[#00c6fb] to-[#fff] will-change-transform" 
               style={{ transform: 'translateZ(0)', backfaceVisibility: 'hidden' }} />
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <main className="min-h-screen">{children}</main>
            <ClientLayout />
            <Toaster richColors position="top-center" />
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
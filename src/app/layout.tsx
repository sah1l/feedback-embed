import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Feedbacks",
    template: "%s | Feedbacks",
  },
  description: "The easiest way to collect feedback, bug reports, and feature requests from your users.",
  icons: {
    icon: "/logo.svg",
  },
};

import Navbar from "@/components/Navbar";
import { ThemeProvider } from "@/components/ThemeProvider";
import NavbarWrapper from "@/components/NavbarWrapper";

import { createClient } from "@/lib/supabase/server";
import FeedbackIdentifier from "@/components/FeedbackIdentifier";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <NavbarWrapper>
            <Navbar />
          </NavbarWrapper>
          {children}
          <FeedbackIdentifier user={user} />
          <Script
            id="feedback-config"
            dangerouslySetInnerHTML={{
              __html: `
              window.FEEDBACK_CONFIG = {
            project_id: "${process.env.NEXT_PUBLIC_PROJECT_ID}",
            email: "${user?.email}",
            external_user_id: "${user?.id}",
            hide_default_button: false,
          };
            `,
            }}
          />
          <script src="http://localhost:3000/widget.js?project_id=67812a8e-fdca-463c-a3e7-4983a4a0fee3"></script>
        </ThemeProvider>
      </body>
    </html>
  );
}

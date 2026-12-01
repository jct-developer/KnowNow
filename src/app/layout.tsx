import type { Metadata, Viewport } from "next";
import "@fontsource-variable/nunito";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { AppShell } from "@/components/AppShell";
import { Onboarding } from "@/components/Onboarding";

export const metadata: Metadata = {
  title: { default: "Know Now – Deutsches Lernkollektiv", template: "%s · Know Now" },
  description: "Lernzettel zu allen Schulfächern finden, lernen und teilen. Kostenlos.",
  applicationName: "Know Now",
  appleWebApp: { capable: true, title: "Know Now", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#f6f9fe",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>
        <AuthProvider>
          <AppShell>{children}</AppShell>
          <Onboarding />
        </AuthProvider>
      </body>
    </html>
  );
}

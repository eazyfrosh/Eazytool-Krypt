import type { Metadata } from "next";
import { Toaster } from "sonner";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "EazyTool",
    template: "%s · EazyTool",
  },
  description: "Interactive application simulators for learning, entertainment and UI demonstrations.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-w-80 bg-[#07080c] text-white antialiased">
        <main>{children}</main>
        <Toaster position="bottom-right" theme="dark" />
      </body>
    </html>
  );
}

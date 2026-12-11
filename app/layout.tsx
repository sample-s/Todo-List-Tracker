import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";
export const metadata: Metadata = { title: "Personal Kanban", description: "A simple private Kanban board" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<Toaster theme="dark" position="bottom-right" richColors /></body></html>;
}

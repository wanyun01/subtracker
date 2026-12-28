import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SubTracker 訂閱管理",
  description: "個人訂閱服務與定期支出管理系統",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant-TW">
      <body className="min-h-screen bg-slate-50 text-slate-800 antialiased">{children}</body>
    </html>
  );
}

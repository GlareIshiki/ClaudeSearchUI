import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Claude Search - 会話履歴検索",
  description: "Claude.aiのエクスポートした会話履歴を検索・閲覧できるツール",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased">{children}</body>
    </html>
  );
}

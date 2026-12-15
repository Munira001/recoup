import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  icons: { apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Recoup", statusBarStyle: "default" },
  title: "Recoup: get your money back",
  description:
    "Recoup's AI agents recover money you're owed: delayed flight compensation, unpaid invoices and subscription refunds. Free to check, no win no fee.",
  openGraph: {
    title: "Recoup: get your money back",
    description: "Delayed flights, unpaid invoices, unwanted subscriptions. Recoup's agents check the law, draft the claim and chase it until you're paid.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#fafaf7" };

const THEME_SCRIPT = `try{if(localStorage.getItem("recoup-theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {process.env.NEXT_PUBLIC_MS_PROJECT_SLUG && (
          <script defer src="https://app.merryshipmas.com/u.js" data-project={process.env.NEXT_PUBLIC_MS_PROJECT_SLUG} />
        )}
      </head>
      <body className={`${inter.variable} antialiased`}>{children}</body>
    </html>
  );
}

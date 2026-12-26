import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '25th Annual Fire at the Farm — RSVP & Potluck',
  description:
    "Thursday, December 31, 2026 at 5:30 PM ET • The Lockett's, Buttermilk Farms, 7000 Buttermilk Rd., Lenoir City, TN",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#17110d] text-[#faf5ef] antialiased selection:bg-amber-500/30 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}

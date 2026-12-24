import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KisanSetu | Farm Intelligence",
  description: "Farm planning, market awareness and farmer support tools by AGILE."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

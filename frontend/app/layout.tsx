import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KisanSetu AI | Farm Decision Support",
  description: "A practical farm decision-support prototype for smallholder farmers."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

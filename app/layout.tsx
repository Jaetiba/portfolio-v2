import { Bricolage_Grotesque, Host_Grotesk } from "next/font/google";
import "./globals.css";

const heading = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: "600",
  variable: "--heading",
});
const body = Host_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--body",
});

export const metadata = { title: "Nifemi Adetiba — Product designer" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}

import { IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-mono" });

export const metadata = {
  title: "Java Code Flow · by Shasank Kumar Sharma",
  description: "Java, Spring Boot, microservices and system design, shown step by step. Created by Shasank Kumar Sharma.",
  authors: [{ name: "Shasank Kumar Sharma" }],
  creator: "Shasank Kumar Sharma",
};
export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0f17" },
    { media: "(prefers-color-scheme: light)", color: "#f5f7fb" },
  ],
};

// runs before first paint so a saved light/dark choice never flashes the other theme
const themeScript = `try{var t=localStorage.getItem("jcf-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function Layout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}

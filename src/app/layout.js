import { DM_Sans } from "next/font/google";
import "./globals.css";
import { MOCK_SESSION } from "@/lib/data/mock";
import { PantryStoreProvider } from "@/lib/store/PantryStore";
import { Splash } from "@/components/splash/Splash";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

export const metadata = {
  title: "Pantori",
  description: "Your home's pantry, shared. Know what you have and use it before it expires.",
};

export const viewport = {
  themeColor: "#F6F6F6",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={dmSans.variable}>
      <body className="min-h-dvh bg-canvas text-fg">
        <PantryStoreProvider user={MOCK_SESSION.user.name}>{children}</PantryStoreProvider>
        <Splash />
      </body>
    </html>
  );
}

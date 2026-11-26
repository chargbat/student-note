import type { Metadata, Viewport } from "next";
import { Anuphan, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const anuphan = Anuphan({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-anuphan",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Student Note — จดงานและกำหนดส่งสำหรับนักเรียน",
    template: "%s | Student Note",
  },
  description:
    "เว็บแอปจดบันทึกงานและการบ้านพร้อมวันเวลาส่ง สำหรับนักเรียน ม.1–ม.6 ใช้งานสะดวกทั้งบน iPad และโทรศัพท์",
  applicationName: "Student Note",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Student Note",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#FAFAF8",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      className={`${anuphan.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-canvas text-primary selection:bg-focus/15 selection:text-primary">
        {children}
      </body>
    </html>
  );
}

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Student Note — จดงานและกำหนดส่ง",
    short_name: "Student Note",
    description:
      "เว็บแอปจดบันทึกงานและการบ้านพร้อมวันเวลาส่ง สำหรับนักเรียน ม.1–ม.6",
    start_url: "/",
    display: "standalone",
    background_color: "#FAFAF8",
    theme_color: "#FAFAF8",
    lang: "th",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}

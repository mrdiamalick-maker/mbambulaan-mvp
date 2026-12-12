import localFont from "next/font/local";

// Polices de la Charte Mbàmbulaan (Poppins + Inter), auto-hébergées :
// next/font/local évite tout appel réseau à Google Fonts pendant le build
// Vercel (cause des échecs de build intermittents du 2026-12-12).
// Fichiers : public/fonts/launch/, issus de @fontsource (licence OFL).
export const poppins = localFont({
  src: [
    { path: "../../../public/fonts/launch/poppins-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../../public/fonts/launch/poppins-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../../public/fonts/launch/poppins-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../../public/fonts/launch/poppins-latin-700-normal.woff2", weight: "700", style: "normal" }
  ],
  variable: "--font-launch-display",
  display: "swap"
});

export const inter = localFont({
  src: "../../../public/fonts/launch/inter-latin-wght-normal.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-launch-ui",
  display: "swap"
});

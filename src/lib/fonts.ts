import { Noto_Sans_Devanagari, Noto_Serif_Devanagari } from "next/font/google";

export const sansDev = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans-dev",
  display: "swap",
});

export const serifDev = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  weight: ["600", "700"],
  variable: "--font-serif-dev",
  display: "swap",
});

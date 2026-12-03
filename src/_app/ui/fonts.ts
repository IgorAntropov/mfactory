import localFont from "next/font/local";

const manropeLatin = localFont({
  src: "../assets/fonts/manrope-latin.woff2",
  variable: "--font-manrope-latin",
  weight: "200 800",
  display: "swap",
  adjustFontFallback: false,
});

const manropeCyrillic = localFont({
  src: "../assets/fonts/manrope-cyrillic.woff2",
  variable: "--font-manrope-cyrillic",
  weight: "200 800",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" }],
});

const alexandria = localFont({
  src: "../assets/fonts/alexandria-arabic.woff2",
  variable: "--font-alexandria",
  weight: "100 900",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{
    prop: "unicode-range",
    value: "U+0600-06FF, U+0750-077F, U+0870-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FEFC, U+102E0-102FB, U+10E60-10EFF, U+1EE00-1EEFF",
  }],
});

export const fontVariables = `${manropeLatin.variable} ${manropeCyrillic.variable} ${alexandria.variable}`;

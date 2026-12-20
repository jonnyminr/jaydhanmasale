import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1rem",
        sm: "1.5rem",
        lg: "2rem",
      },
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        // Brand Spice Palette Tokens
        turmeric: {
          DEFAULT: "var(--turmeric)",
          50: "#FDF8E8",
          100: "#FAF0CA",
          200: "#F4DD8C",
          300: "#EDC84E",
          400: "#E8B72A",
          500: "#E3A81C",
          600: "#C2860F",
          700: "#96630C",
          800: "#6E480B",
          900: "#4A3008",
        },
        chili: {
          DEFAULT: "var(--chili)",
          50: "#FDF0EF",
          100: "#FADAD8",
          200: "#F3B0AC",
          300: "#E97D77",
          400: "#D94941",
          500: "#B3261E",
          600: "#961E17",
          700: "#781712",
          800: "#5C120E",
          900: "#420D0A",
        },
        cardamom: {
          DEFAULT: "var(--cardamom)",
          50: "#EFF4EE",
          100: "#DAE6D8",
          200: "#B7CEB4",
          300: "#8CAE88",
          400: "#62895E",
          500: "#3F5E3A",
          600: "#334C2F",
          700: "#283B25",
          800: "#1D2C1B",
          900: "#131D12",
        },
        cream: {
          DEFAULT: "var(--cream)",
          50: "#FFFEFA",
          100: "#FBF6EC",
          200: "#F6ECD7",
          300: "#EFE4D0",
          400: "#E4D1B1",
        },
        cinnamon: {
          DEFAULT: "var(--cinnamon)",
          50: "#F5F0EC",
          100: "#E6DAD2",
          200: "#CBB5A6",
          300: "#AA8A75",
          400: "#7F5D48",
          500: "#5A3D2C",
          600: "#432B1E",
          700: "#2B1B12",
          800: "#1E120C",
          900: "#120A06",
        },
        sand: {
          DEFAULT: "var(--sand)",
          100: "#F6EFE2",
          200: "#EFE4D0",
          300: "#E2D1B4",
          400: "#CEB58C",
        },
      },
      fontFamily: {
        serif: [
          "var(--font-serif)",
          "var(--font-serif-dev)",
          "Georgia",
          "serif",
        ],
        sans: [
          "var(--font-sans)",
          "var(--font-sans-dev)",
          "system-ui",
          "sans-serif",
        ],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        "2xl": "1.25rem",
      },
      boxShadow: {
        warm: "0 10px 30px -10px rgba(43, 27, 18, 0.10)",
        "warm-lg": "0 20px 45px -15px rgba(43, 27, 18, 0.16)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;

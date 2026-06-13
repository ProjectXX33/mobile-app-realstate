/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Light tokens mirrored from web index.css :root.
        // Dark variants are applied through className "dark:..." against the
        // same names via NativeWind v4 colorScheme support.
        background: { DEFAULT: "#ffffff", dark: "#0b0e14" },
        foreground: { DEFAULT: "#14181f", dark: "#e8ecf2" },
        card:       { DEFAULT: "#ffffff", dark: "#161a23" },
        muted:      { DEFAULT: "#f1f3f7", dark: "#21262f" },
        "muted-foreground": { DEFAULT: "#6a7280", dark: "#9aa3b0" },
        border:     { DEFAULT: "#dde0e6", dark: "#2a2f3a" },
        primary:    { DEFAULT: "#000000", dark: "#ebebeb" },
        "primary-foreground": { DEFAULT: "#ffffff", dark: "#0b0e14" },
        secondary:  { DEFAULT: "#d4a93e", dark: "#d4a93e" },
        success:    "#22c55e",
        warning:    "#f59e0b",
        destructive:"#dc2626",
      },
      fontFamily: {
        sans: ["System"],
      },
      borderRadius: {
        lg: "10px",
        md: "8px",
        sm: "6px",
      },
    },
  },
  plugins: [],
};

import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        surface: "#f6f7fb",
        ink: "#0f172a",
        accent: "#0ea5e9",
        accentSoft: "#e0f2fe",
        mist: "#dbeafe"
      },
      boxShadow: {
        card: "0 10px 30px -14px rgba(15, 23, 42, 0.28)",
        cardHover: "0 16px 40px -14px rgba(14, 165, 233, 0.28)"
      },
      backgroundImage: {
        halo: "radial-gradient(1200px circle at 20% -10%, rgba(14,165,233,0.16), transparent 45%), radial-gradient(1000px circle at 100% 0%, rgba(59,130,246,0.14), transparent 40%)"
      }
    }
  },
  plugins: []
};

export default config;

import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "var(--background)",
                foreground: "var(--foreground)",
                brand: {
                    darkest: '#190019',
                    dark: '#2B124C',
                    primary: '#522B5B',
                    accent: '#854F6C',
                    light: '#DFB6B2',
                    lightest: '#FBE4D8',
                }
            },
            fontFamily: {
                sans: ['Outfit', 'sans-serif'],
                mono: ['var(--font-mono)', 'monospace'],
            },
        },
    },
    plugins: [],
};

export default config;

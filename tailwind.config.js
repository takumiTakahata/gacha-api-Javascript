/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // カスタム色の定義（必要に応じて）
      },
    },
  },
  plugins: [],
  corePlugins: {
    // すべてのプラグインを有効にする
  },
}

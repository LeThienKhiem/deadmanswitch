/** @type {import('tailwindcss').Config} */
module.exports = {
    // QUAN TRỌNG: Dòng này chỉ định folder code của bạn
    content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
    presets: [require("nativewind/preset")],
    theme: {
      extend: {},
    },
    plugins: [],
  }
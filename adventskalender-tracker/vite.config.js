import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/ai-scratches/adventskalender-tracker/",
  plugins: [react()],
});

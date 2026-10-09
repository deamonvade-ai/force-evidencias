import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: "autoUpdate",

      injectRegister: "auto",

      includeAssets: [
        "favicon.svg",
        "force-icon.svg",
      ],

      manifest: {
        name: "Force Evidencias",
        short_name: "Force Evidencias",

        description:
          "Sistema web para la gestión centralizada y control de evidencias fotográficas de Force Telecom.",

        theme_color: "#111827",
        background_color: "#f5f7fb",

        display: "standalone",

        orientation: "portrait",

        start_url: "/",
        scope: "/",

        lang: "es-PE",

        categories: [
          "business",
          "productivity",
          "utilities",
        ],

        icons: [
          {
            src: "/force-icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any",
          },

          {
            src: "/force-icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "maskable",
          },
        ],
      },

      workbox: {
        globPatterns: [
          "**/*.{js,css,html,svg,png,jpg,jpeg,webp}",
        ],

        cleanupOutdatedCaches: true,

        clientsClaim: true,

        skipWaiting: true,
      },

      devOptions: {
        enabled: true,
      },
    }),
  ],
  registerType: "autoUpdate"
});
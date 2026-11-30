import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: "autoUpdate",
            injectRegister: "auto",
            manifest: {
                name: "ThePower",
                short_name: "ThePower",
                description: "Escucha y descubre música en ThePower",
                start_url: "/",
                scope: "/",
                display: "standalone",
                background_color: "#121018",
                theme_color: "#8B5CF6",
                lang: "es",
                icons: [
                    {
                        src: "/pwa-192x192.png",
                        sizes: "192x192",
                        type: "image/png",
                        purpose: "any"
                    },
                    {
                        src: "/pwa-512x512.png",
                        sizes: "512x512",
                        type: "image/png",
                        purpose: "any"
                    },
                    {
                        src: "/pwa-maskable-512x512.png",
                        sizes: "512x512",
                        type: "image/png",
                        purpose: "maskable"
                    }
                ]
            },
            workbox: {
                globPatterns: [
                    "**/*.{js,css,html,ico,png,svg,webp,woff,woff2}"
                ],
                navigateFallback: "/index.html",
                cleanupOutdatedCaches: true
            }
        })
    ]
});
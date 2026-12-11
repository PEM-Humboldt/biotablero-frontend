import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import svgr from "vite-plugin-svgr";
import tailwind from "@tailwindcss/vite";
import { nodePolyfills } from "vite-plugin-node-polyfills";

export default defineConfig({
  plugins: [
    react(),
    tsconfigPaths(),
    svgr(),
    tailwind(),
    // NOTE: Para optimizar el renderizado del reporte
    nodePolyfills({
      include: ["buffer"],
    }),
  ],
  server: {
    port: 3000,
    host: true,
    allowedHosts: [".lvh.me", "biotablero.local"],
  },
  build: {
    outDir: "dist",
    sourcemap: true,
  },
  // HACK: mientras la migración de componentes, hacemos explícita la declaración
  // de variables que CRA hacía bajo cuerda para los polifils
  define: {
    global: "window",
    "process.env": {},
  },
  optimizeDeps: {
    include: [],
    // HACK: Mientras se hace la actualización de dependencias, para evitar
    // que la consola se inunde con warnings sobre sourcemaps de las librerias
    esbuildOptions: {
      sourcemap: false,
    },
  },
});

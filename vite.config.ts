import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import svgr from "vite-plugin-svgr";
import tailwind from "@tailwindcss/vite";
import { nodePolyfills } from "vite-plugin-node-polyfills";
import path from "path";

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

  // NOTE: Fue necesario volver a hacer explícitos los paths declarados en
  // tsconfig pues al excluir compensations de este mismo archivo, se pierde el
  // alias de los paths dentro de esos archivos y arroja error al hacer build.
  resolve: {
    alias: {
      "@api": path.resolve(__dirname, "src/core/api"),
      "@ui": path.resolve(__dirname, "src/core/ui"),
      "@composites": path.resolve(__dirname, "src/core/composites"),
      "@assets": path.resolve(__dirname, "src/core/assets"),
      "@utils": path.resolve(__dirname, "src/core/utils"),
      "@hooks": path.resolve(__dirname, "src/core/hooks"),
      "@config": path.resolve(__dirname, "src/core/config"),
      "@appTypes": path.resolve(__dirname, "src/core/types"),
      pages: path.resolve(__dirname, "src/pages"),
      core: path.resolve(__dirname, "src/core"),
    },
  },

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

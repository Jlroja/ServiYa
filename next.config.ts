import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Imágenes de relleno de la landing (picsum.photos redirige a fastly.picsum.photos).
    // Cuando se usen fotos propias (carpeta public/ o Supabase Storage) se ajusta esta lista.
    remotePatterns: [
      new URL("https://picsum.photos/**"),
      new URL("https://fastly.picsum.photos/**"),
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fija la raíz del workspace a esta carpeta. Sin esto, Next detecta el
  // package-lock.json suelto de /home/alberto e infiere mal la raíz (warning
  // "multiple lockfiles"). __dirname = directorio de este config.
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AVS — Suite Técnica HVAC",
    short_name: "AVS HVAC",
    description: "SplitMaster Pro y HVAC-Pro Lab — AVS Servicio y Mantenimiento",
    start_url: "/",
    display: "standalone",
    background_color: "#0b1e36",
    theme_color: "#0b1e36",
    icons: [
      {
        src: "/icon.jpeg",
        sizes: "512x512",
        type: "image/jpeg",
      },
    ],
  };
}
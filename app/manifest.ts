import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Workout Planner",
    short_name: "Workout",
    description: "Ton carnet d'entraînement, avec un coach IA",
    start_url: "/",
    display: "standalone",
    background_color: "#17171a",
    theme_color: "#17171a",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

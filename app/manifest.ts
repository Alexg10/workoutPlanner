import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Workout Planner",
    short_name: "Workout",
    description: "AI-powered personal workout tracker",
    start_url: "/",
    display: "standalone",
    background_color: "#0d0b1a",
    theme_color: "#7C5CF6",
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

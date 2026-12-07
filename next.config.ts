import type { NextConfig } from "next";

// The website is normally built as usual. For the Android app (npm run build:app) it is built as plain static files into "out",
// which Capacitor puts inside the app, so every photo, video and the song are in the app and nothing needs the internet.
const nextConfig: NextConfig = {
  ...(process.env.CAPACITOR_BUILD ? { output: "export" as const } : {}),
};

export default nextConfig;

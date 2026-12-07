import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.srkr.cse.bestchapter",
  appName: "Our Best Chapter",
  webDir: "out",
  backgroundColor: "#2c1470",
  android: {
    backgroundColor: "#2c1470",
  },
  plugins: {
    // the page sits between the status bar and the gesture bar (light icons on the dark purple), nothing is covered
    SystemBars: { insetsHandling: "native", style: "DARK" },
  },
};

export default config;

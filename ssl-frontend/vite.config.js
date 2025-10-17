import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";

export default defineConfig({
  plugins: [react()],
  server: {
    https: {
      key: fs.readFileSync(path.resolve("D:/SCOPE/SSLandTLS/server.key")),
      cert: fs.readFileSync(path.resolve("D:/SCOPE/SSLandTLS/server.crt")),
    },
    port: 3001, // run on different port
  },
});

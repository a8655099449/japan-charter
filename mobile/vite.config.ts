import { defineConfig } from "vite";
import uni from "@dcloudio/vite-plugin-uni";
import fs from "fs";
import path from "path";

function ensureAssetsJsPlugin() {
  return {
    name: "ensure-assets-js-plugin",
    closeBundle() {
      const targets = [
        path.resolve(__dirname, "dist/build/mp-weixin/common/assets.js"),
        path.resolve(__dirname, "dist/dev/mp-weixin/common/assets.js"),
      ];
      for (const t of targets) {
        try {
          const dir = path.dirname(t);
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
          if (!fs.existsSync(t)) {
            fs.writeFileSync(t, "// Auto-generated assets fallback for WeChat Mini Program\nexport default {};\n", "utf-8");
          }
        } catch (e) {}
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  base: "./",
  plugins: [uni(), ensureAssetsJsPlugin()],
});

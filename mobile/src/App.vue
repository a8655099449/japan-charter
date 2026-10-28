<script setup lang="ts">
import { onLaunch, onShow, onHide } from "@dcloudio/uni-app";
onLaunch(() => {
  console.log("Miyabi Japan App Launch");
});
onShow(() => {
  console.log("Miyabi Japan App Show");
});
onHide(() => {
  console.log("Miyabi Japan App Hide");
});
</script>

<style>
/* 全局黑白极简素雅视觉基准 */
page {
  background-color: #FFFFFF;
  color: #111111;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  -webkit-font-smoothing: antialiased;
}

view, scroll-view, swiper, text, image, input, textarea {
  box-sizing: border-box;
}

::-webkit-scrollbar {
  width: 0 !important;
  height: 0 !important;
  display: none !important;
  background: transparent !important;
}
</style>

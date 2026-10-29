<script setup lang="ts">
import { onLaunch, onShow, onHide } from "@dcloudio/uni-app";
import { authApi } from "./utils/api";

onLaunch(async () => {
  console.log("NAGIO App Launch");

  // #ifdef MP-WEIXIN
  // 1. 微信小程序环境：静默登录流程
  const token = authApi.getToken();
  if (token) {
    // 本地已有 token，检查会话与账号状态
    try {
      await authApi.getMe();
      console.log("微信小程序本地凭据检验通过");
    } catch (e: any) {
      // 若非被禁用拦截且 token 失效，自动尝试重新静默登录
      if (!String(e?.message).includes('禁用')) {
        execSilentLogin();
      }
    }
  } else {
    // 本地无 token，自动触发静默登录
    execSilentLogin();
  }
  // #endif
});

function execSilentLogin() {
  // #ifdef MP-WEIXIN
  uni.login({
    provider: "weixin",
    success: async (loginRes) => {
      if (loginRes.code) {
        try {
          const res = await authApi.wechatSilentLogin(loginRes.code);
          if (res.accessToken) {
            authApi.setSession(res.accessToken, res.user);
            console.log(
              "微信静默登录完成:",
              res.user.userName,
              res.isGuest ? "【游客身份】" : "【正式会员】"
            );
            uni.$emit("user-login-success", res.user);
          }
        } catch (err: any) {
          console.error("静默登录接口异常:", err);
        }
      }
    },
    fail: (err) => {
      console.error("uni.login 异常:", err);
    },
  });
  // #endif
}

onShow(() => {
  console.log("NAGIO App Show");
});
onHide(() => {
  console.log("NAGIO App Hide");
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

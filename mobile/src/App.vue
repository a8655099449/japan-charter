<script setup lang="ts">
import { onLaunch, onShow, onHide } from "@dcloudio/uni-app";
import { authApi } from "./utils/api";
import "./utils/system";

const BASE_URL = 'https://charter.kkjss.top/api';

onLaunch(async () => {
  console.log("NAGIO App Launch");

  // #ifdef MP-WEIXIN
  const token = uni.getStorageSync('auth_token');
  const user = uni.getStorageSync('auth_user');
  const userId = user?.userId || user?.id;

  if (token && userId) {
    try {
      if (authApi && typeof authApi.getMe === 'function') {
        const res = await authApi.getMe(userId);
        if (res?.user) {
          uni.setStorageSync('auth_user', res.user);
        }
        if (res?.member) {
          uni.setStorageSync('auth_wallet', res.member);
        }
      }
      console.log("微信小程序本地凭据检验通过:", userId);
    } catch (e: any) {
      console.warn("会员凭据失效或用户已在后台被注销，清空会话并重新以游客身份登录:", e);
      authApi.clearSession();
      execSilentLogin();
    }
  } else {
    authApi.clearSession();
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
          let res: any = null;
          if (authApi && typeof authApi.wechatSilentLogin === 'function') {
            res = await authApi.wechatSilentLogin(loginRes.code);
          } else {
            res = await new Promise((resolve, reject) => {
              uni.request({
                url: `${BASE_URL}/auth/wechat-silent-login`,
                method: 'POST',
                data: { code: loginRes.code },
                header: { 'Content-Type': 'application/json' },
                success: (r: any) => {
                  if (r.statusCode >= 200 && r.statusCode < 300) {
                    resolve(r.data?.data || r.data);
                  } else {
                    reject(r.data);
                  }
                },
                fail: (err) => reject(err),
              });
            });
          }

          if (res && res.accessToken) {
            uni.setStorageSync('auth_token', res.accessToken);
            uni.setStorageSync('auth_user', res.user);
            if (res.member) {
              uni.setStorageSync('auth_wallet', res.member);
            }
            console.log(
              "微信静默登录完成:",
              res.user?.userName,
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
/* 全局样式初始化，保持奢华纯净 */
page {
  background-color: #F8F8F7;
  color: #111111;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  box-sizing: border-box;
}

view, text, image, scroll-view {
  box-sizing: border-box;
}
</style>

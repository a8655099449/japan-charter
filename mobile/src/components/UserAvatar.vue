<template>
  <view
    class="zen-user-avatar"
    :style="{
      width: size + 'px',
      height: size + 'px',
      minWidth: size + 'px',
      minHeight: size + 'px',
      borderRadius: (size / 2) + 'px',
    }"
  >
    <!-- 若用户自定义上传了有效真实头像，展示头像图片 -->
    <image
      v-if="hasValidImage"
      class="avatar-img"
      :src="src"
      mode="aspectFill"
    />
    <!-- 默认无头像：按规范使用昵称首字符作为文字头像组件 -->
    <view
      v-else
      class="text-avatar-badge"
      :style="{
        fontSize: (fontSize || Math.round(size * 0.42)) + 'px',
      }"
    >
      <text class="avatar-char">{{ firstChar }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    src?: string
    name?: string
    size?: number
    fontSize?: number
  }>(),
  {
    src: '',
    name: '客',
    size: 56,
  }
)

const hasValidImage = computed(() => {
  if (!props.src) return false
  const s = props.src.trim()
  // 排除默认的女人图片与空链接
  if (s.includes('concierge_avatar.jpg') || s === '') {
    return false
  }
  return true
})

const firstChar = computed(() => {
  const n = (props.name || '客').trim()
  if (!n) return '客'
  // 若是“游客xxxx”，取“客”或字母
  if (n.startsWith('游客') && n.length > 2) {
    return n.charAt(2).toUpperCase()
  }
  return n.charAt(0).toUpperCase()
})
</script>

<style scoped>
.zen-user-avatar {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  flex-shrink: 0;
}

.avatar-img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  display: block;
}

.text-avatar-badge {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: #111111;
  color: #D4AF37;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  letter-spacing: 0;
  box-shadow: inset 0 0 0 1px rgba(212, 175, 55, 0.35);
  box-sizing: border-box;
}

.avatar-char {
  color: #D4AF37;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", sans-serif;
  line-height: 1;
}
</style>

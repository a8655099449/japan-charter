<template>
  <view
    class="zen-user-avatar"
    :style="{
      width: (size || 56) + 'px',
      height: (size || 56) + 'px',
      minWidth: (size || 56) + 'px',
      minHeight: (size || 56) + 'px',
      borderRadius: ((size || 56) / 2) + 'px',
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
        fontSize: (fontSize || Math.round((size || 56) * 0.44)) + 'px',
      }"
    >
      <text class="avatar-char">{{ firstChar }}</text>
    </view>
  </view>
</template>

<script lang="ts">
export default {
  options: {
    virtualHost: true,
  },
}
</script>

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
    const ch = n.charAt(2)
    return ch ? ch.toUpperCase() : '客'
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
  border-radius: 50%;
}

.avatar-img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  display: block;
}

.text-avatar-badge {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: #1A1A1A;
  color: #D4AF37;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  box-shadow: inset 0 0 0 1.5px rgba(212, 175, 55, 0.45);
  box-sizing: border-box;
}

.avatar-char {
  color: #D4AF37;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Helvetica Neue", sans-serif;
  line-height: 1;
  text-align: center;
}
</style>

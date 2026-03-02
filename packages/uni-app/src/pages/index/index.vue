<template>
  <view>
    <view class="w-full h-[calc(100vh-var(--status-bar-height))] flex justify-center">
      <view class="flex flex-col items-center justify-center">
        <view class="flex flex-col">
          <view class="logo-container" @click="navigate('hangzhou')">
            <image class="w-28 h-28" src="@/static/logo/hz.jpeg"></image>
            <text class="logo-title">杭州世印展</text>
          </view>
          <view class="logo-container mt-12"  @click="navigate('wenzhou')">
            <image class="w-28 h-28" src="@/static/logo/wz.jpg"></image>
            <text class="logo-title">龙港世印展</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, inject } from 'vue'

function navigate(path) {
  uni.navigateTo({
    url: `/pages/${path}/index`
  })
}
</script>

<style>
.bg-wrapper {
  background-image: url('/static/logo/bg.webp');
}
</style>
<style lang="scss" scoped>
.logo-container {
  @apply border border-solid border-gray-300 px-10 py-4 rounded flex flex-col items-center shadow bg-white;
}
.logo-title {
  @apply mt-4 text-2xl text-gray-800 tracking-widest font-mono;
}
</style>

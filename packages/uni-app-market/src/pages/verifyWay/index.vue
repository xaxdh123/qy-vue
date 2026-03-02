<template>
  <view class="bg h-[100vh]">
    <view class="my-menu">
      <view
        class="memu-item mb-2.5 flex h-[100rpx] items-center justify-between bg-white px-[30rpx]"
        @click="toPasword"
      >
        <view class="i-name flex items-center">
          <text class="text-sm">支付密码</text>
        </view>
        <view class="flex items-center">
          <view
            class="arrowhead ml-[10rpx] h-[15rpx] w-[15rpx]"
            style="
              border-top: 2rpx solid #999;
              border-right: 2rpx solid #999;
              transform: rotate(45deg);
            "
          />
        </view>
      </view>
      <view
        class="memu-item mb-2.5 flex h-[100rpx] items-center justify-between bg-white px-[30rpx]"
        @click="toMessage"
      >
        <view class="i-name flex items-center">
          <text class="text-sm">短信验证码</text>
        </view>
        <view class="flex items-center">
          <view
            class="arrowhead ml-[10rpx] h-[15rpx] w-[15rpx]"
            style="
              border-top: 2rpx solid #999;
              border-right: 2rpx solid #999;
              transform: rotate(45deg);
            "
          />
        </view>
      </view>
    </view>
  </view>
</template>
<script setup>
import AppAPI from "@/api/generated__/App.ts";

const toMessage = () => {
  uni.navigateTo({
    url: "/pages/shortMessage/index",
  });
};
const toPasword = () => {
  uni.navigateTo({
    url: "/pages/oldPassword/index",
  });
};
</script>
<style scoped lang="scss">
.bg {
  background-color: $bgColor;
}
</style>

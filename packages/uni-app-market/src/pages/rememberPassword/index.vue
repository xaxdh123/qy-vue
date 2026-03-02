<template>
  <view class="bg h-[100vh]">
    <view class="bg-white p-8 text-gray-400">
      <view class="text-center">
        您是否记得账号
        <span class="text-black">{{ userinfo?.userPhone }}</span>
      </view>
      <view class="text-center">当前使用的支付密码</view>
    </view>
    <view class="mt-4 flex justify-around">
      <button class="w-[45%] bg-white text-[14px] text-black" @click="toMessage">
        不记得
      </button>
      <button class="w-[45%] bg-blue-500 text-[14px] text-white" :style="{backgroundColor:subjectColor}" @click="toPassword">
        记得
      </button>
    </view>
  </view>
</template>

<script setup>
import AppAPI from "@/api/generated__/App.ts";

onShow(() => {
  subjectColor.value=getApp().globalData.color
  getUserInfo();
});
const userinfo = ref();
const subjectColor = ref(getApp().globalData.color);
const getUserInfo = async () => {
  const res = await AppAPI.getMarketUser();
  if (res.code == 200) {
    userinfo.value = res.data;
  }
};
const toPassword = () => {
  uni.redirectTo({ url: "/pages/oldPassword/index" });
};
const toMessage = () => {
  uni.redirectTo({ url: "/pages/shortMessage/index?flag=true" });
};
</script>
<style lang="scss" scoped>
.bg {
  background-color: $bgColor;
}
</style>

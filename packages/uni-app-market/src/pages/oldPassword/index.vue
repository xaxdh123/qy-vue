<template>
  <view class="text-center">
    <view class="mt-10 text-[20px] font-bold">验证支付密码</view>
    <view class="mt-20 text-gray-400">输入当前支付密码，已身份验证</view>
    <view class="my-6 h-[60px] px-1">
      <verification
        ref="verificationCodeStyle2"
        :latticeNum="6"
        @inputVerificationChange="inputVerificationChange"
        borderCheckStyle="border:1px solid #60a5fa;"
        borderStyle="border:1px solid #9ca3af;"
        ciphertextSty="1"
        :num="num"
      ></verification>
    </view>
    <view class="text-blue-400" @click="toWay">换一个验证方式</view>
  </view>
</template>
<script setup>
import verification from "@/components/verification-code-style2/verification-code-style2.vue";

import AppAPI from "@/api/generated__/App.ts";
const num = ref(0);
const inputVerificationChange = async (e) => {
  if (e.length === 6) {
    try {
      const res = await AppAPI.checkAccountPay({ password: e });
      if (res.code === 200) {
        uni.redirectTo({
          url: "/pages/payword/index",
        });
      }
    } catch (e) {
      num.value += 1;
      console.log(num.value);
      uni.showModal({
        title: "支付密码错误,是否忘记密码",
        confirmText: "忘记密码",
        success: (e) => {
          if (e.confirm) {
            uni.redirectTo({ url: "/pages/shortMessage/index" });
          }
        },
      });
    }
  }
};
const toWay = () => {
  uni.redirectTo({
    url: "/pages/verifyWay/index",
  });
};
</script>

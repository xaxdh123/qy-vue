<template>
  <view class="text-center">
    <view class="mt-6 text-[20px] font-bold">输入短信验证码</view>
    <view class="my-2 text-gray-400">我们已发送短信验证码到你的手机号</view>
    <view class="text-[20px] font-bold">{{ phone }}</view>
    <view class="mb-2 mt-6 h-[60px] px-1">
      <verification
        ref="verificationCodeStyle2"
        :latticeNum="5"
        @inputVerificationChange="inputVerificationChange"
        borderCheckStyle="border:1px solid #60a5fa;"
        borderStyle="border:1px solid #9ca3af;"
      ></verification>
    </view>
    <view class="mb-6 mt-2 text-blue-400" @click="send">
      {{ timeFlag ? "重发短信" : `${num}秒后重发短信` }}
    </view>
    <view v-if="wayFlag" class="text-blue-400" @click="toWay"> 换一个验证方式 </view>
  </view>
</template>
<script setup>
import verification from "@/components/verification-code-style2/verification-code-style2.vue";
import AppAPI from "@/api/generated__/App.ts";

onShow(async () => {
  await getUserInfo();
  send();
  const hiddenPhone = (phone) => phone.replace(/(\d{3})\d{6}(\d{2})/, "$1******$2");
  if (userinfo.value?.userPhone) {
    phone.value = hiddenPhone(userinfo.value.userPhone);
  }
  uni.enableAlertBeforeUnload({
    message: "短信有可能延迟，是否确定退出",
  });
});
onLoad((option) => {
  if (option.flag) {
    wayFlag.value = true;
  }
});
const userinfo = ref();
const num = ref(59);
const timeFlag = ref(true);
const wayFlag = ref(false);
const phone = ref("");
const getUserInfo = async () => {
  const res = await AppAPI.getMarketUser();
  if (res.code == 200) {
    userinfo.value = res.data;
  }
};

const inputVerificationChange = async (e) => {
  if (e.length === 5) {
    uni.showLoading({ title: "验证中，请稍等" });
    const res = await AppAPI.validateSmsCode({ code: e });
    if (res.code === 200) {
      setTimeout(() => {
        uni.redirectTo({
          url: "/pages/payword/index",
        });
      }, 1000);
    }
  }
};
const toWay = () => {
  uni.redirectTo({
    url: "/pages/verifyWay/index",
  });
};
const send = async () => {
  if (timeFlag.value) {
    try {
      const res = await AppAPI.sendPasswordSms({
        userPhone: userinfo.value.userPhone,
      });
      timeFlag.value = false;

      const time = setInterval(() => {
        num.value -= 1;
        if (num.value == 0) {
          clearInterval(time);
          timeFlag.value = true;
          num.value = 59;
        }
      }, 1000);
    } catch (e) {}
  }
};
</script>

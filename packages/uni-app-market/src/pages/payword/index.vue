<template>
  <view class="bg h-[100vh]">
    <view class="bg-white p-4">
      <view class="text-center text-sm">请为账号{{ phone }}</view>
      <view class="text-center text-gray-400 mb-4">设置6位支付密码</view>
      <view>
        <view class="relative mb-[50rpx] text-sm">
          <view>新密码</view>
          <input
            style="background: #f7f7f7"
            class="mt-[10rpx] h-[80rpx] rounded pl-[20rpx]"
            v-model="form.newPayPassword"
            type="number"
            maxlength="6"
            :password="showFlag"
          />

          <span
            class="i-mdi-eye absolute right-2 top-[40px] z-[99]"
            v-if="showFlag && form.newPayPassword"
            @click="showFlag = false"
          ></span>
          <span
            class="i-mdi-eye-off absolute right-2 top-[40px] z-[99]"
            v-else-if="!showFlag && form.newPayPassword"
            @click="showFlag = true"
          ></span>
        </view>
        <view class="relative mb-[50rpx] text-sm">
          <view>确认密码</view>
          <input
            style="background: #f7f7f7"
            class="mt-[10rpx] h-[80rpx] rounded pl-[20rpx]"
            v-model="form.confirmPassword"
            type="number"
            maxlength="6"
            :password="showFlag2"
          />

          <span
            class="i-mdi-eye absolute right-2 top-[40px] z-[99]"
            v-if="showFlag2 && form.confirmPassword"
            @click="showFlag2 = false"
          ></span>
          <span
            class="i-mdi-eye-off absolute right-2 top-[40px] z-[99]"
            v-else-if="!showFlag2 && form.confirmPassword"
            @click="showFlag2 = true"
          ></span>
        </view>

        <view class="fixed bottom-[40px] left-0 flex w-full justify-center">
          <button @click="close" class="w-[600rpx] text-white" :style="{backgroundColor:subjectColor}">确定</button>
        </view>
      </view>
    </view>
  </view>
</template>
<script setup>
import AppAPI from "@/api/generated__/App.ts";
onShow(async () => {
  subjectColor.value=getApp().globalData.color
  await getUserInfo();
  const hiddenPhone = (phone) => phone.replace(/(\d{3})\d{6}(\d{2})/, "$1******$2");
  if (userinfo.value?.userPhone) {
    phone.value = hiddenPhone(userinfo.value.userPhone);
  }
});
const form = reactive({
  newPayPassword: "",
  confirmPassword: "",
});
const userinfo = ref();
const phone = ref("");
const showFlag = ref(true);
const showFlag2 = ref(true);
const subjectColor = ref(getApp().globalData.color);
const close = async () => {
  if (form.newPayPassword === "")
    return uni.showToast({ title: "密码不能为空", icon: "error" });
  if (form.newPayPassword.length !== 6)
    return uni.showToast({ title: "密码为6位数", icon: "error" });
  if (form.newPayPassword !== form.confirmPassword)
    return uni.showToast({ title: "两次密码需一样", icon: "error" });

  const body = {
    newPayPassword: form.newPayPassword,
  };
  const res = await AppAPI.setPayPassword(body);
  if (res.code === 200) {
    uni.showToast({ title: "设置密码成功", icon: "success" });
    uni.navigateBack({
      delta: 1,
      success: () => {
        uni.$emit("payword");
      },
    });
  }
};
const getUserInfo = async () => {
  const res = await AppAPI.getMarketUser();
  if (res.code == 200) {
    userinfo.value = res.data;
  }
};
</script>
<style scoped lang="scss">
.bg {
  background-color: $bgColor;
}
</style>

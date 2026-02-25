<template>
  <view class="bg h-[100vh]">
    <view
      class="mx-auto w-[90%] rounded bg-white px-[22rpx] pb-4 pt-[90rpx]"
      style="border: 1px solid #f1f1f1"
    >
      <view class="mb-[50rpx] flex justify-center text-sm">
        <img
          v-if="userinfo.userAvatar"
          class="h-[160rpx] w-[160rpx] rounded-full"
          :src="userinfo.userAvatar"
          alt=""
          @click="selectFile"
        />
        <img
          v-else
          class="h-[160rpx] w-[160rpx] rounded-full"
          @click="selectFile"
          src="@/static/icon/head04.png"
          alt=""
        />
      </view>
      <view class="mb-[50rpx] text-sm">
        <view>用户名</view>
        <input
          style="background: #f7f7f7"
          class="mt-[10rpx] h-[80rpx] rounded pl-[20rpx]"
          :value="userinfo.userName"
          @change="changeUserName"
          :maxlength="16"
          :focus="true"
          type="text"
        />
      </view>
      <view class="mb-[50rpx] text-sm">
        <view>手机号</view>
        <input
          style="background: #f7f7f7"
          class="mt-[10rpx] h-[80rpx] rounded pl-[20rpx]"
          :value="userinfo.userPhone"
          disabled="true"
          type="number"
        />
      </view>
      <view class="mb-[50rpx] text-sm">
        <view>账户余额</view>
        <input
          style="background: #f7f7f7"
          class="mt-[10rpx] h-[80rpx] rounded pl-[20rpx]"
          disabled="true"
          :value="userinfo.userAmount / 100"
          type="number"
        />
      </view>
      <view class="mb-[50rpx] text-sm">
        <view>积分</view>
        <input
          style="background: #f7f7f7"
          class="mt-[10rpx] h-[80rpx] rounded pl-[20rpx]"
          disabled="true"
          :value="userinfo.userIntegral"
          type="number"
        />
      </view>

      <view class="mb-[50rpx] text-sm">
        <view>默认收货地址</view>
        <input
          style="background: #f7f7f7"
          class="mt-[10rpx] h-[80rpx] rounded pl-[20rpx]"
          disabled="true"
          :value="
            addressList.length
              ? addressList[0].recvAddress[0] +
                addressList[0].recvAddress[1] +
                addressList[0].recvAddress[2] +
                addressList[0].recvArea
              : '无'
          "
          type="text"
        />
      </view>
    </view>
    <!-- <button
      class="mx-auto mt-10 h-[90rpx] w-[90%] rounded-3xl text-base leading-[90rpx] text-white"
      @click="upUserInfo"
      style="background: #ff9806">
      保存
    </button> -->
  </view>
  <view
    class="fixed bottom-0 flex h-[70px] w-full flex-wrap items-center justify-center bg-white"
  >
    <view
      class="flex h-[40px] w-[94%] items-center justify-center rounded-xl"
      :style="{backgroundColor:subjectColor}"
      @click="upUserInfo"
    >
      <text class="text-base text-white">保存</text>
    </view>
  </view>
</template>
<script setup>
import AppAPI from "@/api/generated__/App.ts";
const userinfo = reactive({});
const addressList = ref([]);
const subjectColor = ref(getApp().globalData.color);
const form = reactive({
  recvName: "",
  recvPhone: "",
  recvArea: "",
});

onShow(() => {
  uni.showShareMenu({
    withShareTicket: true,
    menus: ["shareAppMessage", "shareTimeline"],
  });
  subjectColor.value=getApp().globalData.color
  getUserInfo();
  onGetList();
});

const getUserInfo = async () => {
  const res = await AppAPI.getMarketUser();
  if (res.code == 200) {
    Object.assign(userinfo, res.data);
  }
};
const changeUserName = (e) => {
  userinfo.userName = e.detail.value;
};

function selectFile() {
  uni.chooseImage({
    count: 1,
    success: async function (res) {
      uni.uploadFile({
        url: getApp().globalData.baseUrl + "/app/sellingWare/upload",
        filePath: res.tempFiles[0].path,
        name: "multipartFiles",

        success: async function (resa) {
          userinfo.userAvatar = JSON.parse(resa.data).urls;
          console.log(userinfo.userAvatar);
        },
      });
    },
  });
}
const onGetList = async () => {
  const res = await AppAPI.getUserAddress(form);
  addressList.value = res.data;
  addressList.value.map((item) => {
    item.recvAddress = item.recvAddress.split(",");
  });
};
const upUserInfo = async () => {
  const body = {
    ...userinfo,
  };
  const res = await AppAPI.updateMarketUser(body);
  if (res.code == 200) {
    uni.showToast({
      title: "修改成功",
      icon: "success",
    });
    uni.navigateBack({
      delta: 1,
    });
  }
};
</script>
<style scoped lang="scss">
.bg {
  background: $bgColor;
}
</style>

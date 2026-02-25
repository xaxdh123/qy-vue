<template>
  <view class="bg h-[100vh]">
    <view class="my-menu">
      <view
        class="memu-item mb-2.5 flex h-[100rpx] items-center justify-between bg-white px-[30rpx]"
        @click="toTopup"
      >
        <view class="i-name flex items-center">
          <image v-if="itemList[0]" :src="itemList[0].picUrl" class="mr-[20rpx] h-[50rpx] w-[50rpx]" />
          <text class="text-sm">余额</text>
        </view>
        <view class="flex items-center">
          <text class="text-sm">
            {{ (userinfo?.userAmount / 100).toFixed(2) }}
          </text>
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
      >
        <view class="i-name flex items-center">
          <image v-if="itemList[1]" :src="itemList[1].picUrl" class="mr-[20rpx] h-[50rpx] w-[50rpx]" />
          <text class="text-sm">积分</text>
        </view>
        <view class="flex items-center">
          <text class="text-sm">
            {{ userinfo?.userIntegral }}
          </text>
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
        @click="toBill"
      >
        <view class="i-name flex items-center">
          <image v-if="itemList[2]" :src="itemList[2].picUrl" class="mr-[20rpx] h-[50rpx] w-[50rpx]" />
          <text class="text-sm">账单</text>
        </view>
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
</template>
<script setup>
import AppAPI from "@/api/generated__/App.ts";

onShow(async() => {
  getUserInfo();
 
});
onLoad(async()=>{
  const res = await AppAPI.getPicList({category:['GC-PIC-WDQB']});
  if(res.data['GC-PIC-WDQB']){
    itemList.value=res.data['GC-PIC-WDQB']
  }
})
const userinfo = ref();
const itemList = ref([]);

const getUserInfo = async () => {
  const res = await AppAPI.getMarketUser();
  if (res.code == 200) {
    userinfo.value = res.data;
  }
};
const toBill = () => {
  uni.navigateTo({
    url: "/pages/bill/index",
  });
};
const toTopup = () => {
  uni.navigateTo({
    url: "/pages/topUp/index",
  });
};
</script>
<style scoped lang="scss">
.bg {
  background-color: $bgColor;
}
</style>

<template>
  <view class="bg h-[100vh]">
    <view class="my-menu">
      
      <view
        class="memu-item mb-2.5 flex h-[100rpx] items-center justify-between bg-white px-[30rpx]"
        v-for="(item,index) in userinfo?.userMemberVOList" 
      >
        <view class="i-name flex items-center">
          <img src="@/static/icon/vip.png" class="mr-[20rpx] h-[50rpx] w-[50rpx]" />
          <text class="text-sm">{{ item.memberName }}余额</text>
        </view>
        <view class="flex items-center">
          <text class="text-sm">
            {{ (item.memberLeftAmount / 100).toFixed(2) }}
          </text>
        
        </view>
      </view>
    
     
    </view>
  </view>
</template>
<script setup>
import AppAPI from "@/api/generated__/App.ts";

onShow(async() => {
  getUserInfo();
 
});

const userinfo = ref();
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

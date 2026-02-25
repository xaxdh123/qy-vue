<template>
  <view class="mx-auto">
    <view class="relative flex flex-col items-center pt-[20vh]">
      <image
        v-if="imgList.length"
        class="mb-[50px] h-[240px]"
        mode="aspectFit"
        :src="imgList[0].picUrl" />
      <view class="text-center">
        <view></view>
        <view class="px-12">
          <text
            class="text-[25rpx] tracking-widest text-gray-500"
            v-if="imgList.length">
            {{ imgList[0].value }}
          </text>
        </view>
      </view>
    </view>
    <view class="absolute bottom-[60px] w-full text-center">
      <view>
        <label class="radio">
          <checkbox-group @change="changeBut">
            <checkbox
              :value="agree"
              :checked="agree"
              color="#FF7300"
              style="transform: scale(0.7)" />
            <text class="text-[24rpx]">
              我已阅读并同意
              <text class="text-[#FF7300]" :style="{ color: subjectColor }" @click.stop="toUserAgreement">
                《用户协议》《隐私权政策》
              </text>
            </text>
          </checkbox-group>
        </label>
      </view>
      <button
        class="u-reset-button mb-3 mt-4 flex h-[45px] w-[90%] items-center justify-center rounded-full text-white"
        :style="{ backgroundColor: subjectColor }"
        :disabled="!agree"
        open-type="getPhoneNumber"
        @getphonenumber="getPhoneNumber">
        登录
      </button>
      <text class="text-[26rpx] text-gray-700" @click="back">取消登录</text>
    </view>
    <!-- <uni-popup
      ref="popup"
      type="bottom"
      @maskClick="popup.close()"
      background-color="#fff"
    >
      <view class="h-[150px] bg-white p-4">
        <view class="flex justify-end">请输入邀请信息(选填)</view>
        <view>
          <view
            v-if="distributorList.length > 1"
            :class="{
              'mb-[50rpx] text-sm': true,
              'pointer-events-none': disabled
            }">
            <view>分销商</view>
            <picker
              @change="bindPickerChange"
              :value="index"
              :range="distributorName">
              <view
                style="background: #f7f7f7"
                class="mt-[10rpx] flex h-[80rpx] items-center rounded pl-[20rpx]">
                {{ index !== null ? distributorName[index] : '' }}
              </view>
            </picker>
          </view>
          <view class="mb-[25px] h-[66px]" v-else></view>
          <view class="mb-[50rpx] text-sm">
            <view>邀请码</view>
            <input
              style="background: #f7f7f7"
              class="mt-[10rpx] h-[80rpx] rounded pl-[20rpx]"
              :value="invitation"
              :disabled="disabled"
              type="number"
            />
          </view>
          <view>
            <button @click="close" class="bg-[#ff9806] text-white">确定</button>
          </view>
        </view>
      </view>
    </uni-popup> -->
  </view>
</template>
<script setup>
import { ref, reactive } from "vue";
import AppAPI from "@/api/generated__/App.ts";
onShow(() => {
  subjectColor.value=getApp().globalData.color
});
onLoad(async (option) => {

  const res = await AppAPI.getPicList({category:['GC-PIC-WXXCXDLTP']});
  if(res.data['GC-PIC-WXXCXDLTP']){
    imgList.value=res.data['GC-PIC-WXXCXDLTP']
  }
  await getDistributor();

  if (option.distributorCode) {
    setTimeout(() => {
      disabled.value = true;
      distributorList.value.map((item, i) => {
        if (item.code === option.distributorCode) {
          index.value = i;
        }
      });
    }, 100);
  }
  if (option.inviteCode) {
    invitation.value = option.inviteCode;
  }
  uni.$on('agree',()=>{
    agree.value=true
  })
});
const agree = ref(false);
const invitation = ref("");
const distributorList = ref([]);
const distributorName = ref([]);
const code = ref("");
const popup = ref(null);
const index = ref(0);
const disabled = ref(false);
const imgList=ref([])
const subjectColor = ref(getApp().globalData.color);
async function getPhoneNumber(e) {
  if (!e.detail.code) return;
  code.value = e.detail.code;

  const res = await AppAPI.appLogin({
    code: code.value,
    inviteCode: invitation.value,
  });
  if (res.code == 200) {
    agree.value = false;

    uni.setStorageSync("token", res.data);
    await getUserInfo();
    await setTabbar()
    uni.navigateBack({
      success: function () {
        uni.$emit("token", res.data);
      },
    });
  }
}
const back = () => {
  uni.navigateBack({
    delta: 1,
  });
};
const close = async () => {
  popup.value.close();

  const res = await AppAPI.appLogin({
    code: code.value,
    distributorCode: index.value ? distributorList.value[index.value].code : "",
    inviteCode: invitation.value,
  });
  if (res.code == 200) {
    agree.value = false;
    uni.setStorageSync("token", res.data);
    await getUserInfo();

    uni.navigateBack({
      success: function () {
        uni.$emit("token", res.data);
      },
    });
  }
};
const getUserInfo = async () => {
  const res = await AppAPI.getMarketUser();
  if (res.code == 200) {
    uni.setStorageSync("user", JSON.stringify(res.data));
  }
};
const changeBut = (e) => {
  console.log(e.detail.value);
  if (e.detail.value.length) {
    agree.value = true;
  } else {
    agree.value = false;
  }
};
// function navigateBack() {
//   const pages = getCurrentPages();
//   if (pages.length === 1) {
//     uni.switchTab({
//       url: `/pages/prodList/index`,
//     });
//   } else {
//     uni.navigateBack();
//   }
//   uni.showTabBar();
// }

const getDistributor = async () => {
  const res = await AppAPI.getDistributorList();

  let arr = Object.keys(res.data);
  let array = [];
  arr.map((item) => {
    array.push({
      code: item,
      value: res.data[item],
    });
  });
  distributorName.value = array.map((i) => i.value);
  distributorList.value = array;
};
const bindPickerChange = (e) => {
  index.value = e.detail.value;
};
uni.showShareMenu({
  withShareTicket: true,
  menus: ["shareAppMessage", "shareTimeline"],
});
const setTabbar=async()=>{
  const res = await AppAPI.getPicList({
      category: ['GC-PIC-TARBARTB', 'GC-PIC-TABBARXZTB', 'GC-PIC-XCXZS']
    })
    if(res.data['GC-PIC-TARBARTB']){
      res.data['GC-PIC-TARBARTB'].forEach((item,index)=>{
        if(index<3){
          uni.setTabBarItem({
          index:index,
          iconPath:item.picUrl,
          selectedIconPath:res.data['GC-PIC-TABBARXZTB'][index].picUrl
        })
        }

      })
    }
    if(res.data['GC-PIC-XCXZS']){
      uni.setTabBarStyle ({
        selectedColor:res.data['GC-PIC-XCXZS'][0].value
      })
      const app=getApp()
      app.globalData.color=res.data['GC-PIC-XCXZS'][0].value

    }
}
const toUserAgreement=()=>{
  uni.navigateTo({
    url: '/pages/userAgreement/index'
  })
}
</script>

<template>
  <view class="bg h-[calc(100vh-100rpx)] pb-[100rpx]">
    <!-- 用户信息 -->

    <view
      v-if="isAuthInfo"
      class=" relative w-full bg-white pt-[10vh] text-center " :style="{backgroundColor: subjectColor}"
    >
      <view class="m-auto h-[240rpx] w-[440rpx]" @click="upUserInfo">
        <view
          class="m-auto block h-[120rpx] w-[120rpx] overflow-hidden rounded-full"
          style="box-shadow: 3px 3px 10px rgba(0, 0, 0, 0.2)"
        >
          <image
            :src="userinfo?.userAvatar ? userinfo?.userAvatar : '/static/icon/head.png'"
            class="h-[120rpx] w-[120rpx]"
          />
        </view>
        <view v-if="!userNameFlag" class="mt-[20rpx] flex items-center justify-center">
          <text
            class="inline-block max-w-[300rpx] overflow-hidden text-ellipsis whitespace-nowrap text-base font-bold text-white"
          >
            {{ userinfo?.userName }}
          </text>

          <img src="@/static/icon/update2.png" class="h-[30rpx] w-[30rpx]" />
        </view>
      </view>
    </view>

    <view
      v-if="!isAuthInfo"
      class=" flex items-center justify-center bg-white p-[30rpx] pt-[200rpx] " :style="{backgroundColor: subjectColor}"
    >
      <view class="pr-[30rpx]" @click="toLogin">
        <image src="@/static/icon/head.png" class="h-[60rpx] w-[60rpx]" />
      </view>
      <view @click="toLogin">
        <view class="unlogin border-none p-0 text-left text-base text-white">未登录</view>
        <view class="click-login border-none p-0 text-left text-sm text-white" >
          点击登录账号
        </view>
      </view>
    </view>
    <!-- end 用户信息 -->
    <view class="mt-2.5 flex bg-white py-2">
      <view class="h-[40px] w-1/3 text-center" @click="toTopUp">
        <view class="flex h-[20px] items-center justify-center font-bold">
          {{ userinfo?.userAmount / 100 || 0 }}
        </view>
        <view class="flex h-[20px] items-center justify-center text-xs text-gray-500">
          余额
        </view>
      </view>
      
      <view class="h-[40px] w-1/3 text-center">
        <view class="flex h-[20px] items-center justify-center font-bold">
          {{ userinfo?.userIntegral || 0 }}
        </view>
        <view class="flex h-[20px] items-center justify-center text-xs text-gray-500">
          积分
        </view>
      </view>
      <view class="h-[40px] w-1/3 text-center" @click="toVip">
        <view class="flex h-[20px] items-center justify-center font-bold">
         <img src="@/static/icon/vip.png" class="h-[20px] w-[20px]" />
        </view>
        <view class="flex h-[20px] items-center justify-center text-xs text-gray-500">
          会员
        </view>
      </view>
      <!-- <view class="h-[40px] w-1/3 text-center">
        <view class="flex h-[20px] items-center justify-center font-bold">
          {{ userinfo?.userIntegral }}
        </view>
        <view class="flex h-[20px] items-center justify-center text-xs text-gray-500">
          零钱
        </view>
      </view> -->
    </view>
    <view class="list-cont mt-[20rpx] w-full" style="background: #f7f7f7">
      <!-- 订单状态 -->
      <view class="total-order bg-white">
        <view
          class="flex h-[80rpx] justify-between px-[30rpx] text-base leading-10"
          style="border-bottom: 1px solid #f7f7f7"
        >
          <text style="font-weight: bold">我的订单</text>
          <view
            class="flex items-center"
            style="font-size: 22rpx; color: #80848f"
            data-sts=""
            @click="toOrderListPage"
          >
            <text>查看全部</text>
            <text class="arrowhead" />
          </view>
        </view>

        <view class="flex h-[160rpx] items-center justify-around text-xs">
          <view
            class="items relative flex flex-col items-center"
            data-sts="1"
            @click="toOrderListPage"
          >
            <image v-if="orderList[0]" :src="orderList[0].picUrl" class="mb-[20rpx] h-[50rpx] w-[50rpx]" />
            <view v-else class="mb-[20rpx] h-[70rpx] w-[70rpx] bg-white"></view>
            <text>待付款</text>
            <text
              v-if="userinfo?.toBePaidCount > 0"
              class="absolute right-[-12rpx] top-[-15rpx] block min-w-[30rpx] p-0.5 text-center text-white"
              style="font-size: 10px; border-radius: 50rpx; background: #eb2444"
            >
              {{ userinfo?.toBePaidCount }}
            </text>
          </view>
          <view
            class="relative flex flex-col items-center"
            data-sts="2"
            @click="toOrderListPage"
          >
            <image v-if="orderList[1]" :src="orderList[1].picUrl" class="mb-[20rpx] h-[50rpx] w-[50rpx]" />
            <view v-else class="mb-[20rpx] h-[70rpx] w-[70rpx] bg-white"></view>
            <text>待生产</text>
            <text
              v-if="userinfo?.toBeProducedCount > 0"
              class="absolute right-[-12rpx] top-[-15rpx] block min-w-[30rpx] p-0.5 text-center text-white"
              style="font-size: 10px; border-radius: 50rpx; background: #eb2444"
            >
              {{ userinfo?.toBeProducedCount }}
            </text>
          </view>
          <view
            class="relative flex flex-col items-center"
            data-sts="3"
            @click="toOrderListPage"
          >
            <image v-if="orderList[2]" :src="orderList[2].picUrl" class="mb-[20rpx] h-[50rpx] w-[50rpx]" />
            <view v-else class="mb-[20rpx] h-[70rpx] w-[70rpx] bg-white"></view>
            <text>生产中</text>
            <text
              v-if="userinfo?.inProductionCount > 0"
              class="absolute right-[-12rpx] top-[-15rpx] block min-w-[30rpx] p-0.5 text-center text-white"
              style="font-size: 10px; border-radius: 50rpx; background: #eb2444"
            >
              {{ userinfo?.inProductionCount }}
            </text>
          </view>
          <view
            class="relative flex flex-col items-center"
            data-sts="4"
            @click="toOrderListPage"
          >
            <image v-if="orderList[3]" :src="orderList[3].picUrl" class="mb-[20rpx] h-[50rpx] w-[50rpx]" />
            <view v-else class="mb-[20rpx] h-[70rpx] w-[70rpx] bg-white"></view>
            <text>待收货</text>
            <text
              v-if="userinfo?.shippedCount > 0"
              class="absolute right-[-12rpx] top-[-15rpx] block min-w-[30rpx] p-0.5 text-center text-white"
              style="font-size: 10px; border-radius: 50rpx; background: #eb2444"
            >
              {{ userinfo?.shippedCount }}
            </text>
          </view>
          <view
            class="relative flex flex-col items-center"
            data-sts="7"
            @click="toOrderListPage"
          >
            <image
              v-if="orderList[4]"
              :src="orderList[4].picUrl"
              class="mb-[20rpx] h-[50rpx] w-[50rpx]"
            />
            <view v-else class="mb-[20rpx] h-[50rpx] w-[50rpx] bg-white"></view>
            <text>售后处理中</text>
            <text
              v-if="userinfo?.afterSaleCount > 0"
              class="absolute right-[-12rpx] top-[-15rpx] block min-w-[30rpx] p-0.5 text-center text-white"
              style="font-size: 10px; border-radius: 50rpx; background: #eb2444"
            >
              {{ userinfo?.afterSaleCount }}
            </text>
          </view>
        </view>
      </view>

      <!--end 订单状态 -->

      <view class="my-menu mt-[20rpx] bg-white">
        <view
          class="memu-item flex h-[100rpx] items-center justify-between px-[30rpx]"
          style="border-top: 2rpx solid #f7f7f7"
          @click="toAddressList"
        >
          <view class="i-name flex items-center">
            <image v-if="itemList[0]" :src="itemList[0].picUrl" class="mr-[20rpx] h-[50rpx] w-[50rpx]" />
            <text class="text-sm">收货地址</text>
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
        <view
          class="memu-item flex h-[100rpx] items-center justify-between px-[30rpx]"
          style="border-top: 2rpx solid #f7f7f7"
          @click="toMy"
        >
          <view class="i-name flex items-center">
            <image v-if="itemList[1]" :src="itemList[1].picUrl" class="mr-[20rpx] h-[50rpx] w-[50rpx]" />
            <text class="text-sm">我的钱包</text>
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
        <view
          class="memu-item flex h-[100rpx] items-center justify-between px-[30rpx]"
          style="border-top: 2rpx solid #f7f7f7"
          @click="toPayword"
        >
          <view class="i-name flex items-center">
            <image v-if="itemList[2]" :src="itemList[2].picUrl" class="mr-[20rpx] h-[50rpx] w-[50rpx]" />
            <text class="text-sm">支付密码</text>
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
        <view
          class="memu-item flex h-[100rpx] items-center justify-between px-[30rpx]"
          style="border-top: 2rpx solid #f7f7f7"
          @click="contactUs"
        >
          <view class="i-name flex items-center">
            <image v-if="itemList[3]" :src="itemList[3].picUrl" class="mr-[20rpx] h-[50rpx] w-[50rpx]" />
            <text class="text-sm">联系我们</text>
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
        <button
          class="memu-item kef flex h-[100rpx] items-center justify-between bg-white px-[30rpx]"
          style="border-top: 2rpx solid #f7f7f7"
          @click="service"
          open-type="contact"
        >
          <view class="i-name flex items-center">
            <image v-if="itemList[4]" :src="itemList[4].picUrl" class="mr-[20rpx] h-[50rpx] w-[50rpx]" />
            <text class="text-xs">客服</text>
          </view>
          <view
            class="arrowhead ml-[10rpx] h-[15rpx] w-[15rpx]"
            style="
              border-top: 2rpx solid #999;
              border-right: 2rpx solid #999;
              transform: rotate(45deg);
            "
          />
        </button>
        <!-- <uni-file-picker
          limit="1"
          file-mediatype="all"
          :auto-upload="false"
          @select="uploadFile"
          return-type="object"
        ></uni-file-picker> -->
      </view>
      <!--end 列表项 -->

      <view
        v-if="isAuthInfo"
        class="log-out mt-[50rpx] p-[20rpx] text-center"
        @click="logout"
      >
        <view
          class="log-out m-auto flex h-[80rpx] w-full items-center justify-center rounded-2xl text-white"
         :style="{backgroundColor: subjectColor}"
        >
          <text>退出登录</text>
        </view>
      </view>
    </view>
  </view>
  <message
    :show="show"
    :phone="userinfo.userPhone"
    :autoCountdown="false"
    :len="5"
    @closeClick="show = false"
    @confirmClick="sendCode"
    @change="sendCode"
    @send="send"
  ></message>
</template>

<script setup>
import AppAPI from "@/api/generated__/App.ts";
import message from "@/components/message/index.vue";
const isAuthInfo = ref(false);
let userinfo = reactive({});
const userNameFlag = ref(false);
const userName = ref("");
const imageValue = ref();
const code = ref("");
const popup = ref();
const loading = ref(false);
const timeFlag = ref(true);
const num = ref(59);
const show = ref(false);
const subjectColor=ref('')
const itemList=ref([])
const orderList=ref([])

/**
 * 生命周期函数--监听页面显示
 */
onShow(async() => {


  
  uni.showShareMenu({
    withShareTicket: true,
    menus: ["shareAppMessage", "shareTimeline"],
  });
  const res = await AppAPI.getPicList({category:['GC-PIC-XCXZS','GC-PIC-DDZT','GC-PIC-GNTB']});
  if(res.data['GC-PIC-XCXZS']){
    getApp().globalData.color=res.data['GC-PIC-XCXZS'][0].value
    subjectColor.value=res.data['GC-PIC-XCXZS'][0].value
  }
  if(res.data['GC-PIC-DDZT']){
    orderList.value=res.data['GC-PIC-DDZT']
  }
  if(res.data['GC-PIC-GNTB']){
    itemList.value=res.data['GC-PIC-GNTB']
  }
  getUserInfo();
});

const getUserInfo = async () => {
  const res = await AppAPI.getMarketUser();
  if (res.code == 200) {
    let arr = Object.keys(userinfo);
    arr.map((item) => {
      userinfo[item] = "";
    });
    Object.assign(userinfo, res.data);
    uni.setStorageSync("user", JSON.stringify(res.data));
    isAuthInfo.value = true;
  }
};

const toAddressList = () => {
  uni.navigateTo({
    url: "/pages/address/index",
  });
};

const toOrderListPage = (e) => {
  const sts = e.currentTarget.dataset.sts;
  uni.navigateTo({
    url: "/pages/orderList/index?sts=" + sts,
  });
};

/**
 * 去登陆
 */
const toLogin = () => {
  uni.navigateTo({
    url: "/pages/login/index",
  });
};

/**
 * 退出登录
 */
const logout = async () => {
  uni.showModal({
    title: "提示",
    content: "确定要退出登录吗?",
    success: async function (res) {
      if (res.confirm) {
        const res = await AppAPI.logout();
        uni.removeStorageSync("token");
        uni.removeStorageSync("user");

        uni.showToast({
          title: "退出成功",
          icon: "none",
        });
        userinfo = {};
        isAuthInfo.value = false;
      }
    },
  });
};
function upUserInfo() {
  uni.navigateTo({
    url: "/pages/editUserInfo/index",
  });
}
const upUserName = async () => {
  const body = {
    ...userinfo,
    userName: userName.value,
  };
  const res = await AppAPI.updateMarketUser(body);
  if (res.code == 200) {
    userNameFlag.value = false;
    getUserInfo();
    uni.showToast({
      title: "修改用户名成功",
      icon: "success",
    });
  }
};
const changeUserName = (e) => {
  userName.value = e.detail.value;
};
const contactUs = () => {
  uni.showModal({
    title: "联系我们",
    content: "15867709285",
    confirmText: "拨打电话",
    success: function (res) {
      if (res.confirm) {
        uni.makePhoneCall({
          phoneNumber: "15867709285",
        });
      }
    },
  });
};
const toTopUp = () => {
  uni.navigateTo({
    url: "/pages/topUp/index",
  });
};
const toVip = () => {
  if(!userinfo?.userMemberVOList){
    uni.showModal({
      title: "会员",
      content: "请先购买会员",
      success: (e) => {
        if (e.confirm) {
          uni.navigateTo({ url: "/pages/topUp/index" });
        }
      },
    });
    return
  }
  uni.navigateTo({
    url: "/pages/vipData/index",
  });
};
const toMy = () => {
  uni.navigateTo({
    url: "/pages/myLoose/index",
  });
};
const toPayword = () => {
  // popup.value.open();
  // show.value = true;
  if (userinfo.password === "") {
    uni.showModal({
      title: "还未设支付密码，是否前往设置",
      success: (e) => {
        if (e.confirm) {
          uni.navigateTo({ url: "/pages/shortMessage/index" });
        }
      },
    });
  } else {
    uni.navigateTo({ url: "/pages/rememberPassword/index" });
  }
};
const reset = () => {
  code.value = "";
  // popup.value.close();
  show.value = false;
};
const sendCode = async (code) => {
  console.log(code);
  const res = await AppAPI.validateSmsCode({ code: code.code });
  if (res.code === 200) {
    // popup.value.close();
    show.value = false;
    code.value = "";
    uni.navigateTo({
      url: "/pages/payword/index",
    });
  }
};
const send = async () => {
  try {
    const res = await AppAPI.sendPasswordSms({
      userPhone: userinfo.userPhone,
    });
    timeFlag.value = false;
    if (res.code == 200) {
      uni.showToast({ title: "验证码发送成功", icon: "success" });
    }
    const time = setInterval(() => {
      num.value -= 1;
      if (num.value == 0) {
        clearInterval(time);
        timeFlag.value = true;
        num.value = 59;
      }
    }, 1000);
  } catch (e) {}
};
// const uploadFile = (file) => {
//   console.log(file);
//   const filePath = file.tempFiles[0].file;

//   uni.uploadFile({
//     url: getApp().globalData.baseUrl + "/app/sellingWare/uploa",
//     filePath: filePath,
//     name: "file",
//     success: (res) => {
//       if (res.statusCode === 200) {
//         uni.showToast({
//           title: "上传成功",
//           icon: "success",
//         });
//       } else {
//         uni.showToast({
//           title: "上传失败",
//           icon: "none",
//         });
//       }
//     },
//     fail: (err) => {
//       console.error(err);
//       uni.showToast({
//         title: "上传出错",
//         icon: "none",
//       });
//     },
//   });
// };
</script>
<style lang="scss" scoped>
button.memu-btn.memu-item {
  background-color: #fff;
  &:after {
    border: 0;
  }
}
.input {
  border: 1px solid #999;
}
.kef {
  &::after {
    border: none;
  }
}
.bg {
  background-color: $bgColor;
}
.wrapper {
  background-image: url("data:image/png;base64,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");
}
</style>

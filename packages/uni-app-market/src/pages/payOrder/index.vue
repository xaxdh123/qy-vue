<template>
  <view>
    <view class=" h-[300rpx] px-[30rpx] pt-[110rpx]" :style="{backgroundColor:subjectColor}">
      <view class="relative">
        <view class="absolute left-2 top-[6rpx] h-full w-[50rpx]" @click="back">
          <img
            class="h-[26rpx] w-[16rpx] cursor-pointer"
            src="@/static/icon/left.png"
            alt=""
          />
        </view>
        <view class="mx-auto h-[44rpx] w-[128rpx] text-base font-bold text-black">
          支付订单
        </view>
      </view>
      <view class="mt-[50rpx] flex items-baseline justify-center text-black">
        <text class="text-xs">￥</text>
        <text class="text-base font-bold" v-if="isVIP&&payWay=='zfb'&&orderDetail?.orderMemberPayAmount">
          {{ orderDetail?.orderMemberPayAmount / 100 || "" }}
        </text>
        <text class="text-base font-bold" v-else>
          {{ orderDetail?.orderAdvancePayAmount / 100 || "" }}
        </text>
      </view>
      <view class="mt-[10rpx] flex justify-center text-center text-xs">
        <text
          v-if="Timeout"
          class="h-[62rpx] w-[312rpx] rounded-lg"
          style="background: rgba(255, 255, 255, 0.5); line-height: 62rpx"
        >
          {{ `剩余支付时间：${time.hours}:${time.minutes}:${time.seconds}` }}
        </text>
        <text
          v-else
          class="h-[62rpx] w-[312rpx] rounded-lg text-red-500"
          style="background: rgba(255, 255, 255, 0.5); line-height: 62rpx"
        >
          {{ "支付已超时请重新下单" }}
        </text>
      </view>
    </view>
    <view
      style="border-radius: 20px 20px 0 0"
      class="bg-white pl-[30rpx] pr-[100rpx] pt-[50rpx]"
    >
      <view class="text-sm font-bold">选择支付方式</view>
      <!-- <view class="mt-[68rpx] flex items-center justify-between">
        <view class="flex items-center">
          <img class="h-[58rpx] w-[58rpx]" src="@/static/icon/zfb.png" alt="" />
          <view class="ml-[34rpx]">
            <view class="text-sm font-bold text-black">支付宝</view>
            <view class="text-xs" style="color: #d0d0d0">支付宝安全支付</view>
          </view>
        </view>

        <checkbox-group @change="selectPayWay">
          <checkbox value="zfb" :checked="zfbFlag" />
        </checkbox-group>
      </view> -->
      <view class="mt-[68rpx] flex items-center justify-between" @click="select('wx')">
        <view class="flex items-center">
          <img class="h-[58rpx] w-[58rpx]" src="@/static/icon/wx.png" alt="" />
          <view class="ml-[34rpx]">
            <view class="text-sm font-bold text-black">微信</view>
            <view class="text-xs" :style="{color:subjectColor}">
              亿万用户的选择，更快更安全
            </view>
          </view>
        </view>

        <radio-group @change="selectPayWay">
          <radio
            value="wx"
            :checked="wxFlag"
            :color="subjectColor"
            style="transform: scale(0.7)"
          />
        </radio-group>
      </view>
      <view class="mt-[68rpx] flex items-center justify-between" @click="select('zfb')">
        <view class="flex items-center">
          <img
            class="h-[58rpx] w-[58rpx]"
            :src="logo"
            alt=""
          />
          <view class="ml-[34rpx]">
            <view class="text-sm font-bold text-black" v-if="isVIP&&vipData?.memberBalance">
              {{ vipData?.memberBalance / 100 || 0 }}
            </view>
            <view class="text-sm font-bold text-black" v-else>
              账户余额:{{ userinfo?.userAmount / 100 || 0 }}
            </view>
            <view class="text-xs" :style="{color:subjectColor}">
              亿万用户的选择，更快更安全
            </view>
          </view>
        </view>

        <radio-group @change="selectPayWay">
          <radio
            value="zfb"
            :checked="zfbFlag"
            :color="subjectColor"
            style="transform: scale(0.7)"
          />
        </radio-group>
      </view>
      <!-- <view class="mt-[68rpx] flex items-center justify-between">
        <view class="flex items-center">
          <img class="h-[58rpx] w-[58rpx]" src="@/static/icon/zfb.png" alt="" />
          <view class="ml-[34rpx]">
            <view class="text-sm font-bold text-black">支付宝</view>
            <view class="text-xs" style="color: #d0d0d0">支付宝安全支付</view>
          </view>
        </view>

        <checkbox-group @change="selectPayWay">
          <checkbox value="zfb" :checked="zfbFlag" />
        </checkbox-group>
      </view> -->
      <view class="fixed bottom-0 flex h-[70px] justify-center">
        <button
          class="h-[96rpx] w-[690rpx] rounded-3xl text-white"
          :style="{backgroundColor:subjectColor}"
          :disabled="payWay === '' || !Timeout"
          @click="pay"
        >
          确认支付
        </button>
      </view>
    </view>
  </view>
  <!-- <uni-popup
    ref="popup"
    type="bottom"
    @maskClick="
      () => {
        password = '';
        popup.close();
      }
    "
    background-color="#fff"
  >
    <view class="mx-auto h-[500rpx] w-[750rpx] rounded-t-[20rpx] bg-white">
      <view class="p-[40rpx]">
        <view class="mb-[40rpx] text-center text-[32rpx] font-bold">
          请输入支付密码
        </view>
        <view class="mb-[60rpx] flex items-center justify-center">
          <view
            class="flex h-[100rpx] w-[600rpx] items-center justify-between rounded-[10rpx] bg-[#f7f7f7] px-[40rpx]"
          >
            <view
              v-for="i in 6"
              :key="i"
              class="h-[40rpx] w-[40rpx] rounded-full"
              :class="password.length >= i ? 'bg-black' : 'bg-[#e5e5e5]'"
            ></view>
          </view>
        </view>
        <view class="grid grid-cols-3 gap-[20rpx]">
          <button
            v-for="num in [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0]"
            :key="num"
            class="flex h-[100rpx] items-center justify-center rounded-[10rpx] bg-[#f7f7f7] text-[36rpx]"
            @click="handleNumClick(num)"
            :disabled="num === ''"
          >
            {{ num }}
          </button>
          <button
            class="flex h-[100rpx] items-center justify-center rounded-[10rpx] bg-[#f7f7f7] text-[36rpx]"
            @click="handleDelete"
          >
            <image src="@/static/icon/delete.png" class="h-[50rpx] w-[50rpx]" />
          </button>
        </view>
      </view>
    </view>
  </uni-popup> -->
  <Paykey
    v-if="showKeyBoard"
    title="安全键盘"
    @success="close"
    @close="showKeyBoard = false"
    @password="toMessage"
  ></Paykey>
</template>
<script setup>
import AppAPI from "@/api/generated__/App.ts";
import Paykey from "@/components/mi-payKeyboard/mi-payKeyboard.vue";
import message from "@/components/message/index.vue";
onLoad(async (option) => {
  uni.showShareMenu({
    withShareTicket: true,
    menus: ["shareAppMessage", "shareTimeline"],
  });
  const res1=await AppAPI.getPicList({category:['GC-PIC-WXXCXDLTP']})
  if(res1.data['GC-PIC-WXXCXDLTP']){
    logo.value=res1.data['GC-PIC-WXXCXDLTP'][0].picUrl
  }
  getUserInfo();
  
  const res = await AppAPI.getOrderMainDetails({
    systemOrderNo: option.order,
  });
  await getDiscountPrice(res.data.orderAdvancePayAmount)
  
  orderDetail.value = res.data;
  let data = res.data;
  if (data.systemOrderStatus === 1) {
    await getTime(option.order);
  } else if (data.systemOrderStatus === 6) {
    uni.showToast({
      title: "订单已取消请重新下单",
      icon: "error",
    });
    uni.navigateBack({
      delta: 1,
      success: function () {
        uni.$emit("order", data.systemOrderStatus);
      },
    });
    Timeout.value = false;
  } else {
    uni.showToast({
      title: `订单已支付`,
      icon: "success",
    });
    uni.navigateBack({
      delta: 1,
      success: function () {
        uni.$emit("order", data.systemOrderStatus);
      },
    });
    Timeout.value = false;
  }
  uni.$on("payword", () => {
    getUserInfo();
  });
  //   if (val) {
  //     orderDetail.value = data;
  //   } else {
  //     if (data.systemOrderStatus > 2) {
  //       clearInterval(rollPoling);
  //       dialogFlag.value = false;
  //     }
  //   }
});
onShow(()=>{
  subjectColor.value=getApp().globalData.color
})
const orderDetail = ref();
let rollPoling = "";
let countTime = "";
const endTime = ref();
const Timeout = ref(true);
const payWay = ref("wx");
const zfbFlag = ref(false);
const wxFlag = ref(true);
const formRef = ref(null);
const userinfo = ref({ userPhone: "" });
const password = ref("");
const popup = ref();
const code = ref("");
const popup2 = ref();
const loading = ref(false);
const timeFlag = ref(true);
const num = ref(59);
const showKeyBoard = ref(false);
const show = ref(false);
const isVIP = ref(false);
const logo=ref('')
const vipData=ref({})
const subjectColor = ref(getApp().globalData.color);
const time = ref({
  minutes: 0,
  seconds: 0,
  hours: 0,
});
const back = () => {
  uni.navigateBack({ delat: 1 });
};
function calculateCountdown(targetTime) {
  // 将传入的目标时间转换为日期对象
  const targetDate = new Date(targetTime);

  // 获取当前时间
  const currentDate = new Date();

  // 计算时间差（毫秒）
  const timeDifference = targetDate - currentDate;

  // 确保时间差为正值
  if (timeDifference > 0) {
    // 计算秒数、分钟数、小时数和天数
    let seconds = Math.floor((timeDifference / 1000) % 60);
    let minutes = Math.floor((timeDifference / 1000 / 60) % 60);
    let hours = Math.floor((timeDifference / (1000 * 60 * 60)) % 24);

    if (minutes < 10) {
      minutes = `0${minutes}`;
    }
    if (seconds < 10) {
      seconds = `0${seconds}`;
    }
    if (hours < 10) {
      hours = `0${hours}`;
    }
    return {
      hours,
      minutes,
      seconds,
    };
  } else {
    // 如果目标时间已经过去，返回零时间
    Timeout.value = false;
    clearInterval(countTime);
    return {
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }
}
const getUserInfo = async () => {
  const res = await AppAPI.getMarketUser();
  if (res.code == 200) {
    userinfo.value = res.data;
  }
};
const getTime = async (val) => {
  const res = await AppAPI.getOrderOutTime({
    systemOrderNo: val,
    orderEnum: "PAY_OVER_TIME",
  });

  if (res.code == 200) {
    endTime.value = res.data;
    time.value = calculateCountdown(endTime.value);
    countTime = setInterval(() => {
      time.value = calculateCountdown(endTime.value);
    }, 1000);
  } else {
    // uni.redirectTo({ url: '/pages/', query: { code: route.query.code } })
  }
};
function selectPayWay(e) {
  console.log(e.detail);
  if (e.detail.value.length) {
    payWay.value = e.detail.value;
    if (payWay.value == "zfb") {
      zfbFlag.value = true;
      wxFlag.value = false;
    } else {
      zfbFlag.value = false;
      wxFlag.value = true;
    }
  } else {
    payWay.value = "";
    zfbFlag.value = false;
    wxFlag.value = false;
  }
  console.log(wxFlag.value);
}
const wxPay = async () => {
  const res = await AppAPI.saveOrderPay({
    sysOrderNo: orderDetail.value.systemOrderNo,
    payChannel: 2,
    settlementType: 0,
  });
  if (res.code === 406) {
    uni.login({
      success: async function (resa) {
        const { data } = await AppAPI.setUserAppPayOpenId({ code: resa.code });
        wxPay();
      },
    });
  } else if (res.code === 200) {
    const obj = JSON.parse(res.data);
    uni.requestPayment({
      ...obj,
      success: function (resa) {
        uni.redirectTo({ url: "/pages/orderList/index?sts=2" });
      },
      fail: function (e) {
        uni.redirectTo({ url: "/pages/orderList/index?sts=1" });
      },
    });
  }
};
function debounce(func, wait) {
  let timeout;
  return function (...args) {
    const context = this;
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(context, args), wait);
  };
}
const pay = debounce(async () => {
  if (payWay.value === "wx") {
    wxPay();
  } else {
    if (userinfo.value.password === "") {
      uni.showModal({
        title: "还未设支付密码，是否设置支付密码",
        success: (e) => {
          if (e.confirm) {
            uni.navigateTo({ url: "/pages/shortMessage/index" });
          }
        },
      });
    } else {
      console.log(111);
      showKeyBoard.value = true;
    }
  }
}, 500);
const select = (val) => {
  if (val === "wx") {
    wxFlag.value = true;
    zfbFlag.value = false;
    payWay.value = val;
  } else {
    wxFlag.value = false;
    zfbFlag.value = true;
    payWay.value = val;
  }
};
const close = async (val) => {
  showKeyBoard.value = false;
  uni.showLoading();
  const ress = await AppAPI.checkAccountPay({ password: val });
  if (ress.code === 200) {
    const res = await AppAPI.saveOrderPay({
      sysOrderNo: orderDetail.value.systemOrderNo,
      payChannel: 3,
      settlementType: 0,
    });

    if (res.code === 200) {
      uni.showToast({
        title: `支付${orderDetail.value.orderAdvancePayAmount / 100}成功`,
        icon: "success",
        success: function () {
          uni.showLoading();
          setTimeout(() => {
            uni.redirectTo({ url: "/pages/orderList/index?sts=2" });
            uni.hideLoading();
          }, 300);
        },
      });
    }
  } else {
    uni.hideLoading();
  }
};
const reset = () => {
  code.value = "";
  popup2.value.close();
};
const sendCode = async (val) => {
  const res = await AppAPI.validateSmsCode({ code: val.code });
  if (res.code === 200) {
    show.value = false;
    uni.navigateTo({
      url: "/pages/payword/index",
    });
  }
};
const send = async () => {
  try {
    const res = await AppAPI.sendPasswordSms({
      userPhone: userinfo.value.userPhone,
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
const toMessage = () => {
  showKeyBoard.value = false;
  uni.navigateTo({ url: "/pages/shortMessage/index" });
};
const getDiscountPrice=async(val)=>{
 
 const res=await AppAPI.getMemberAmount({orderAmount:val})
 if(res.code==200){
   if(res.data){
     isVIP.value=true
     payWay.value="zfb"
    zfbFlag.value=true
    wxFlag.value=false
    vipData.value=res.data
 
   }else{
     isVIP.value=false
  
   }
 
}}
</script>
<style scoped lang="scss">
.top {
  background: linear-gradient(#f6c618, $bgColor);
}
</style>

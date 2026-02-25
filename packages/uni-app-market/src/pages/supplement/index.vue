<template>
  <view>
    <view class="top h-[300rpx] px-[30rpx] pt-[110rpx]" :style="{backgroundColor:subjectColor}">
      <view class="relative">
        <view class="absolute left-2 top-[6rpx] h-full w-[50rpx]" @click="back">
          <img
            class="h-[26rpx] w-[16rpx] cursor-pointer"
            src="@/static/icon/left.png"
            alt="" />
        </view>
        <view
          class="mx-auto h-[44rpx] w-[128rpx] text-base font-bold text-black">
          支付补款
        </view>
      </view>
      <view class="mt-[50rpx] flex items-baseline justify-center text-black">
        <text class="text-xs">￥</text>
        <text class="text-base font-bold">
          {{ orderDetail?.dealAmount / 100 }}
        </text>
      </view>
      <view class="mt-[10rpx] flex justify-center text-center text-xs">
        <text
          v-if="Timeout"
          class="h-[62rpx] w-[312rpx] rounded-lg"
          style="background: rgba(255, 255, 255, 0.5); line-height: 62rpx">
          {{ `剩余支付时间：${time.hours}:${time.minutes}:${time.seconds}` }}
        </text>
        <text
          v-else
          class="h-[62rpx] w-[312rpx] rounded-lg text-red-500"
          style="background: rgba(255, 255, 255, 0.5); line-height: 62rpx">
          {{ '支付已超时请重新下单' }}
        </text>
      </view>
    </view>
    <view
      style="border-radius: 20px 20px 0 0"
      class="bg-white pl-[30rpx] pr-[100rpx] pt-[50rpx]">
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
      <view
        class="mt-[68rpx] flex items-center justify-between"
        @click="select('zfb')">
        <view class="flex items-center">
          <img class="h-[58rpx] w-[58rpx]" src="@/static/icon/wx.png" alt="" />
          <view class="ml-[34rpx]">
            <view class="text-sm font-bold text-black">微信</view>
            <view class="text-xs" style="color: #d0d0d0">
              亿万用户的选择，更快更安全
            </view>
          </view>
        </view>

        <radio-group @change="selectPayWay">
          <radio
            value="wx"
            :checked="wxFlag"
            :color="subjectColor"
            style="transform: scale(0.7)" />
        </radio-group>
      </view>
      <view
        class="mt-[68rpx] flex items-center justify-between"
        @click="select('zfb')">
        <view class="flex items-center">
          <img
            class="h-[58rpx] w-[58rpx]"
            :src="logo"
            alt="" />
          <view class="ml-[34rpx]">
            <view class="text-sm font-bold text-black">
              账户余额:{{ userinfo?.userAmount / 100 || 0 }}
            </view>
            <view class="text-xs" style="color: #d0d0d0">
              亿万用户的选择，更快更安全
            </view>
          </view>
        </view>

        <radio-group @change="selectPayWay">
          <radio
            value="zfb"
            :checked="zfbFlag"
            :color="subjectColor"
            style="transform: scale(0.7)" />
        </radio-group>
      </view>
      <!-- <view class="mt-[68rpx] flex items-center justify-between" @click="select('zfb')">
        <view class="flex items-center">
          <img
            class="h-[58rpx] w-[58rpx]"
            src="@/static/img/起印logo/png/logo2.png"
            alt=""
          />
          <view class="ml-[34rpx]">
            <view class="text-sm font-bold text-black">账户余额</view>
            <view class="text-xs" style="color: #d0d0d0">
              亿万用户的选择，更快更安全
            </view>
          </view>
        </view>

        <radio-group @change="selectPayWay">
          <radio
            value="zfb"
            :checked="zfbFlag"
            color="#ff9806"
            style="transform: scale(0.7)"
          />
        </radio-group>
      </view> -->
      <view class="fixed bottom-0 flex h-[70px] justify-center">
        <button
          class="h-[96rpx] w-[690rpx] rounded-3xl text-white"
          style="background: #ff9806"
          :disabled="payWay === '' || !Timeout"
          @click="pay">
          确认支付
        </button>
      </view>
    </view>
  </view>
  <!-- <uni-popup ref="popup" type="center" @maskClick="popup.close()" background-color="#fff">
    <view class="h-[150px] w-[650rpx] bg-white p-4">
      <view>
        <view class="mb-[50rpx] text-sm">
          <view>支付密码</view>
          <input
            style="background: #f7f7f7"
            class="mt-[10rpx] h-[80rpx] rounded pl-[20rpx]"
            v-model="password"
            type="number"
            focus
            maxlength="6"
            password
          />
        </view>
        <view>
          <button @click="close" class="bg-[#ff9806] text-white">确定</button>
        </view>
      </view>
    </view>
  </uni-popup> -->
  <Paykey
    v-if="showKeyBoard"
    title="安全键盘"
    @success="close"
    @close="showKeyBoard = false"
    @password="toMessage"></Paykey>
</template>
<script setup>
import AppAPI from '@/api/generated__/App.ts'
import Paykey from '@/components/mi-payKeyboard/mi-payKeyboard.vue'
onLoad(async (option) => {
  uni.showShareMenu({
    withShareTicket: true,
    menus: ['shareAppMessage', 'shareTimeline']
  })
  const res1=await AppAPI.getPicList({category:['GC-PIC-WXXCXDLTP']})
  if(res1.data['GC-PIC-WXXCXDLTP']){
    logo.value=res1.data['GC-PIC-WXXCXDLTP'][0].picUrl
  }
  getRefund(option.order)
  getUserInfo()
  // const res = await AppAPI.getOrderMainDetails({
  //   systemOrderNo: option.order,
  // });
  // orderDetail.value = res.data;
  // let data = res.data;
  // if (data.systemOrderStatus == 2) {
  //   uni.showToast({
  //     title: `订单已支付`,
  //     icon: "success",
  //   });
  //   Timeout.value = false;
  // } else if (data.systemOrderStatus == 6) {
  //   uni.showToast({
  //     title: "订单已取消请重新下单",
  //     icon: "error",
  //   });
  //   Timeout.value = false;
  // } else {
  //   await getTime(option.order);
  // }
  //   if (val) {
  //     orderDetail.value = data;
  //   } else {
  //     if (data.systemOrderStatus > 2) {
  //       clearInterval(rollPoling);
  //       dialogFlag.value = false;
  //     }
  //   }
  uni.$on('payword', () => {
    getUserInfo()
  })
})
const getRefund = async (val) => {
  uni.showLoading()
  try {
    const res = await AppAPI.getDealMore({
      afterSaleOrderNo: val
    })

    if (res.code == 200) {
      orderDetail.value = res.data
      endTime.value = res.data.payEndTime

      countTime = setInterval(() => {
        time.value = calculateCountdown(endTime.value)
      }, 1000)
    }

    uni.hideLoading()
  } catch (e) {
    uni.hideLoading()
  }
}
onShow(()=>{
  subjectColor.value=getApp().globalData.color
})
const orderDetail = ref({})
let rollPoling = ''
let countTime = ''
const endTime = ref()
const Timeout = ref(true)
const payWay = ref('wx')
const zfbFlag = ref(false)
const wxFlag = ref(true)
const userinfo = ref({ userPhone: '' })
const password = ref('')
const show = ref(false)
const code = ref('')
const popup2 = ref()
const loading = ref(false)
const timeFlag = ref(true)
const num = ref(59)
const showKeyBoard = ref(false)
const subjectColor = ref(getApp().globalData.color);
const logo=ref('')
const time = ref({
  minutes: 0,
  seconds: 0,
  hours: 0
})

function calculateCountdown(targetTime) {
  // 将传入的目标时间转换为日期对象
  const targetDate = new Date(targetTime)

  // 获取当前时间
  const currentDate = new Date()

  // 计算时间差（毫秒）
  const timeDifference = targetDate - currentDate

  // 确保时间差为正值
  if (timeDifference > 0) {
    // 计算秒数、分钟数、小时数和天数
    let seconds = Math.floor((timeDifference / 1000) % 60)
    let minutes = Math.floor((timeDifference / 1000 / 60) % 60)
    let hours = Math.floor((timeDifference / (1000 * 60 * 60)) % 24)

    if (minutes < 10) {
      minutes = `0${minutes}`
    }
    if (seconds < 10) {
      seconds = `0${seconds}`
    }
    if (hours < 10) {
      hours = `0${hours}`
    }
    return {
      hours,
      minutes,
      seconds
    }
  } else {
    // 如果目标时间已经过去，返回零时间
    Timeout.value = false
    clearInterval(countTime)
    uni.navigateBack({
      delta: 1,
      success: function () {
        uni.$emit('after')
      }
    })
    return {
      hours: 0,
      minutes: 0,
      seconds: 0
    }
  }
}
const getTime = async (val) => {
  const res = await AppAPI.getOrderOutTime({
    systemOrderNo: val,
    orderEnum: 'PAY_OVER_TIME'
  })

  if (res.code == 200) {
    endTime.value = res.data
    time.value = calculateCountdown(endTime.value)
    countTime = setInterval(() => {
      time.value = calculateCountdown(endTime.value)
    }, 1000)
  } else {
    // uni.redirectTo({ url: '/pages/', query: { code: route.query.code } })
  }
}
function selectPayWay(e) {
  if (e.detail.value.length) {
    payWay.value = e.detail.value[0]
    if (payWay.value == 'zfb') {
      zfbFlag.value = true
      wxFlag.value = false
    } else {
      zfbFlag.value = false
      wxFlag.value = true
    }
  } else {
    payWay.value = ''
    zfbFlag.value = false
    wxFlag.value = false
  }
}
const wxPay = async () => {
  const res = await AppAPI.saveOrderPay({
    settlementNo: orderDetail.value.moreSettlementNo,
    payChannel: 2,
    settlementType: 1
  })
  if (res.code === 406) {
    uni.login({
      success: async function (resa) {
        const { data } = await AppAPI.setUserAppPayOpenId({ code: resa.code })
        wxPay()
      }
    })
  } else if (res.code === 200) {
    const obj = JSON.parse(res.data)
    uni.requestPayment({
      ...obj,
      success: function (resa) {
        uni.navigateBack({
          delta: 1,
          success: function () {
            uni.$emit('refresh')
          }
        })
      },
      fail: function (e) {}
    })
  }
}
const pay = async () => {
  if (payWay.value == 'wx') {
    wxPay()
  } else {
    if (userinfo.value.password === '') {
      uni.showModal({
        title: '还未设支付密码，是否设置支付密码',
        success: (e) => {
          if (e.confirm) {
            uni.navigateTo({ url: '/pages/shortMessage/index' })
          }
        }
      })
    } else {
      showKeyBoard.value = true
    }
  }
}
const back = () => {
  uni.navigateBack({
    delta: 1
  })
}
const select = (val) => {
  if (val === 'wx') {
    wxFlag.value = true
    zfbFlag.value = false
    payWay.value = val
  } else {
    wxFlag.value = false
    zfbFlag.value = true
    payWay.value = val
  }
}
const getUserInfo = async () => {
  const res = await AppAPI.getMarketUser()
  if (res.code == 200) {
    userinfo.value = res.data
  }
}
const close = async (val) => {
  showKeyBoard.value = false
  uni.showLoading()
  const ress = await AppAPI.checkAccountPay({ password: val })
  if (ress.code === 200) {
    const res = await AppAPI.saveOrderPay({
      settlementNo: orderDetail.value.moreSettlementNo,
      payChannel: 3,
      settlementType: 1
    })

    if (res.code === 200) {
      uni.showToast({
        title: `支付${orderDetail.value.orderAdvancePayAmount / 100}成功`,
        icon: 'success',
        success: function () {
          uni.showLoading()
          setTimeout(() => {
            uni.navigateBack({
              delta: 1,
              success: function () {
                uni.$emit('refresh')
              }
            })
            uni.hideLoading()
          }, 300)
        }
      })
    }
  } else {
    uni.hideLoading()
  }
}
const reset = () => {
  code.value = ''
  popup2.value.close()
}
const sendCode = async (val) => {
  const res = await AppAPI.validateSmsCode({ code: val.code })
  if (res.code === 200) {
    show.value = false
    code.value = ''
    uni.navigateTo({
      url: '/pages/payword/index'
    })
  }
}
const send = async () => {
  // 使用正则表达式进行匹配

  try {
    const res = await AppAPI.sendPasswordSms({
      userPhone: userinfo.value.userPhone
    })
    timeFlag.value = false
    if (res.code == 200) {
      uni.showToast({ title: '验证码发送成功', icon: 'success' })
    }
    const time = setInterval(() => {
      num.value -= 1
      if (num.value == 0) {
        clearInterval(time)
        timeFlag.value = true
        num.value = 59
      }
    }, 1000)
  } catch (e) {}
}
const toMessage = () => {
  showKeyBoard.value = false
  uni.navigateTo({ url: '/pages/shortMessage/index' })
}
</script>
<style scoped lang="scss">
.top {
  background: linear-gradient(#f6c618, $bgColor);
}
</style>

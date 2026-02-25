<template>
  <div
    class="w-full bg-gray-100 flex justify-center items-start sm:px-6 py-[70px]"
    v-loading="loading"
  >
    <div
      class="bg-white w-full max-w-xl rounded-xl shadow-xl border border-gray-200 relative"
    >
      <!-- 顶部倒计时 -->
      <div class="px-6 py-5 border-b border-gray-200 flex items-center gap-3">
        <span class="icon-[eos-icons--hourglass] w-6 h-6 text-appGreen" />
        <span v-if="Timeout" class="text-base text-gray-700">
          订单已提交，请在
          <span class="text-appGreen font-bold text-xl">
            {{ time?.minutes }}分{{
              time?.seconds < 10 ? '0' + time?.seconds : time?.seconds
            }}秒
          </span>
          内完成支付
        </span>
        <span v-else class="text-red-500 text-sm font-semibold"
          >支付已超时，请重新下单</span
        >
      </div>

      <!-- 金额 -->
      <div class="px-6 py-4 flex justify-between items-center">
        <span class="text-sm text-gray-500">应付金额</span>
        <div class="flex items-center gap-2">
          <p
            class="text-3xl font-bold text-appGreen leading-none"
            :class="{
              'line-through text-gray-300 text-xl':
                select_payed === 'yue' && orderDetail?.orderMemberPayAmount
            }"
          >
            ￥{{ (orderDetail?.orderAdvancePayAmount / 100).toFixed(2) }}
          </p>
          <p
            v-if="select_payed === 'yue' && orderDetail?.orderMemberPayAmount"
            class="text-3xl font-bold text-appGreen leading-none"
          >
            ￥{{ (orderDetail.orderMemberPayAmount / 100).toFixed(2) }}
          </p>
        </div>
      </div>

      <!-- 订单信息 -->
      <div
        class="px-6 py-5 text-sm text-gray-700 space-y-4 border-b border-gray-100"
      >
        <div class="flex justify-between">
          <span class="text-gray-500">订单编号</span>
          <span class="text-right text-gray-800 break-all">{{
            orderDetail?.systemOrderNo
          }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-500">收货人</span>
          <span class="text-right text-gray-800 break-all"
            >{{ orderDetail?.recvName }} {{ orderDetail?.recvPhone }}</span
          >
        </div>
        <div class="flex justify-between">
          <span class="text-gray-500">收货地址</span>
          <span class="text-right text-gray-800 break-words"
            >{{ orderDetail?.recvArea }} {{ orderDetail?.recvAddress }}</span
          >
        </div>
      </div>

      <!-- 支付方式 -->
      <div class="px-6 py-5">
        <h2 class="text-base font-semibold text-gray-800 mb-3">选择支付方式</h2>
        <div class="space-y-3">
          <div
            v-for="(item, index) in payOptions"
            :key="index"
            @click="select_payed = item.channelName"
            :class="[
              'flex justify-between items-center p-4 rounded-lg cursor-pointer transition-all duration-200 border-[1px] border-solid',
              select_payed === item.channelName
                ? 'bg-appGreen/10 border border-appGreen ring-2 ring-appGreen/30 shadow'
                : 'bg-white border border-gray-200 hover:shadow-sm'
            ]"
          >
            <div class="flex items-center gap-4">
              <img :src="item.icon" class="w-6 h-6 object-contain" />
              <span class="text-sm font-medium text-gray-800">
                {{ item.label }}
                <span v-if="index === 2" class="ml-1 text-xs text-gray-500">
                  （余额：￥{{
                    (
                      (orderDetail?.orderMemberPayAmount
                        ? user?.userMemberVOList?.[0]?.memberLeftAmount
                        : user?.userAmount) / 100 || 0
                    ).toFixed(2)
                  }}）
                </span>
              </span>
            </div>
            <span
              v-if="select_payed === item.channelName"
              class="icon-[line-md--check-all] w-5 h-5 text-appGreen"
            />
          </div>
        </div>
      </div>

      <!-- 支付按钮 -->
      <div class="p-6 border-t border-gray-100">
        <el-button
          v-if="Timeout"
          class="!w-full !h-12 !bg-appGreen !border-appGreen !text-white !text-lg !font-semibold rounded-full shadow-md hover:!bg-appGreen-darker focus:!ring-2 focus:!ring-offset-2 focus:!ring-appGreen/50"
          @click="pay"
        >
          立即支付
        </el-button>

        <!-- 返回首页按钮 -->
        <el-button
          v-else
          class="!w-full !h-12 !bg-gray-500 !border-gray-500 !text-white !text-lg !font-semibold rounded-full shadow-md hover:!bg-gray-600 focus:!ring-2 focus:!ring-offset-2 focus:!ring-gray-400/50"
          @click="router.push('/')"
        >
          支付超时，返回首页
        </el-button>
      </div>
    </div>

    <!-- 支付宝支付 -->
    <div class="hidden" ref="formRef"></div>

    <!-- 弹窗：二维码 -->
    <el-dialog
      v-model="dialogFlag"
      :title="title"
      width="400px"
      draggable
      @close="close"
    >
      <div class="p-6 text-center">
        <img
          class="mx-auto w-[180px] h-auto rounded shadow border p-1"
          :src="`data:image/png;base64,${codeUrl}`"
          alt="二维码"
        />
        <p class="mt-4 text-gray-500 text-sm">扫码支付</p>
      </div>
    </el-dialog>

    <!-- 密码输入 -->
    <Password
      v-if="passwordFlag"
      :open="passwordFlag"
      @close="passwordFlag = false"
      title="设置支付密码"
      @save="savePassword"
    />
  </div>
</template>

<script setup>
import { ref, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppAPI from '@/api/__generated__/App'
import { ElMessage, ElMessageBox } from 'element-plus'
import Password from '@/components/password'
import to from 'await-to-js'
const route = useRoute()
const router = useRouter()
const orderDetail = ref()
const endTime = ref()
const Timeout = ref(true)
const code = ref()
const title = ref('')
const loading = ref(false)
const select_payed = ref()
const codeUrl = ref()
const load = ref(true)
const formRef = ref(null)
const passwordFlag = ref(false)
const user = ref()
let rollPoling = ''
let countTime = ''
const time = ref({
  minutes: 0,
  seconds: 0,
  hours: 0
})

// const memberAmount = ref()

const dialogFlag = ref(false)
let payOptions = [
  {
    channelName: 'wechat',
    label: '微信支付',
    icon: new URL('@/assets/images/wx.png', import.meta.url).href
  },
  {
    channelName: 'alipay',
    label: '支付宝',
    icon: new URL('@/assets/images/zfb.png', import.meta.url).href
  },
  {
    channelName: 'yue',
    label: '账户余额',
    icon: new URL('@/assets/images/zhye.png', import.meta.url).href
  }
]

const init = async () => {
  try {
    await getOrderDetail(true)
    const res = await AppAPI.getMarketUser()
    user.value = res.data
    loading.value = false

    const [err1, res1] = await to(AppAPI.getPayChannelList())
    if (!err1) {
      const availableChannels = res1.data.map((i) => i.channelName) // 后端允许的 key 列表

      // 筛选出可用支付方式
      let filteredPayOptions = payOptions.filter((opt) => {
        if (opt.channelName === 'yue') return true // 永远保留余额支付
        return availableChannels.some((ch) => ch.startsWith(opt.channelName))
      })

      payOptions = filteredPayOptions

      if (orderDetail.value.orderMemberPayAmount) {
        select_payed.value = 'yue'
      } else {
        select_payed.value = payOptions[0].channelName
      }
    }
  } catch (e) {
    ElMessage.error(
      '生成支付订单出错' + e?.message || JSON.stringify(e) || '未知错误'
    )
    Timeout.value = false
    loading.value = false
  }
}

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
    const seconds = Math.floor((timeDifference / 1000) % 60)
    const minutes = Math.floor((timeDifference / 1000 / 60) % 60)
    const hours = Math.floor((timeDifference / (1000 * 60 * 60)) % 24)
    const days = Math.floor(timeDifference / (1000 * 60 * 60 * 24))

    return {
      days,
      hours,
      minutes,
      seconds
    }
  } else {
    // 如果目标时间已经过去，返回零时间
    Timeout.value = false
    clearInterval(countTime)
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0
    }
  }
}

const getOrderDetail = async (val) => {
  const [err, res] = await to(
    AppAPI.getOrderMainDetails({
      systemOrderNo: route.query.code
    })
  )
  if (!err) {
    let data = res.data
    if (data.systemOrderStatus == 2) {
      ElMessage({
        message: `订单已支付`,
        type: 'success'
      })
      Timeout.value = false
      router.push({ path: '/user/myOrder', query: { status: 2 } })
    } else if (data.systemOrderStatus == 6) {
      router.push({ path: '/index' })
      ElMessage.error('订单已取消请重新下单')
      Timeout.value = false
    } else {
      await getTime()
    }
    if (val) {
      orderDetail.value = data
      // const [err, res] = await to(
      //   AppAPI.getMemberAmount({
      //     orderAmount: orderDetail.value.orderAdvancePayAmount
      //   })
      // )
      // if (!err) {
      //   memberAmount.value = res.data
      // }
    } else {
      if (data.systemOrderStatus > 2) {
        clearInterval(rollPoling)
        dialogFlag.value = false
      }
    }
  }
}
const pay = async () => {
  loading.value = true
  title.value =
    select_payed.value === 'wechat'
      ? '微信支付'
      : select_payed.value === 'alipay'
        ? '支付宝支付'
        : '账户余额'
  if (select_payed.value === 'wechat') {
    try {
      const res = await AppAPI.saveOrderSettlementAccount({
        sysOrderNo: orderDetail.value.systemOrderNo,
        payChannel: 0,
        settlementType: 0
      })
      codeUrl.value = res.data
      dialogFlag.value = true
      loading.value = false
      rollPoling = setInterval(() => {
        getOrderStatus()
      }, 1000)
    } catch (e) {
      loading.value = false
    }
  } else if (select_payed.value === 'alipay') {
    try {
      const res = await AppAPI.saveOrderSettlementAccount({
        sysOrderNo: route.query.code,
        payChannel: 1,
        settlementType: 0
      })
      formRef.value.innerHTML = res.data
      document.forms[0].submit()
      loading.value = false
    } catch (e) {
      loading.value = false
    }
  } else {
    loading.value = false
    if (user.value.password === '') {
      ElMessageBox.confirm('您还未设置支付密码，是否前往设置', '支付密码', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          passwordFlag.value = true
        })
        .catch(() => {})

      return
    }

    ElMessageBox.prompt('请输入支付密码', '支付验证', {
      confirmButtonText: '确定',
      cancelButtonText: '忘记密码',
      inputType: 'password',
      inputPattern: /^\d{6}$/,
      inputErrorMessage: '支付密码必须为6位数字',
      beforeClose: async (action, instance, done) => {
        console.log(instance)
        if (action === 'confirm') {
          const res = await AppAPI.checkAccountPay({
            password: instance.inputValue
          })
          if (res.code === 200) {
            done()
            try {
              const res = await AppAPI.saveOrderSettlementAccount({
                sysOrderNo: route.query.code,
                payChannel: 3,
                settlementType: 0
              })
              if (res.code === 200) {
                ElMessage.success('支付成功')
                router.push({
                  path: '/user/myOrder',
                  query: {
                    status: 2
                  }
                })
                loading.value = false
              }
            } catch (e) {
              loading.value = false
            }
          }
        } else {
          done()
          passwordFlag.value = true
        }
      }
    })
      .then(async ({ value }) => {
        // 这里可以添加支付密码验证逻辑
      })
      .catch(() => {
        done()
        loading.value = false
      })
  }
}
const getOrderStatus = async () => {
  const [err, res] = await to(
    AppAPI.queryWxPlayOrder({
      systemOrderNo: orderDetail.value.systemOrderNo
    })
  )
  if (!err) {
    if (res.data.curStatus == 1) {
      dialogFlag.value = false
      clearInterval(rollPoling)
      ElMessage({
        message: `支付${title.value + res.data.amount / 100}元成功`,
        type: 'success'
      })
      router.push({ path: '/user/myOrder' })
    }
  }
}
const getTime = async () => {
  const [err, res] = await to(
    AppAPI.getOrderOutTime({
      systemOrderNo: route.query.code,
      orderEnum: 'PAY_OVER_TIME'
    })
  )
  if (!err) {
    if (res.code == 200) {
      endTime.value = res.data
      time.value = calculateCountdown(endTime.value)
      countTime = setInterval(() => {
        time.value = calculateCountdown(endTime.value)
      }, 1000)
    } else {
      router.push({ path: 'user/detail', query: { code: route.query.code } })
    }
  }
}

const close = () => {
  dialogFlag.value = false

  clearInterval(rollPoling)
}
onUnmounted(() => {
  clearInterval(countTime)
  clearInterval(rollPoling)
})
const savePassword = async () => {
  passwordFlag.value = false
  const res = await AppAPI.getMarketUser()
  user.value = res.data
}
init()
</script>

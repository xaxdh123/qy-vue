<template>
  <!-- 个人中心-----账户充值 -->
  <div class="bg-gradient-to-br from-gray-50 to-gray-100">
    <div class="mx-auto px-4">
      <!-- 页面标题 -->
      <div
        class="text-center bg-white rounded-lg shadow-12 border border-gray-100 p-5 mb-5"
        style="
          background: linear-gradient(-45deg, var(--app-green) 10%, #fff 90%);
        "
      >
        <h1 class="text-3xl font-bold text-gray-800 mb-2">账户充值</h1>
        <p class="text-gray-600">安全便捷的充值服务</p>
      </div>

      <!-- 账户余额卡片 -->
      <div
        class="bg-white rounded-lg shadow-12 border border-gray-100 p-5 mb-5"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-baseline">
            <h3 class="text-xl font-semibold text-gray-800 mb-4">当前余额</h3>
          </div>
          <div class="text-right">
            <div class="text-4xl font-bold text-[var(--app-green)]">
              ¥{{ (user().userInfo.userAmount / 100 || 0).toFixed(2) }}
            </div>
            <!-- <div class="text-gray-500 text-sm mt-1">可用余额</div> -->
          </div>
        </div>
      </div>

      <!-- 充值金额卡片 -->
      <div
        class="bg-white rounded-lg shadow-12 border border-gray-100 px-5 py-4 mb-5"
      >
        <h3 class="text-xl font-semibold text-gray-800 mb-4">充值金额</h3>

        <!-- 推荐金额 -->
        <div class="flex flex-wrap gap-2 mb-4" v-if="zhczjeList.length">
          <el-button
            v-for="item in zhczjeList"
            :key="item.amount"
            @click="getPointByButton(item)"
            class=""
            round
            :class="{
              '!bg-[var(--app-green)] !text-white': isSelectedAmount(item)
            }"
          >
            ¥ {{ item.picText }}
          </el-button>
        </div>
        <!-- 金额输入 -->
        <div class="flex items-center gap-2">
          <!-- 输入框区域，初始75%，可收缩 -->
          <div class="basis-[75%] min-w-0 flex-1">
            <el-input
              v-model="recharge"
              placeholder="0.00"
              class="w-full"
              @input="onInputNumber"
              type="text"
              size="large"
              style="height: 36px; font-size: 16px"
            >
              <template #prefix>
                <span class="text-gray-500 text-lg">¥</span>
              </template>
            </el-input>
          </div>
          <!-- 按钮区域，初始20%，内容变长可突破 -->
          <div class="basis-[20%] flex-shrink min-w-fit">
            <el-tooltip
              v-if="rechargeBtnTooltip"
              :content="rechargeBtnTooltip"
              placement="top"
              effect="dark"
            >
              <div>
                <el-button
                  type="primary"
                  class="h-14 text-lg !font-semibold rounded-xl shadow-lg w-full"
                  :disabled="!recharge || !checked"
                  @click="open"
                  style="height: 36px; font-size: 16px; white-space: nowrap"
                >
                  立即充值 ¥{{ recharge || '0.00' }}
                </el-button>
              </div>
            </el-tooltip>
            <template v-else>
              <el-button
                type="primary"
                class="h-14 text-lg !font-semibold rounded-xl shadow-lg w-full"
                :disabled="!recharge || !checked"
                @click="open"
                style="height: 36px; font-size: 16px; white-space: nowrap"
              >
                立即充值 ¥{{ recharge || '0.00' }}
              </el-button>
            </template>
          </div>
        </div>

        <!-- 赠送积分 -->
        <div
          class="bg-gradient-to-r from-orange-50 to-orange-100 rounded-xl pt-4 px-1"
        >
          <div class="flex justify-between items-center">
            <div>
              <span
                class="text-gray-700 font-medium text-base align-middle mr-4"
                >赠送积分</span
              >
              <span
                class="text-2xl font-bold text-[var(--app-green)] align-middle relative"
                >{{ point }}</span
              >
            </div>
            <!-- 同意协议 -->
            <div class="flex items-center justify-end">
              <el-checkbox v-model="checked" class="!mr-1" size="large" />
              <span class="text-gray-500 text-sm leading-relaxed">
                我已了解并同意以下充值说明
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 充值说明卡片 -->
      <div
        class="bg-white rounded-lg shadow-12 border border-gray-100 py-4 p-5 mb-5"
        v-if="payTips?.length"
      >
        <div class="flex justify-between">
          <h3 class="text-xl font-semibold text-gray-800 mb-4">充值说明</h3>
        </div>

        <!-- 说明列表 -->
        <div class="space-y-3 text-gray-600 text-sm mb-3">
          <template v-for="(item, index) in payTips" :key="index">
            <div class="flex items-center">
              <span
                class="flex-shrink-0 bg-[var(--el-color-primary-light-9)] text-[var(--app-green)] text-xs px-2 py-1 rounded-full mr-3"
              >
                {{ index + 1 }}
              </span>
              <span class="flex-1">{{ item.picText }}</span>
            </div>
          </template>
        </div>
      </div>
    </div>

    <!-- 支付弹窗 -->
    <payment
      v-if="dialogOpen"
      :open="dialogOpen"
      :num="recharge"
      :point="point"
      @close="dialogOpen = false"
      :order="order"
      @save="getUser"
    />
  </div>
</template>
<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import payment from './components/payment.vue'
import { ElMessage } from 'element-plus'
import AppAPI from '@/api/__generated__/App'
import user from '@/store/modules/userInfo'
import to from 'await-to-js'

const route = useRoute()
const router = useRouter()
const recharge = ref('')
const checked = ref(false)
const dialogOpen = ref(false)
const point = ref(0)
const giveIntegral = ref()
const order = ref()
const selectedAmount = ref(0)
const presetAmounts = ref([
  { amount: 2000 },
  { amount: 5000 },
  { amount: 8000 },
  { amount: 10000 }
])

const form = reactive({
  category: [
    'GC-PIC-CZSM', // 充值说明
    'GC-PIC-ZHCZJE' // 账户充值金额
  ]
})

const payTips = ref([])
const zhczjeList = ref([])
const data = ref()
const rechargeBtnTooltip = computed(() => {
  if (!recharge.value || Number(recharge.value) <= 0) {
    return '请输入正确的充值金额'
  }
  if (!checked.value) {
    return '请勾选我已了解并同意以下充值说明'
  }
  return ''
})

function onInputNumber(val) {
  // 只允许输入数字和小数点
  let filtered = val.replace(/[^\d.]/g, '')

  // 只保留第一个小数点
  filtered = filtered.replace(/\.{2,}/g, '.')
  filtered = filtered.replace('.', '#').replace(/\./g, '').replace('#', '.')

  // 不能以小数点开头
  if (filtered.startsWith('.')) {
    filtered = ''
  }

  // 处理整数部分前导0
  if (filtered.startsWith('0') && filtered.length > 1 && filtered[1] !== '.') {
    filtered = filtered.replace(/^0+/, '')
    if (filtered === '') filtered = '0'
  }

  // 限制小数点后最多两位
  const parts = filtered.split('.')
  if (parts.length > 1) {
    filtered = parts[0] + '.' + parts[1].slice(0, 2)
  }

  recharge.value = filtered
  changePrice()
}

const open = async () => {
  if (recharge.value === '' || recharge.value === 0)
    return ElMessage.error('请输入正确的金额')
  if (!checked.value)
    return ElMessage.warning('请勾选我已了解并同意以下充值说明')

  // 确保转换为数字
  const amount = parseFloat(recharge.value) || 0
  const res = await AppAPI.accountRecharge({
    amount: amount * 100,
    giveIntegral: point.value
  })
  order.value = res.data
  dialogOpen.value = true
}
const getPoint = async () => {
  if (recharge.value === 0 || recharge.value === '') {
    giveIntegral.value = null
    point.value = 0
    return
  }
  // 确保转换为数字进行计算
  const amount = parseFloat(recharge.value) || 0
  const res = await AppAPI.updateConsume({ amount: amount * 100 })
  if (!res) {
    ElMessage.warning('不在获取积分赠送规则范围内')
    return
  }
  giveIntegral.value = '赠送' + res.data + '积分'
  point.value = res.data
}

const getPointByButton = (item) => {
  // 确保 picText 被转换为数字
  const amount = parseFloat(item.picText) || 0
  recharge.value = amount.toString()
  getPoint()
}

// 新增：判断是否选中当前金额
const isSelectedAmount = (item) => {
  const currentAmount = parseFloat(recharge.value) || 0
  const itemAmount = parseFloat(item.picText) || 0
  return currentAmount === itemAmount
}

const changePrice = debounce(() => {
  getPoint()
}, 500)
function debounce(func, wait) {
  let timeout

  return function (...args) {
    const context = this

    clearTimeout(timeout)

    timeout = setTimeout(() => {
      func.apply(context, args)
    }, wait)
  }
}
const getUser = async () => {
  recharge.value = ''
  giveIntegral.value = null
  const [err, res] = await to(AppAPI.getMarketUser())
  if (!err) {
    user().getUserInfo(res.data)
    userInfo.value = user().userInfo
  }
}
const getAllPoints = async () => {
  const results = await Promise.all(
    presetAmounts.value.map(async (amount) => {
      const res = await AppAPI.giveIntegral({ amount: amount.amount * 100 })
      return res.data
    })
  )
  return results
}
const init = async () => {
  const [err, res] = await to(AppAPI.getPicList(form))
  data.value = res.data

  // 充值说明列表
  payTips.value = data.value['GC-PIC-CZSM'] || []

  // 充值金额列表
  zhczjeList.value = data.value['GC-PIC-ZHCZJE'] || []
}

onMounted(async () => {
  init()
})
</script>

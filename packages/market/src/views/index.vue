<template>
  <h3 style="display: inline-block" class="text-[#2c73eb] text-[22px] my-2">
    数据展示
  </h3>
  <templateIndex
    :data="mappProductShow"
    :getApi="AdminAPI.getMarketCount"
    :colors="colors"
  />
  <h3 style="display: inline-block" class="text-[#2c73eb] text-[22px]">
    我的信息
  </h3>
  <div
    class="board flex flex-wrap h-full w-full p-4 justify-around items-center shadow-[0px_2px_4px_rgba(0,0,0,0.12),0px_0px_6px_rgba(0,0,0,0.04)]"
  >
    <div class="w-[200px] mx-[20px]">
      <img
        class="inline-block w-[100px] h-[100px] rounded-[50%]"
        src="/image/profile.jpg"
        alt=""
      />
    </div>
    <div class="w-[300px] text-[#020617] font-[800] text-[14px] pl-[10px]">
      <div class="grid grid-cols-1 text-[12px]">
        <div class="mt-2">
          用户：
          <span class="font-[700]">{{ user.userName }} </span>
        </div>
        <div class="mt-2">
          昵称：
          <span class="font-[700]">{{ user.nickName }} </span>
        </div>
        <div class="mt-2">
          状态：
          <span class="font-[700]"
            >{{ user.status === '0' ? '启用' : '禁止' }}
          </span>
        </div>
        <div class="mt-2">
          备注：
          <span class="font-[700]">{{ user.remark }} </span>
        </div>
      </div>
    </div>
    <div class="w-[300px] text-[#020617] font-[800] text-[14px] pl-[10px]">
      <div class="grid grid-cols-1 text-[12px]">
        <div class="mt-2">
          部门负责人：
          <span class="font-[700]">{{ user.createBy }} </span>
        </div>
        <div class="mt-2">
          <div class="w-[70px] inline-block">所属部门：</div>
          <span class="px-[8px] py-[5px] bg-[#e8ffea] text-[#00b42a]"
            >{{ user.dept.deptName }}
          </span>
        </div>
        <div class="mt-2">
          <div class="w-[70px] inline-block">账号IP：</div>
          <span class="font-[700]">{{ user.loginIp }} </span>
        </div>
        <div class="mt-2">
          <div class="w-[70px] inline-block">注册时间：</div>
          <span class="font-[700]">{{ user.createTime }} </span>
        </div>
      </div>
    </div>
    <div class="w-[300px] text-[#020617] font-[800] text-[14px] pl-[10px]">
      <div class="w-full flex">
        <span class="self-end">我的邀请链接</span>
        <span
          @click="copyTextSuccess(invitationCode)"
          class="ml-2 icon-[ph--copy] w-[20px] h-[20px] hover:text-blue-600 text-gray-600 cursor-pointer"
        ></span>
      </div>
      <div class="text-[12px]">
        {{ invitationCode }}
      </div>
    </div>
    <div class="w-[300px] text-[#020617] font-[800] text-[14px] pl-[10px]">
      <div class="mb-2 w-full flex">
        <span class="self-end text-black">我的邀请二维码</span>
        <span
          @click="downCode"
          class="ml-2 icon-[solar--download-minimalistic-bold] w-[20px] h-[20px] hover:text-blue-600 text-gray-600 cursor-pointer"
        ></span>
      </div>
      <qrcode-vue
        @click="downCode"
        :value="invitationCode"
        :size="120"
        level="M"
        class="cursor-pointer"
      />
    </div>
  </div>
</template>

<script setup name="Index">
// import { getProdData, listNotice } from '@/api/system/notice'
import { getInfo } from '@/api/login'
import { AdminAPI } from '@api/index'
import { ElMessage } from 'element-plus'
import QrcodeVue from 'qrcode.vue'
import { base64Down } from '@/utils/downCanvas'
import { useRouter } from 'vue-router'
import { useClipboard } from '@vueuse/core'
import { thousandDivider, amountFormatter } from '@qiyin/utils'
import templateIndex from './template.vue'

const router = useRouter()
const loadingValue = ref(false)
const invitationCode = ref()
const user = ref({
  createBy: null,
  loginDate: null,
  phonenumber: null,
  createTime: null,
  dept: {
    deptName: null
  }
})
const board = ref()
const prodData = ref()
const now = new Date().getMonth() + '月' + new Date().getDate() + '日'
const list = ref(null)

const { text, copy } = useClipboard()

function copyTextSuccess(data) {
  copy(data)
  ElMessage.success('复制链接成功')
}
const colors = [
  '#ef4444',
  '#f97316',
  '#84cc16',
  '#10b981',
  '#06b6d4',
  '#0ea5e9',
  '#6366f1',
  '#a855f7',
  '#ec4899',
  '#f43f5e',
  '#ec4899',
  '#f43f5e'
]

const mappProductShow = {
  createdOrderCount: {
    label: '待付款订单',
    icon: 'icon-[cil--cash]',
    // trend: 'createdOrderCount',
    redirect: 'Order',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },
  expressOrderCount: {
    label: '已发货订单',
    icon: 'icon-[tabler--credit-card-refund]',
    // trend: 'expressOrderCount',
    redirect: 'Order',
    query: 'dispatch',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },
  orderCount: {
    label: '总订单数',
    icon: 'icon-[lets-icons--order]',
    // trend: 'orderCount',
    redirect: 'Order',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },
  payAmount: {
    label: '总交易金额',
    icon: 'icon-[ph--flow-arrow]',
    // trend: 'payAmount',
    // redirect: 'Order',
    value: 0,
    formatter: (val) => amountFormatter(val / 100)
  },
  refundAmount: {
    label: '退款金额',
    icon: 'icon-[gridicons--refund]',
    // trend: 'yesterdayOrder',
    // redirect: 'Order',
    // query: 'yesterday',
    value: 0,
    formatter: (val) => amountFormatter(val / 100)
  },
  producingOrderCount: {
    label: '待生产订单',
    icon: 'icon-[gridicons--list-checkmark]',
    // trend: 'producingOrderCount',
    redirect: 'Order',
    query: 'toProduce',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },

  createdOrderCount: {
    label: '待付款订单',
    icon: 'icon-[gridicons--list-checkmark]',
    // trend: 'createdOrderCount',
    redirect: 'Order',
    query: 'obligation',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },
  // expressOrderCount: {
  //   label: '已发货订单',
  //   icon: 'icon-[gridicons--list-checkmark]',
  //   // trend: 'expressOrderCount',
  //   redirect: 'Order',
  //   query: 'dispatch',
  //   value: 0,
  //   formatter: (val) => thousandDivider(val)
  // },
  // orderCount: {
  //   label: '总订单数',
  //   icon: 'icon-[gridicons--list-checkmark]',
  //   // trend: 'orderCount',
  //   redirect: 'Order',
  //   value: 0,
  //   formatter: (val) => thousandDivider(val)
  // },
  // payAmount: {
  //   label: '总交易金额',
  //   icon: 'icon-[gridicons--list-checkmark]',
  //   // trend: 'payAmount',
  //   redirect: 'Order',
  //   value: 0,
  //   formatter: (val) => thousandDivider(val)
  // },
  // producingOrderCount: {
  //   label: '待生产订单',
  //   icon: 'icon-[gridicons--list-checkmark]',
  //   // trend: 'producingOrderCount',
  //   redirect: 'Order',
  //   query: 'product',
  //   value: 0,
  //   formatter: (val) => thousandDivider(val)
  // },
  todayOrder: {
    label: '今日订单',
    icon: 'icon-[gridicons--list-checkmark]',
    // trend: 'todayOrder',
    redirect: 'Order',
    query: 'today',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },
  // yesterdayOrder: {
  //   label: '昨日订单',
  //   icon: 'icon-[gridicons--list-checkmark]',
  //   // trend: 'yesterdayOrder',
  //   redirect: 'Order',
  //   query: 'yesterday',
  //   value: 0,
  //   formatter: (val) => thousandDivider(val)
  // },

  sevenDaysOrder: {
    label: '七日订单',
    icon: 'icon-[gridicons--list-checkmark]',
    // trend: 'sevenDaysOrder',
    redirect: 'Order',
    query: 'seven',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },
  monthOrder: {
    label: '本月订单',
    icon: 'icon-[gridicons--list-checkmark]',
    // trend: 'monthOrder',
    redirect: 'Order',
    query: 'month',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },
  userCount: {
    label: '总用户数',
    icon: 'icon-[gridicons--list-checkmark]',
    // trend: 'userCount',
    redirect: 'User',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },
  afterSaleCount: {
    label: '总售后数',
    icon: 'icon-[gridicons--list-checkmark]',
    // trend: 'afterSaleCount',
    redirect: 'After',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },
  waitingAfterSaleOrder: {
    label: '待处理售后单',
    icon: 'icon-[solar--shop-2-linear]',
    // trend: 'waitingAfterSaleOrder',
    redirect: 'After',
    query: 'order',
    value: 0,
    formatter: (val) => thousandDivider(val)
  }
}

async function getList() {
  loadingValue.value = false
  getInfo().then((res) => {
    res.user.phone = res.user.phonenumber.replace(
      /^(.{3})(?:\d+)(.{4})$/,
      '$1****$2'
    )
    user.value = res.user
  })
  // 二维码
  invitationCode.value = await AdminAPI.getEncrypt().then((res) => {
    return res.data
  })
  loadingValue.value = true
}

// 画布二维码下载
async function downCode() {
  // 获取页面二维码元素
  const canvas = document.getElementsByTagName('canvas')[0]
  // canvas二维码转base64
  const imageData = canvas.toDataURL('image/png')
  // blob下载
  base64Down('邀请二维码', imageData)
}

getList()
</script>

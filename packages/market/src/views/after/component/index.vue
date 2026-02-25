<template>
  <div class="app-container">
    <div v-if="initLoading" class="w-9/12 mx-auto">
      <el-skeleton :rows="17" animated />
    </div>
    <div v-else>
      <div class="append-header w-9/12 mx-auto">
        <router-link
          :to="{ name: ROUTE_NAME_ENUM.AFTER_ROUTE }"
          style="display: flex"
          class="hover:text-blue-500 transition-colors"
        >
          <el-icon :size="24" style="margin: auto">
            <Back />
          </el-icon>
          <h1>{{ title[route.name] }}</h1>
        </router-link>
      </div>
      <el-row justify="center">
        <el-col :span="12">
          <el-form
            ref="formRef"
            :label-width="85"
            :rules="rules"
            :model="form"
            label-position="right"
          >
            <el-row justify="space-between">
              <el-col :span="11">
                <el-form-item label="订单号">
                  <span class="underline underline-offset-4">
                    {{ form.systemOrderNo }}
                  </span>
                </el-form-item>
                <el-form-item label="售后单号">
                  <span class="underline underline-offset-4">
                    {{ form.afterSaleOrderNo }}
                  </span>
                </el-form-item>
                <el-form-item label="客户" v-if="isReadonly">
                  <span class="underline underline-offset-4">
                    {{ form.userName }}
                  </span>
                </el-form-item>
              </el-col>
              <el-col :span="11">
                <el-form-item label="订单总价" prop="attrCode">
                  &yen;{{ form.order.orderActualPayAmount }}
                </el-form-item>
                <el-form-item label="申请原因">
                  {{ form.afterSaleReasonName }}
                </el-form-item>
                <el-form-item label="订单状态" v-if="isReadonly">
                  <span class="underline underline-offset-4">
                    {{ form.systemOrderStatusName }}
                  </span>
                </el-form-item>
              </el-col>
              <el-col :span="11">
                <el-form-item label="售后描述" prop="attrCode">
                  <span class="underline underline-offset-4">
                    {{ form.afterSaleDesc }}
                  </span>
                </el-form-item>
                <el-form-item label="图片描述" prop="attrCode">
                  <template
                    v-for="(item, index) in form.imageList"
                    :key="index"
                  >
                    <el-image
                      :src="item.afterSaleUploadImage"
                      :preview-src-list="
                        form.imageList.map((i) => i.afterSaleUploadImage)
                      "
                      :initial-index="index"
                      fit="cover"
                      class="w-[80px] h-[80px] object-cover border-[1px] border-solid border-gray-100 rounded-md cursor-pointer"
                    />
                  </template>
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item label="处理方式" prop="resource">
                  <el-radio-group
                    v-model="form.resource"
                    :disabled="isReadonly"
                  >
                    <el-radio :label="0">驳回</el-radio>
                    <el-radio :label="1">同意</el-radio>
                    <el-radio :label="2">结单</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item label="处理类型" prop="dealType">
                  <el-select
                    v-model="form.dealType"
                    class="w-full"
                    placeholder="请选择处理类型"
                    check-strictly
                    clearable
                    :disabled="isReadonly"
                    :render-after-expand="false"
                  >
                    <el-option
                      v-for="iitem in categories"
                      :key="iitem.globalKey"
                      :value="iitem.globalKey"
                      :label="iitem.globalValue"
                    ></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item label="关联操作">
                  <el-button
                    type="primary"
                    @click="refundList('创建退款单')"
                    :disabled="isReadonly"
                  >
                    生成退款单
                  </el-button>
                  <el-button
                    type="primary"
                    @click="refundList('创建补款单')"
                    :disabled="isReadonly"
                  >
                    生成补款单
                  </el-button>
                  <el-button
                    type="primary"
                    @click="refundList('创建退货单')"
                    :disabled="isReadonly"
                  >
                    生成退货链接
                  </el-button>
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item label="处理描述" prop="remark">
                  <el-input
                    v-model="form.remark"
                    :rows="7"
                    type="textarea"
                    show-word-limit
                    :disabled="isReadonly"
                    placeholder="请输入处理描述"
                  />
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item label="反馈结果" prop="remark" v-if="isReadonly">
                  <div class="mt-4 w-full" v-if="isExpress">
                    <div class="text-sm m-0 w-full grid grid-cols-2 mb-2">
                      <div class="flex">
                        <div class="mr-2">退货详情</div>
                        <div class="w-[70px]">确认仓库:</div>
                        <div
                          class="w-1/4 mr-2"
                          style="border-bottom: 1px solid gray"
                        >
                          <span
                            v-if="dealExpress?.repoChecked === 0"
                            class="text-red-600"
                            >未确认</span
                          >
                          <span v-else class="text-green-600">仓库已确认</span>
                        </div>
                        <el-button
                          type="primary"
                          v-if="dealExpress?.repoChecked === 0"
                          plain
                          @click="repoCheck"
                          >确认仓库</el-button
                        >
                      </div>
                      <div class="w-full mr-2 text-right">
                        {{ YYYYMMDD(dealExpress.createTime) }}
                      </div>
                    </div>
                    <div
                      class="grid grid-cols-2 w-full border border-solid border-gray-300 p-6"
                    >
                      <div class="flex text-gray-500">
                        <div class="w-[80px]">工厂名称:</div>
                        <div
                          class="w-full mr-2"
                          style="border-bottom: 1px solid gray"
                        >
                          {{ dealExpress?.factoryAddress?.factoryAddressName }}
                        </div>
                      </div>
                      <div class="flex text-gray-500">
                        <div class="w-[80px]">详细地址:</div>
                        <div
                          class="w-full mr-2"
                          style="border-bottom: 1px solid gray"
                          v-if="dealExpress?.factoryAddress?.addressDetail"
                        >
                          {{ dealExpress.factoryAddress?.addressDetail }}
                        </div>
                      </div>
                      <div class="flex text-gray-500">
                        <div class="w-[80px]">快递面单:</div>
                        <div
                          class="w-full mr-2"
                          style="border-bottom: 1px solid gray"
                        >
                          {{ dealExpress.expressNo }}
                        </div>
                      </div>
                      <div class="flex text-gray-500">
                        <div class="w-[80px]">物流费用:</div>
                        <div
                          class="w-full mr-2"
                          style="border-bottom: 1px solid gray"
                        >
                          &yen;{{
                            amountFormatRatio(dealExpress.expressFee / 100)
                          }}
                        </div>
                      </div>
                      <div class="flex text-gray-500">
                        <div class="w-[80px]">负责人员:</div>
                        <div
                          class="w-full mr-2"
                          style="border-bottom: 1px solid gray"
                        >
                          {{ dealExpress.factoryAddress?.administrator }}
                        </div>
                      </div>
                      <div class="flex text-gray-500">
                        <div class="w-[80px]">联系方式:</div>
                        <div
                          class="w-full mr-2"
                          style="border-bottom: 1px solid gray"
                        >
                          {{ dealExpress.factoryAddress?.adminPhone }}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="mt-4 w-full" v-if="isDealMore">
                    <div class="text-sm m-0 w-full grid grid-cols-2 mb-2">
                      <div class="flex">
                        <div class="mr-2">补款详情</div>
                        <div class="w-[70px]">补款状态:</div>
                        <div
                          class="w-1/4 mr-2"
                          style="border-bottom: 1px solid gray"
                        >
                          <span
                            v-if="!dealMore?.settlement"
                            class="text-green-600"
                            >未支付</span
                          >
                          <span
                            v-else-if="dealMore?.settlement.curStatus === 0"
                            class="text-yellow-600"
                            >支付中</span
                          >
                          <span
                            v-else-if="dealMore?.settlement.curStatus === 1"
                            class="text-green-600"
                            >已支付</span
                          >
                          <span v-else class="text-red-600">支付失败</span>
                        </div>
                      </div>
                      <div class="w-full mr-2 text-right">
                        {{ YYYYMMDD(dealMore.createTime) }}
                      </div>
                    </div>
                    <div
                      class="grid grid-cols-2 w-full border border-solid border-gray-300 p-2"
                    >
                      <div class="flex text-gray-500">
                        <div class="w-[80px]">补款金额:</div>
                        <div
                          class="w-full mr-2"
                          style="border-bottom: 1px solid gray"
                        >
                          &yen;{{
                            amountFormatRatio(dealMore?.dealAmount / 100)
                          }}
                        </div>
                      </div>
                      <div class="flex text-gray-500">
                        <div class="w-[80px]">订单金额:</div>
                        <div
                          class="w-full mr-2"
                          style="border-bottom: 1px solid gray"
                        >
                          &yen;{{
                            amountFormatRatio(dealMore?.orderAmount / 100)
                          }}
                        </div>
                      </div>
                      <div class="flex text-gray-500">
                        <div class="w-[80px]">结算单号:</div>
                        <div
                          class="w-full mr-2"
                          style="border-bottom: 1px solid gray"
                        >
                          {{ dealMore.moreSettlementNo }}
                        </div>
                      </div>
                      <div class="flex text-gray-500">
                        <div class="w-[80px]">订单号:</div>
                        <div
                          class="w-full mr-2"
                          style="border-bottom: 1px solid gray"
                        >
                          {{ dealMore.systemOrderNo }}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="mt-4 w-full" v-if="isDealRefund">
                    <div class="text-sm m-0 w-full grid grid-cols-2 mb-2">
                      <div class="flex">
                        <div class="mr-2">退款详情</div>
                        <div class="w-[70px]">退款状态:</div>
                        <div
                          class="w-1/4 mr-2"
                          style="border-bottom: 1px solid gray"
                        >
                          <span
                            v-if="dealRefund?.returnCode !== 200"
                            class="text-yellow-600"
                            >{{ dealRefund?.refundStatus }}</span
                          >
                          <span v-else class="text-green-600">已退款</span>
                        </div>
                      </div>
                      <div class="w-full mr-2 text-right">
                        {{ YYYYMMDD(dealRefund.createTime) }}
                      </div>
                    </div>
                    <div
                      class="grid grid-cols-2 w-full border border-solid border-gray-300 p-2"
                    >
                      <div class="flex text-gray-500">
                        <div class="w-[80px]">退款金额:</div>
                        <div
                          class="w-full mr-2"
                          style="border-bottom: 1px solid gray"
                        >
                          &yen;{{
                            amountFormatRatio(dealRefund?.dealAmount / 100)
                          }}
                        </div>
                      </div>
                      <div class="flex text-gray-500">
                        <div class="w-[80px]">订单金额:</div>
                        <div
                          class="w-full mr-2"
                          style="border-bottom: 1px solid gray"
                        >
                          &yen;{{
                            amountFormatRatio(dealRefund?.orderAmount / 100)
                          }}
                        </div>
                      </div>
                      <div class="flex text-gray-500">
                        <div class="w-[80px]">退款单号:</div>
                        <div
                          class="w-full mr-2"
                          style="border-bottom: 1px solid gray"
                        >
                          {{ dealRefund.outRefundNo }}
                        </div>
                      </div>
                      <div class="flex text-gray-500">
                        <div class="w-[80px]">退款原因:</div>
                        <div
                          class="w-full mr-2"
                          style="border-bottom: 1px solid gray"
                        >
                          {{ dealRefund.refundReasonName }}
                        </div>
                      </div>
                      <div class="flex text-gray-500">
                        <div class="w-[80px]">退款信息:</div>
                        <div
                          class="w-full mr-2"
                          style="border-bottom: 1px solid gray"
                        >
                          {{ dealRefund.returnMsg }}
                        </div>
                      </div>
                    </div>
                  </div>
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item v-if="!isReadonly">
                  <el-button
                    @click="submitForm"
                    type="primary"
                    :disabled="isReadonly"
                    v-loading="loading"
                  >
                    提交
                  </el-button>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-col>
      </el-row>
    </div>
    <append
      v-if="dialog.refund"
      :open="dialog.refund"
      :title="dialogTitle"
      :data="form"
      @close="dialog.refund = false"
      @submit="addDeal"
    />
  </div>
</template>
<script setup>
import { useBottomBar } from '@/hooks'
import { ElButton, ElMessage } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
import append from './append'
import { AdminAPI, AppAPI } from '@api/index'
import { onActivated } from 'vue'
import { amountFormatRatio, YYYYMMDD } from '@qiyin/utils'
import { afterSubmit } from '@/hooks'

const dialog = reactive({
  refund: false
})
const dialogTitle = ref('')
const route = useRoute()
const router = useRouter()
const form = reactive({
  dealType: '',
  order: {},
  remark: ''
})
const formRef = ref()
const dealRecord = ref(null)
const useSubmit = afterSubmit()
const loading = ref(false)
const OrderNo = ref(route.query?.afterSaleOrderNo)
const initLoading = ref(false)
const title = reactive({
  AfterAppend: '售后处理',
  AfterEdit: '售后处理编辑',
  AfterDetail: '售后处理详情'
})

const isReadonly = computed(() =>
  route.name === ROUTE_NAME_ENUM.AFTER_DETAIL_ROUTE ? true : false
)

const categories = ref([])
const { proxy } = getCurrentInstance()

const rules = reactive({
  dealType: [
    {
      required: true,
      message: '缺少处理类型',
      trigger: 'change'
    }
  ],
  resource: [
    {
      required: true,
      message: '缺少处理方式',
      trigger: 'change'
    }
  ],
  remark: [
    {
      message: '缺少属性备注',
      trigger: 'blur'
    }
  ]
})

const isExpress = ref(false)
const isDealMore = ref(false)
const isDealRefund = ref(false)
const dealExpress = reactive({
  expressId: 0,
  systemOrderNo: '',
  orderAmount: 0,
  createTime: '',
  createUser: 0,
  factoryAddressId: 0,
  expressNo: '',
  expressFee: 0,
  repoChecked: 0,
  dealId: 0
})
const dealMore = reactive({
  moreId: 0,
  systemOrderNo: '',
  orderAmount: 0,
  dealAmount: 0,
  createTime: '',
  createUser: 0,
  moreSettlementNo: '',
  dealId: 0
})
const dealRefund = reactive({
  refundId: 0,
  systemOrderNo: '',
  orderAmount: 0,
  dealAmount: 0,
  createTime: '',
  createUser: 0,
  orderSettlementNo: '',
  outRefundNo: '',
  refundReason: '',
  requestJson: '',
  responseJson: '',
  thirdRefundNo: '',
  refundFee: '',
  returnCode: '',
  returnMsg: '',
  dealId: 0
})

async function submitForm() {
  const valid = await formRef.value.validate()
  if (!valid) return
  loading.value = true

  let body = {
    dealType: form.resource,
    dealEventReason: form.dealType,
    dealRemark: form.remark,
    afterSaleOrderNo: form.afterSaleOrderNo,
    dealExpress: { ...dealExpress.value },
    dealMore: { ...dealMore.value },
    dealRefund: { ...dealRefund.value }
  }
  // // 清空 dealExpress 内容
  // Object.keys(dealExpress).forEach((key) => {
  //   dealExpress[key] = typeof dealExpress[key] === 'number' ? 0 : ''
  // })
  // // 清空 dealMore 内容
  // Object.keys(dealMore).forEach((key) => {
  //   dealMore[key] = typeof dealMore[key] === 'number' ? 0 : ''
  // })
  // // 清空 dealRefund 内容
  // Object.keys(dealRefund).forEach((key) => {
  //   dealRefund[key] = typeof dealRefund[key] === 'number' ? 0 : ''
  // })
  // // 清空显示标志
  // isExpress.value = false
  // isDealMore.value = false
  // isDealRefund.value = false
  let message = ''
  switch (body.dealEventReason) {
    // 仅退款：必须有 dealExpress
    case 'GC-REFUND':
      if (Object.keys(body.dealExpress).length === 0) {
        message = '未关联操作'
      }
      // 清空 dealExpress 内容
      Object.keys(dealExpress).forEach((key) => {
        dealExpress[key] = typeof dealExpress[key] === 'number' ? 0 : ''
      })
      // 清空 dealRefund 内容
      Object.keys(dealRefund).forEach((key) => {
        dealRefund[key] = typeof dealRefund[key] === 'number' ? 0 : ''
      })
      break

    // 补款补单：必须有 dealMore
    case 'GC-REPAIR':
      if (Object.keys(body.dealMore).length === 0) {
        message = '未关联操作'
      }
      // 清空 dealExpress 内容
      Object.keys(dealExpress).forEach((key) => {
        dealExpress[key] = typeof dealExpress[key] === 'number' ? 0 : ''
      })
      // 清空 dealRefund 内容
      Object.keys(dealRefund).forEach((key) => {
        dealRefund[key] = typeof dealRefund[key] === 'number' ? 0 : ''
      })
      break

    // 退货退款：必须有 dealRefund
    case 'GC-RETURNS':
      if (Object.keys(body.dealRefund).length === 0) {
        message = '未关联操作'
      }
      Object.keys(dealMore).forEach((key) => {
        dealMore[key] = typeof dealMore[key] === 'number' ? 0 : ''
      })
      break
    // 买家撤回 或 双方协商一致：不做强校验
    case 'GC-WITHDRAW':
    case 'GC-CONSULT':
      message = ''
      break
    default:
      message = ''
      break
  }

  // if (message) {
  //   ElMessage.error(message)
  //   loading.value = false
  //   console.log(body)
  //   return
  // }

  // console.log(body)
  // return
  const res = await AdminAPI.saveDealRecord(body)
  if (res.code === 200) {
    ElMessage.success('操作成功')
    proxy.$tab.closePage().then(() => {
      router.replace({ name: ROUTE_NAME_ENUM.AFTER_ROUTE })
    })

    // useSubmit({to:ROUTE_NAME_ENUM.AFTER_ROUTE})
  }
  loading.value = false
}
const repoCheck = async () => {
  const res = await AdminAPI.checkWarehouse({
    afterSaleOrderNo: form.afterSaleOrderNo
  })
  if (res.code === 200) {
    ElMessage.success('已确认')
    init()
  }
}
const remark = reactive({
  refund: '',
  more: '',
  express: ''
})

// 添加退货单 补款单 退款单
function addDeal(data) {
  dialog.refund = false

  // // 清空所有字段
  // form.dealRefund = null
  // form.dealMore = null
  // form.dealExpress = null
  // form.remark = data.remark || ''
  // remark.refund = ''
  // remark.more = ''
  // remark.express = ''

  // const title = dialogTitle.value
  // const body = data.body || {}

  // if (title === '创建退款单') {
  //   form.dealRefund = body.dealRefund
  //   remark.refund = data.remark
  // } else if (title === '创建补款单') {
  //   form.dealMore = body.dealMore
  //   remark.more = data.remark
  // } else if (title === '创建退货单') {
  //   form.dealExpress = body.dealExpress
  //   remark.express = data.remark
  // }
  // 一种关联操作的处理描述
  if (dialogTitle.value === '创建退款单') {
    dealRefund.value = data.body.dealRefund
    remark.refund = data.remark
    form.remark = data.remark
  }
  if (dialogTitle.value === '创建补款单') {
    dealMore.value = data.body.dealMore
    remark.more = data.remark
    form.remark = data.remark
  }
  if (dialogTitle.value === '创建退货单') {
    dealExpress.value = data.body.dealExpress
    remark.express = data.remark
    form.remark = data.remark
  }
}

function resetFormData() {
  // // 清空 dealExpress 内容
  // Object.keys(dealExpress).forEach((key) => {
  //   dealExpress[key] = typeof dealExpress[key] === 'number' ? 0 : ''
  // })
  // // 清空 dealMore 内容
  // Object.keys(dealMore).forEach((key) => {
  //   dealMore[key] = typeof dealMore[key] === 'number' ? 0 : ''
  // })
  // // 清空 dealRefund 内容
  // Object.keys(dealRefund).forEach((key) => {
  //   dealRefund[key] = typeof dealRefund[key] === 'number' ? 0 : ''
  // })
  // // 清空显示标志
  // isExpress.value = false
  // isDealMore.value = false
  // isDealRefund.value = false
}
function refundList(data) {
  // console.log(data)
  resetFormData()
  dialogTitle.value = data
  dialog.refund = true
}

async function getCategoryList() {
  const res = await AppAPI.getMarketConfig({ num: 6 })
  categories.value = res
}

async function init() {
  initLoading.value = true
  if (route.query?.afterSaleOrderNo) {
    const res = await AdminAPI.getSaleOrderDetails({
      afterSaleOrderNo: route.query.afterSaleOrderNo
    })
    Object.assign(form, res.data)
    form.resource = res.data?.dealRecord ? res.data?.dealRecord.dealType : ''
    form.dealType = res.data?.dealRecord
      ? res.data?.dealRecord.dealEventReason
      : ''
    form.remark = res.data?.dealRecord ? res.data?.dealRecord.dealRemark : ''

    //  退款 补款 退货单
    if (!isReadonly.value) {
      dealExpress.value = res.data?.dealRecord
        ? res.data?.dealRecord.dealExpress
        : {}
      dealMore.value = res.data?.dealRecord ? res.data?.dealRecord.dealMore : {}
      dealRefund.value = res.data?.dealRecord
        ? res.data?.dealRecord.dealRefund
        : {}
    } else {
      // 退款 补款 退货
      if (res.data?.dealRecord?.dealExpress) {
        isExpress.value = true
        for (const key in res.data?.dealRecord.dealExpress) {
          dealExpress[key] = res.data?.dealRecord.dealExpress[key]
        }
      }
      if (res.data?.dealRecord?.dealMore) {
        isDealMore.value = true
        for (const key in res.data?.dealRecord.dealMore) {
          dealMore[key] = res.data?.dealRecord.dealMore[key]
        }
      }
      if (res.data?.dealRecord?.dealRefund) {
        isDealRefund.value = true
        for (const key in res.data?.dealRecord.dealRefund) {
          dealRefund[key] = res.data?.dealRecord.dealRefund[key]
        }
      }
    }

    form.totalPrice = amountFormatRatio(form.totalPrice / 100)
    const data = await AdminAPI.getOrderMainDetails({
      systemOrderNo: form.systemOrderNo
    })
    Object.assign(form.order, data.data)

    form.order.orderAdvancePayAmount = amountFormatRatio(
      form.order.orderAdvancePayAmount / 100
    )
    form.order.logisticsCostAmount = amountFormatRatio(
      form.order.logisticsCostAmount / 100
    )
    form.order.orderEstimatePayAmount = amountFormatRatio(
      form.order.orderEstimatePayAmount / 100
    )
    form.order.orderActualPayAmount = amountFormatRatio(
      form.order.orderActualPayAmount / 100
    )
  }
  getCategoryList()
  initLoading.value = false
}

init()

onActivated(() => {
  resetFormData()
  if (OrderNo.value !== route.query?.afterSaleOrderNo) {
    init()
    OrderNo.value = route.query.afterSaleOrderNo
  }
})
</script>
<style lang="scss" scoped>
:deep(.el-form-item__label) {
  font-weight: 700;
}
.append-header {
  display: flex;
  align-items: center;

  .el-icon {
    font-size: 1.3rem;
    margin-right: 8px;
    cursor: pointer;
  }
}

.attribute-type-container {
  border: 1px solid #cccccc;
  padding: 14px 40px;
}

.table-wrapper {
  width: 100%;
}
</style>

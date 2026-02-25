<template>
  <div>
    <el-form ref="formRef" label-width="100px" v-bind="getFormProps()">
      <div
        class="grid grid-cols-4 xl:grid-cols-2 sm:grid-cols-1 gap-x-10 gap-y-2 items-start"
      >
        <form-item v-for="(item, key) in modelForm" :key="key" :prop="key" />
      </div>
    </el-form>
  </div>
</template>

<script setup lang="jsx">
import {
  refType,
  type,
  orderStatus,
  refundStatus,
  flag,
  businessType,
  orderSource,
  deliveryType,
  mark2
} from '../jsonConfig.js'
import to from 'await-to-js'
import dayjs from 'dayjs'
import {
  amountFormat,
  amountFormatter,
  timeFormat,
  YYYYMMDD
} from '@qiyin/utils'
import { useFormItem, useCreateInstance } from '@/hooks'
const formRef = ref(null)
const createInstance = useCreateInstance()
const prop = defineProps({
  detail: {
    type: Object,
    default: () => ({})
  }
})
const formList = ref([
  {
    label: '订单ID',
    key: 'refOid',
    type: 'string',
    props: {
      disabled: true
    },
    value: prop.detail?.refOid
  },
  {
    label: '订单类型',
    key: 'type',
    type: 'select',
    props: {
      disabled: true
    },
    value: prop.detail?.type,
    options: computed(() => {
      return type
    })
  },
  {
    label: '平台类型',
    key: 'refType',
    type: 'select',
    props: {
      disabled: true
    },
    value: prop.detail?.refType,
    options: computed(() => {
      return refType
    })
  },
  {
    label: '订单状态',
    key: 'status',
    type: 'select',
    props: {
      disabled: true
    },
    value: prop.detail?.status,
    options: computed(() => {
      return orderStatus
    })
  },
  {
    label: '店铺编码',
    key: 'posCode',
    type: 'string',
    props: {
      disabled: true
    },
    value: prop.detail?.posCode
  },
  {
    label: '订单来源',
    key: 'orderSource',
    type: 'select',
    props: {
      disabled: true
    },
    value: prop.detail?.orderSource,
    options: computed(() => {
      return orderSource
    })
  },
  {
    label: '应收金额',
    key: 'totalFee',
    type: 'string',
    props: {
      disabled: true,
      formatter: (v) => amountFormatter(v / 100)
    },
    value: prop.detail?.totalFee
  },
  {
    label: '实付金额',
    key: 'payment',
    type: 'string',
    props: {
      disabled: true,
      formatter: (v) => amountFormatter(v / 100)
    },
    value: prop.detail?.payment
  },
  {
    label: '实收金额',
    key: 'receivedPayment',
    type: 'string',
    props: {
      disabled: true,
      formatter: (v) => amountFormatter(v / 100)
    },
    value: prop.detail?.receivedPayment
  },
  {
    label: '原价合计',
    key: 'totalPrice',
    type: 'string',
    props: {
      disabled: true,
      formatter: (v) => amountFormatter(v / 100)
    },
    value: prop.detail?.totalPrice
  },
  {
    label: '售价合计',
    key: 'totalSellPrice',
    type: 'string',
    props: {
      disabled: true,
      formatter: (v) => amountFormatter(v / 100)
    },
    value: prop.detail?.totalSellPrice
  },
  {
    label: '快递费用',
    key: 'postFee',
    type: 'string',
    props: {
      disabled: true,

      formatter: (v) => amountFormatter(v / 100)
    },
    value: prop.detail?.postFee
  },
  {
    label: '快递费用',
    key: 'serviceFee',
    type: 'string',
    props: {
      disabled: true,
      formatter: (v) => amountFormatter(v / 100)
    },
    value: prop.detail?.serviceFee
  },
  {
    label: '优惠金额',
    key: 'discountFee',
    type: 'string',
    props: {
      disabled: true,
      formatter: (v) => amountFormatter(v / 100)
    },
    value: prop.detail?.discountFee
  },
  {
    label: '下单时间',
    key: 'orderTime',
    type: 'string',
    props: {
      disabled: true
    },
    value: YYYYMMDD(prop.detail?.orderTime)
  },
  {
    label: '支付时间',
    key: 'payTime',
    formatter: timeFormat,
    type: 'string',
    value: YYYYMMDD(prop.detail?.payTime),
    props: {
      disabled: true
    }
  },
  {
    label: '发货时间',
    key: 'shippingTime',
    value: YYYYMMDD(prop.detail?.shippingTime),
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '完成时间',
    key: 'finishTime',
    type: 'string',
    props: {
      disabled: true
    },
    value: YYYYMMDD(prop.detail?.finishTime)
  },
  {
    label: '预计发货时间',
    key: 'deliveryTime',
    value: YYYYMMDD(prop.detail?.deliveryTime),
    type: 'date',
    props: {
      disabled: true,
      type: 'datetime'
    }
  },
  {
    label: '最晚发货时间',
    key: 'latestDeliveryTime',
    value: YYYYMMDD(prop.detail?.latestDeliveryTime),
    type: 'date',
    props: {
      disabled: true,
      type: 'datetime'
    }
  },
  {
    label: '收件人地址',
    key: 'receiverCountry',
    type: 'string',
    props: {
      disabled: true
    },
    value: prop.detail?.receiverCountry,
    render(h, { row }) {
      return (
        <div class="px-2 py-0.5 w-full border border-solid text-gray-400 border-gray-200 bg-gray-100">
          {prop.detail?.receiverCountry +
            prop.detail?.receiverState +
            prop.detail?.receiverCity +
            prop.detail?.receiverDistrict +
            prop.detail?.receiverTown}
        </div>
      )
    }
  },
  {
    label: '收件人地址',
    key: 'receiverCountry',
    type: 'string',
    props: {
      disabled: true
    },
    value: prop.detail?.receiverCountry,
    render(h, { row }) {
      return (
        <div class="px-2 py-0.5 w-full border border-solid text-gray-400 border-gray-200 bg-gray-100">
          {prop.detail?.receiverCountry +
            prop.detail?.receiverState +
            prop.detail?.receiverCity +
            prop.detail?.receiverDistrict +
            prop.detail?.receiverTown}
        </div>
      )
    }
  },
  {
    label: '收件人',
    key: 'receiverName',
    type: 'string',
    props: {
      disabled: true
    },
    value: prop.detail?.receiverName
  },
  {
    label: '收件人手机号',
    key: 'receiverMobile',
    type: 'string',
    props: {
      disabled: true
    },
    value: prop.detail?.receiverMobile
  },
  {
    label: '售后状态',
    key: 'refundStatus',
    type: 'select',
    props: {
      disabled: true
    },
    value: prop.detail?.refundStatus,
    options: computed(() => {
      return refundStatus
    })
  },
  {
    label: '买家昵称',
    key: 'openBuyerNick',
    type: 'string',
    props: {
      disabled: true
    },
    value: prop.detail?.openBuyerNick
  },
  {
    label: '买家备注',
    key: 'buyerMemo',
    type: 'string',
    props: {
      disabled: true,
      type: 'textarea'
    },
    value: prop.detail?.buyerMemo
  },
  {
    label: '卖家昵称',
    key: 'openSellerNick',
    type: 'string',
    props: {
      disabled: true
    },
    value: prop.detail?.openSellerNick
  },
  {
    label: '卖家备注',
    key: 'sellerMemo',
    type: 'string',
    props: {
      disabled: true
    },
    value: prop.detail?.sellerMemo
  },
  {
    label: '物流公司编码',
    key: 'logisticsPartnerCode',
    type: 'string',
    props: {
      disabled: true
    },
    value: prop.detail?.logisticsPartnerCode
  },
  {
    label: '物流单号',
    key: 'logisticsOrderNo',
    type: 'string',
    props: {
      disabled: true
    },
    value: prop.detail?.logisticsOrderNo
  },
  {
    label: '平台仓库编码',
    key: 'refWhsCode',
    type: 'string',
    props: {
      disabled: true
    },
    value: prop.detail?.refWhsCode
  },
  {
    label: '交易类型',
    key: 'businessType',
    type: 'select',
    props: {
      disabled: true
    },
    value: prop.detail?.businessType,
    options: computed(() => {
      return businessType
    })
  },
  {
    label: '发货方式',
    key: 'deliveryType',
    type: 'select',
    props: {
      disabled: true
    },
    value: prop.detail?.deliveryType,
    options: computed(() => {
      return deliveryType
    })
  },
  {
    label: '集运类型',
    key: 'consolidateType',
    type: 'string',
    props: {
      disabled: true
    },
    value: prop.detail?.consolidateType
  },
  {
    label: '平台服务费',
    key: 'platServiceFee',
    type: 'string',
    props: {
      disabled: true
    },
    value: prop.detail?.platServiceFee
  },
  {
    label: '订单标记',
    key: 'mark2',
    type: 'select',
    props: {
      disabled: true
    },
    value: prop.detail?.mark2,
    options: computed(() => {
      return mark2
    })
  },
  {
    label: '订单旗帜',
    key: 'flag',
    type: 'select',
    props: {
      disabled: true
    },
    value: prop.detail?.flag,
    options: computed(() => {
      return flag
    })
  },
  {
    label: '修改时间',
    key: 'modifyTime',
    type: 'string',
    props: {
      disabled: true
    },
    value: YYYYMMDD(prop.detail?.modifyTime)
  },
  {
    label: '创建时间',
    key: 'createTime',
    type: 'string',
    props: {
      disabled: true
    },
    value: YYYYMMDD(prop.detail?.createTime)
  }
])
const { modelForm, formItems, formItem, getFormProps } = useFormItem(
  formList.value
)
defineExpose({
  modelForm: async () => {
    let x = await formRef.value?.validate()
    return modelForm
  }
})
</script>

<style scoped></style>

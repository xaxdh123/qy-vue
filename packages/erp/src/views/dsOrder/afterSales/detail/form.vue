<template>
  <div>
    <el-form
      ref="formRef"
      label-width="120px"
      v-bind="getFormProps()"
      class="pr-10 pl-10"
    >
      <div class="grid grid-cols-4 gap-x-10 gap-y-2 items-start">
        <form-item v-for="(item, key) in modelForm" :key="key" :prop="key" />
      </div>
    </el-form>
    <div v-if="prop.detail?.itemList.length > 0" class="ml-10 mr-10 mt-10">
        <h3 class="orders-title">订单详情</h3>
        <div class="ml-4 mr-4">
            <qy-table
                ref="tableRef"
                :data="prop.detail.itemList"
                border
                tooltip-effect="dark"
                row-key="produceFlowId"
            >
                <cols />
            </qy-table>
                
        </div>
    </div>
  </div>
</template>

<script setup lang="jsx">
import {
  interceptStatus,
  interceptInvestor,
  refPlatform,
  refType,
  type,
  orderStatus,
  refundPhase,
  afterStatus,
  mafterStatus,
  refundStatus
} from '../jsonConfig.js'
import to from 'await-to-js'
import dayjs from 'dayjs'
import { timeFormat, amountFormatter } from '@qiyin/utils'
import { useCol } from '@qiyin/hooks'
import { useFormItem, useCreateInstance } from '@/hooks'
const formRef = ref(null)
const tableRef = ref(null)
const createInstance = useCreateInstance()
const prop = defineProps({
  detail: {
    type: Object,
    default: () => ({})
  }
})
const { cols } = useCol([
  {
    label: '平台售后单id',
    prop: 'refAid'
  },
  {
    label: '平台售后子单id',
    prop: 'refAlId'
  },
  {
    label: '平台订单id',
    prop: 'refOid'
  },
  {
    label: '平台子订单id',
    prop: 'refOlId'
  },
  {
    label: '总收入',
    formatter: (r, c, v) => amountFormatter(v / 100),
    prop: 'totalFee'
  },
  {
    label: '退款金额',
    formatter: (r, c, v) => amountFormatter(v / 100),
    prop: 'refundFee'
  },
  {
    label: '单价',
    formatter: (r, c, v) => amountFormatter(v / 100),
    prop: 'price'
  },
  {
    label: '商品数量',
    prop: 'num'
  },
  {
    label: '平台SPU_ID',
    prop: 'refSpuId'
  },
  {
    label: '平台SKU_ID',
    prop: 'refSkuId'
  },
  {
    label: '商家编码',
    prop: 'outerId'
  },
  {
    label: '商品标题',
    prop: 'title'
  },
  {
    label: '购买的sku',
    prop: 'refBoughtSkuId'
  },
  {
    label: '商品退款状态',
    prop: 'refundStatus',
    render(h, { row }) {
      return (
        <div>
          {
            refundStatus.reduce(function (obj, item) {
              obj[item.value] = item.label
              return obj
            }, {})[row.refundStatus]
          }
        </div>
      )
    }
  }
],
  {
    showOverflowTooltip: true
  })
const formList = ref([
  {
    label: '店铺编码',
    key: 'posCode',
    type: 'select',
    props: {
      disabled: true
    },
    value: prop.detail?.posCode
  },
  {
    label: '平台售后单号',
    key: 'refAid',
    props: {
      disabled: true
    },
    value: prop.detail?.refAid,
    type: 'string'
  },
  {
    label: '售后类型',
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
    label: '平台订单号',
    key: 'refOid',
    props: {
      disabled: true
    },
    value: prop.detail?.refOid,
    type: 'string'
  },
  {
    label: '店铺平台类型',
    key: 'refPlatform',
    type: 'select',
    props: {
      disabled: true
    },
    value: prop.detail?.refPlatform,
    options: computed(() => {
      return refPlatform
    })
  },
  {
    label: '订单状态',
    key: 'orderStatus',
    type: 'select',
    props: {
      disabled: true
    },
    value: prop.detail?.orderStatus,
    options: computed(() => {
      return orderStatus
    })
  },
  {
    label: '退款阶段',
    key: 'refundPhase',
    type: 'select',
    props: {
      disabled: true
    },
    value: prop.detail?.refundPhase,
    options: computed(() => {
      return refundPhase
    })
  },
  {
    label: '子平台类型',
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
    label: '物流包裹拦截状态',
    key: 'interceptStatus',
    type: 'select',
    props: {
      disabled: true
    },
    value: prop.detail?.interceptStatus,
    options: computed(() => {
      return interceptStatus
    })
  },
  {
    label: '物流包裹拦截出资者',
    key: 'interceptInvestor',
    type: 'select',
    props: {
      disabled: true
    },
    value: prop.detail?.interceptInvestor,
    options: computed(() => {
      return interceptInvestor
    })
  },
  {
    label: '平台商家昵称',
    key: 'openSellerNick',
    props: {
      disabled: true
    },
    value: prop.detail?.openSellerNick,
    type: 'string'
  },
  {
    label: '平台买家昵称',
    key: 'openBuyerNick',
    props: {
      disabled: true
    },
    value: prop.detail?.openBuyerNick,
    type: 'string'
  },
  {
    label: '订单总费用',
    key: 'totalFee',
    props: {
      disabled: true
    },
    value: amountFormatter( prop.detail?.totalFee / 100),
    type: 'string'
  },
  {
    label: '退款金额',
    key: 'refundFee',
    props: {
      disabled: true
    },
    value: amountFormatter(prop.detail?.refundFee / 100 ),
    type: 'string'
  },
  {
    label: '物流公司',
    key: 'logisticsCompany',
    props: {
      disabled: true
    },
    value: prop.detail?.logisticsCompany,
    type: 'string'
  },
  {
    label: '物流单号',
    key: 'logisticsOrderNo',
    props: {
      disabled: true
    },
    value: prop.detail?.logisticsOrderNo,
    type: 'string'
  },
  {
    label: '创建时间',
    key: 'createTime',
    props: {
      disabled: true
    },
    value: dayjs(new Date(prop.detail?.createTime)).format(
      'YYYY-MM-DD HH:mm:ss'
    ),
    type: 'string'
  },
  {
    label: '更新时间',
    key: 'updateTime',
    props: {
      disabled: true
    },
    value: dayjs(new Date(prop.detail?.updateTime)).format(
      'YYYY-MM-DD HH:mm:ss'
    ),
    type: 'string'
  },
  {
    label: '平台退款申请时间',
    key: 'refundCreateTime',
    props: {
      disabled: true
    },
    value: dayjs(new Date(prop.detail?.refundCreateTime)).format(
      'YYYY-MM-DD HH:mm:ss'
    ),
    type: 'string'
  },
  {
    label: '平台退款更新时间',
    key: 'refundUpdateTime',
    props: {
      disabled: true
    },
    value: dayjs(new Date(prop.detail?.refundUpdateTime)).format(
      'YYYY-MM-DD HH:mm:ss'
    ),
    type: 'string'
  },
  {
    label: '退款原因',
    key: 'reason',
    props: {
      disabled: true
    },
    value: prop.detail?.reason,
    type: 'string'
  },
  {
    label: '退款说明',
    key: 'desc',
    props: {
      disabled: true
    },
    value: prop.detail?.desc,
    type: 'string'
  },
  {
    label: '售后状态',
    key: 'afterStatus',
    type: 'select',
    props: {
      disabled: true
    },
    value: prop.detail?.afterStatus,
    options: computed(() => {
      return afterStatus
    })
  },
  {
    label: '平台售后状态编码',
    key: 'statusCode',
    type: 'select',
    props: {
      disabled: true
    },
    value: prop.detail?.statusCode,
    options: computed(() => {
      return mafterStatus
    })
  },
  {
    label: '平台售后状态描述',
    key: 'statusName',
    type: 'string',
    props: {
      disabled: true
    },
    value: prop.detail?.statusName
  },
  {
    label: '退款成功时间',
    key: 'refundUpdateTime',
    props: {
      disabled: true
    },
    value: dayjs(new Date(prop.detail?.refundTime)).format(
      'YYYY-MM-DD HH:mm:ss'
    ),
    type: 'string'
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

<style lang="postcss" scoped>
.orders-title {
  @apply border-blue-500 border-l-[6px] pl-2 border-solid
        border-t-0 border-b-0 border-r-0
        text-2xl;
}
</style>
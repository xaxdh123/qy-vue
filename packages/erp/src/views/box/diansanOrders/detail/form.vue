<template>
  <div>
    <h1 class="text-3xl"></h1>
    <el-form ref="formRef" label-width="110px" v-bind="formProps">
      <div class="grid grid-cols-4 lg:grid-cols-2 sm:grid-cols-1">
        <form-items disabled="true" />
      </div>
    </el-form>
  </div>
</template>

<script setup>
import { useFormItem } from '@qiyin/hooks'
import { amountFormatter } from '@qiyin/utils'
const props = defineProps({
  data: {
    type: Object,
    default: () => ({})
  }
})
const formRef = ref(null)

const { formItems, formProps } = useFormItem([
  {
    label: '三方订单id',
    key: 'thirdOrderNo',
    type: 'string',
    value: props.data.thirdOrderNo,
    props: {
      disabled: true
    }
  },
  {
    label: '货品分类',
    key: 'classify',
    type: 'string',
    value: props.data.classify,
    props: {
      disabled: true
    }
  },
  {
    label: '标志',
    key: 'markAndFlag',
    type: 'string',
    value: props.data.markAndFlag,
    props: {
      disabled: true
    }
  },
  {
    label: '店铺名称',
    key: 'storeName',
    type: 'string',
    value: props.data.storeName,
    props: {
      disabled: true
    }
  },
  {
    label: '客户网名',
    key: 'openBuyerNick',
    type: 'string',
    value: props.data.openBuyerNick,
    props: {
      disabled: true
    }
  },
  {
    label: '创建时间',
    key: 'createTime',
    type: 'date',
    value: props.data.createTime,
    props: {
      disabled: true
    }
  },
  {
    label: '订单完成状态',
    key: 'orderComplete',
    type: 'number',
    value: props.data.orderComplete,
    props: {
      disabled: true
    }
  },
  {
    key: 'thirdPlatform',
    label: '平台',
    type: 'string',
    value: props.data.thirdPlatform,
    props: {
      disabled: true
    }
  },
  {
    key: 'storeName',
    label: '店铺名称',
    type: 'string',
    value: props.data.storeName,
    props: {
      disabled: true
    }
  },
  {
    key: 'thirdUserNick',
    label: '业务员旺旺名',
    type: 'string',
    value: props.data.thirdUserNick,
    props: {
      disabled: true
    }
  },
  {
    key: 'logisticsName',
    label: '物流',
    type: 'string',
    value: props.data.logisticsName,
    props: {
      disabled: true
    }
  },
  {
    key: 'logisticsOrderNo',
    label: '物流单号',
    type: 'string',
    value: props.data.logisticsOrderNo,
    props: {
      disabled: true
    }
  },
  {
    key: 'refFullArea',
    label: '平台省市区/县',
    type: 'string',
    value: props.data.refFullArea,
    props: {
      disabled: true
    }
  },
  {
    key: 'receiverAddress',
    label: '详细地址',
    type: 'string',
    value: props.data.receiverAddress,
    props: {
      disabled: true
    }
  },
  {
    key: 'receiverName',
    label: '收件人姓名',
    type: 'string',
    value: props.data.receiverName,
    props: {
      disabled: true
    }
  },
  {
    key: 'receiverMobile',
    label: '手机',
    type: 'string',
    value: props.data.receiverMobile,
    props: {
      disabled: true
    }
  },
  {
    key: 'openBuyerNick',
    label: '客户网名',
    type: 'string',
    value: props.data.openBuyerNick,
    props: {
      disabled: true
    }
  },
  {
    key: 'payType',
    label: '支付方式',
    type: 'string',
    value: props.data.payType,
    props: {
      disabled: true
    }
  },
  {
    key: 'serialNo',
    label: '支付单号',
    type: 'string',
    value: props.data.serialNo,
    props: {
      disabled: true
    }
  },
  {
    key: 'postFee',
    label: '邮费',
    type: 'string',
    value: amountFormatter(props.data.postFee / 100),
    props: {
      disabled: true
    }
  },
  {
    key: 'totalSellPrice',
    label: '售价合计',
    type: 'string',
    value: amountFormatter(props.data.totalSellPrice / 100),
    props: {
      disabled: true
    }
  },
  {
    key: 'totalFee',
    label: '订单应收金额',
    type: 'string',
    value: amountFormatter(props.data.totalFee / 100),
    props: {
      disabled: true
    }
  },
  {
    key: 'totalPay',
    label: '付款金额',
    type: 'string',
    value: amountFormatter(props.data.totalPay / 100),
    props: {
      disabled: true
    }
  },
  {
    key: 'auditName',
    label: '客审操作人',
    type: 'string',
    value: props.data.auditName,
    props: {
      disabled: true
    }
  },
  {
    key: 'auditTime',
    label: '客审时间',
    type: 'string',
    value: props.data.auditTime,
    props: {
      disabled: true
    }
  },
  {
    key: 'finAuditName',
    label: '财审操作人',
    type: 'string',
    value: props.data.finAuditName,
    props: {
      disabled: true
    }
  },
  {
    key: 'finAuditTime',
    label: '财审时间',
    type: 'string',
    value: props.data.finAuditTime,
    props: {
      disabled: true
    }
  },
  {
    key: 'designNames',
    label: '设计师',
    type: 'string',
    value: props.data.designNames,
    props: {
      disabled: true
    }
  },
  {
    key: 'manuscriptType',
    label: '稿件类型',
    type: 'string',
    value: props.data.manuscriptType,
    props: {
      disabled: true
    }
  },
  {
    key: 'latestDeliveryTime',
    label: '承诺发货时间',
    type: 'string',
    value: props.data.latestDeliveryTime,
    props: {
      disabled: true
    }
  },
  {
    key: 'sellerMemo',
    label: '客服备注',
    type: 'string',
    value: props.data.sellerMemo,
    props: {
      disabled: true
    }
  },
  {
    key: 'buyerMemo',
    label: '买家留言',
    type: 'string',
    value: props.data.buyerMemo,
    props: {
      disabled: true
    }
  },
  {
    key: 'remark',
    label: '本地备注',
    type: 'string',
    value: props.data.remark,
    props: {
      disabled: true
    }
  },
  {
    key: 'orderComplete',
    label: '订单完成状态',
    type: 'string',
    value: props.data.orderComplete,
    props: {
      disabled: true
    }
  }
])
</script>
<style lang="postcss">
.orders-title {
  @apply border-blue-500 border-l-[6px] pl-2 border-solid
    border-t-0 border-b-0 border-r-0
    text-2xl;
}
</style>

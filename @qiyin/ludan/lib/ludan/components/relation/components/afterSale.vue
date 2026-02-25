<template>
    <div class="mr-4 ml-4">
        <qy-table
            :data="list"
            border
            height="600px"
            highlight-current-row="true"
            tooltip-effect="dark"
            @cell-dblclick="cellDblclick"
        >
            <cols />
        </qy-table>
    </div>
  </template>
  
  <script setup lang="jsx">
  import to from 'await-to-js'
  import { ElMessageBox, ElMessage, dayjs, ElDatePicker } from 'element-plus'
  import { useCol } from '@qiyin/hooks'
  import { timeFormat, YYYYMMDD, amountFormatter } from '@lib/utils'
  import qyDialog from '@lib/ludan/components/qyDialog'
  const emit = defineEmits(['getOrder'])
  const prop = defineProps({
    list: {
        type: Array,
        default: () => []
    }
  })
  const { cols } = useCol(
    [
      {
        label: '平台售后单号',
        prop: 'refAid',
        width: 160
      },
      {
        label: '店铺编码',
        prop: 'posCode',
        width: 160
      },
      {
        label: '买家昵称',
        prop: 'openBuyerNick',
        width: 160
      },
      {
        label: '商家昵称',
        prop: 'openSellerNick',
        width: 160
      },
      {
        label: '售后类型',
        prop: 'type',
        width: 160
      },
      {
        label: '订单状态',
        prop: 'orderStatus',
        width: 160
      },
      {
        label: '退款阶段',
        prop: 'refundPhase',
        width: 160
      },
      {
        label: '订单总费用',
        prop: 'totalFee',
        width: 160
      },
      {
        label: '退款原因',
        prop: 'reason',
        width: 160
      },
      {
        label: '退款说明',
        prop: 'desc',
        width: 160
      },
    ],
    {
      showOverflowTooltip: true
    }
  )
  function cellDblclick(pramas) {
    console.log({ pramas })
    emit('getOrder', pramas)
  }
  </script>
  
  <style scoped></style>
  
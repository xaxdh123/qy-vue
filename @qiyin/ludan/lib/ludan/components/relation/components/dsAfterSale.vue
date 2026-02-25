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
import { useCol } from '@lib/hooks'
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
      label: '店铺',
      prop: 'openSellerNick',
      width: 160
    },
    {
      label: '平台原始退款单号',
      prop: 'refAid',
      width: 160
    },
    {
      label: '原始订单号',
      prop: 'refOid',
      width: 160
    },
    {
      label: '平台',
      prop: 'refPlatform.name',
      width: 160
    },
    {
      label: '售后状态',
      prop: 'afterStatus.name',
      width: 160
    },
    {
      label: '退款类型',
      prop: 'type.name',
      width: 160
    },
    {
      label: '退款原因',
      prop: 'reason',
      width: 160
    },
    {
      label: '申请时间',
      prop: 'created',
      formatter: timeFormat,
      width: 160
    },
    {
      label: '创建时间',
      prop: 'createTime',
      formatter: timeFormat,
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

<template>
  <div>
    <div>
      <h2
        class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0"
      >
        任务记录单
      </h2>
      <div>
        <el-table
          row-key="index"
          ref="widgetsTableRef"
          :data="props.details.produceTaskOrderVoList[0].orderRecordList"
          border
        >
          <record-cols />
        </el-table>
      </div>
    </div>
    <div>
      <h2
        class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0"
      >
        大单详情
      </h2>
      <div>
        <el-table
          row-key="flowProduceNo"
          :data="props.details.produceFlowOrderList"
          height="100%"
          border
        >
          <orderCols />
        </el-table>
      </div>
    </div>
    <div>
      <h2
        class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0"
      >
        排单详情
      </h2>
      <div class="p-4 border border-solid border-gray-100 rounded" v-if="props.details.arrangeOrderNormalVoList">
        <ArrangeOrderDetail
          :detail="props.details.arrangeOrderNormalVoList[0]"
        />
      </div>
    </div>
    <el-dialog
      :model-value="!!selectWidget"
      @closed="selectWidget = null"
      top="20px"
      title="部件列表"
    >
      <widgets v-for="w in selectWidget" :widget="w" ref="widgetRef" />
    </el-dialog>
  </div>
</template>
<script setup lang="jsx">
import { useFormItem, useCol } from '@qiyin/hooks'
import { isEmpty, amountFormatter } from '@qiyin/utils'
import { useConfig } from '@/hooks'
import OrderDetail from '../../produce/list/orderDetail.vue'
import widgets from '@/components/qiyin/dadan/widgets/widgetDetail.vue'
import {
  orderList as orderLists,
  taskOrderList,
  typesettingList,
  produce
} from '@/utils/dataList.jsx'
import dayjs from 'dayjs'
import { ref } from 'vue'
import { ElButton } from 'element-plus'
import ArrangeOrderDetail from '@/components/ArrangeOrderDetail'

const props = defineProps({
  details: {
    type: Object,
    default: null
  }
})

const selectWidget = ref(null)

const { mapping, configs, getConfig } = useConfig(11)

const setNullValue = (val) => (isEmpty(val) ? '-' : val)
const { cols: orderCols } = useCol(produce, {
  showOverflowTooltip: true,
  width: 140,
  defaultValue: '-'
})

const { cols: typesettingCols } = useCol(typesettingList)

const { cols: recordCols } = useCol([
  {
    label: '记录单id',
    prop: 'taskRecordId',
    width: 80
  },
  {
    label: '任务提交人',
    prop: 'taskOperatorName'
  },
  {
    label: '任务执行人',
    prop: 'taskTargetUserName'
  },
  {
    label: '机器名称',
    prop: 'taskTargetMachineName'
  },
  {
    label: '任务数量',
    prop: 'taskTargetCount'
  },
  {
    label: '额外产生费用',
    prop: 'taskActualAmount',
    formatter: (r, c, v) => amountFormatter(v / 100)
  },
  {
    label: '外发单费用',
    prop: 'outgoFeeRecord'
  },
  {
    label: '提交时间',
    prop: 'taskOperatorTime',
    formatter(row, c, v) {
      return dayjs(v).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  {
    label: '任务单完成照片',
    prop: 'taskRecordImage',
    type: 'image'
  }
])

function handleClick(row) {
  console.log(row)
  selectWidget.value = row.prodList
}

const prod = orderLists.find((i) => i.prop === 'normalArrangeName')
prod.render = (h, { row }) => {
  return (
    <ElButton
      type="primary"
      text
      onClick={() => {
        handleClick(row)
      }}
    >
      {row.normalArrangeName}
    </ElButton>
  )
}
const { cols: arrangeOrderCols } = useCol(orderLists, {
  showOverflowTooltip: true
})
</script>

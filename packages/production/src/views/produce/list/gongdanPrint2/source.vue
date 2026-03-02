<template>
  <div>
    <div>
      <div class="flex">
        <div
          class="font-bold px-2 pt-1 border-r-0 border-t-0 text-red-600/80 border-l border-b border-solid border-[#000]"
        >
          <div class="w-[10px] mx-1">原材料</div>
        </div>
        <el-table
          :span-method="arraySpanMethod"
          border
          :data="sources.filter((i) => i.isHalfProduct === 0 && i.widgetId)"
        >
          <cols />
        </el-table>
      </div>
      <div class="flex relative -top-[1px]">
        <div
          class="font-bold px-2 pt-1 border-t-0 border-r-0 text-red-600/80 border border-solid border-[#000]"
        >
          <div class="w-[10px] mx-1">任务单</div>
        </div>
        <el-table :span-method="arraySpanMethod" border :data="tasks">
          <taskCols />
        </el-table>
      </div>
    </div>
  </div>
</template>
<script setup lang="jsx" name="Source">
import { useConfig } from '@/hooks'
import { KEY_TYPE_ENUM } from '@qiyin/components/productPreview'
import { useCol } from '@qiyin/hooks'
import { uniq } from 'lodash-es'
import { computed } from 'vue'
import QrcodeVue from 'qrcode.vue'
import dayjs from 'dayjs'
import { getAttrValue } from '@qiyin/utils'
import { parseRemarkText } from '@qiyin/components/remarkImage'
const props = defineProps({
  printData: {
    type: Array,
    default: () => [],
    validator: (value) => {
      return value.every(
        (item) => item.normalArrangeNo && item.arrangeOrderSourceList
      )
    }
  }
})

const { mapping, configs, getConfig } = useConfig(2)
getConfig()

const sources = computed(() => {
  let arr=[]
  props.printData.forEach((item)=>{
    item.arrangeOrder.forEach((i)=>{
      i.arrangeOrderSourceList.forEach((j)=>{
        let obj={
          arrangeOrder:i,
          ...j
        }
        arr.push(obj)
      })
    })
  })
  console.log(arr,555555)
  return arr
})
console.log(props)
const tasks = computed(() => {
  const tasks = props.printData
    .map((dadan) => {
      return dadan.arrangeOrder
        .map((aOrder) => {
          return aOrder.taskOrderVoList?.map((task) => {
            return {
              ...task,
              dadan,
              arrangeOrder: aOrder
            }
          })
        })
        .filter(Boolean)
    })
    .flat(3)
  let name
  for (let i = 0; i < tasks.length; i++) {
    const j = tasks[i]
    if (j.arrangeOrder.normalArrangeNo + j.dadan.data.flowProduceNo !== name) {
      j.span = tasks.filter(
        (i) =>
          i.arrangeOrder.normalArrangeNo === j.arrangeOrder.normalArrangeNo &&
          i.dadan.data.flowProduceNo === j.dadan.data.flowProduceNo
      ).length

      name = j.arrangeOrder.normalArrangeNo + j.dadan.data.flowProduceNo
    } else {
      j.span = 0
    }
  }
  return tasks
})

const { cols } = useCol(
  [
    {
      label: 'id',
      prop: 'sourceId',
      width: 40
    },
    {
      label: '排单号',
      prop: 'arrangeOrder.normalArrangeNo',
      width: 120,
      render(h, { row }) {
        return <div class="text-xs">{row.arrangeOrder.normalArrangeNo}</div>
      }
    },
    {
      label: '大版号',
      prop: 'arrangeOrder.typesettingNo',
      width: 120,
      render(h, { row }) {
        return <div class="text-xs">{row.arrangeOrder.typesettingNo}</div>
      }
    },
    {
      label: '部件名称',
      prop: 'widgetName',
      width: 95
    },
    {
      label: '物料编码',
      prop: 'sourceCode',
      width: 170
    },
    {
      label: '物料名称',
      prop: 'sourceName',
      width: 160
    },
    {
      label: '买纸尺寸',
      width: 90,
      render(h, { row }) {
        return row.pagerLength
          ? row.pagerLength + '*' + row.pagerWidth
          : '幅宽: ' + row.pagerWidth
      }
    },
    {
      label: '开数',
      prop: 'pagerCutCount',
      width: 50
    },
    {
      label: '上机尺寸',
      render(h, { row }) {
        return (row.sourceLength ?? '-') + '*' + (row.sourceWidth ?? '-')
      }
    },
    {
      label: '所需数',
      prop: 'pagerCount',
      width: 60
    },
    {
      label: '上机数',
      prop: 'sourceNeedCount',
      width: 60
    },
    {
      label: '备注',
      prop: 'sourceRemark'
    }
  ],
  { align: 'center' }
)

const { cols: taskCols } = useCol(
  [
    {
      label: '任务单号',
      prop: 'taskOrderNo',
      width: 70,
      render(h, { row }) {
        return '··' + row.taskOrderNo.slice(-6)
      }
    },
    {
      label: '外',
      prop: 'processType',
      width: 30,
      render(h, { row }) {
        return row.processType === 'TT-WF' ? '√' : ''
      }
    },
    {
      label: '工序',
      prop: 'processName',
      width: 100,
      render(h, { row }) {
        return row.processName.replace('工序', '')
      }
    },
    {
      label: '车间/机器',
      prop: 'machineName',
      width: 130,
      render(h, { row }) {
        return (row.workshopName ?? ' - ') + '/' + (row.machineName ?? ' - ')
      }
    },
    {
      label: '工艺',
      prop: 'craftAttrList',
      width: 200,
      render(h, { row }) {
        return row.craftAttrList
          ? uniq(
              row.craftAttrList.map(
                (i) =>
                  i.craftVo.craftAttrName +
                  (
                    i.craftVo?.erpAttrsList?.map((attr) => {
                      return `${attr.flowProductAttrName}[${getAttrValue(attr)}]`
                    }) ?? []
                  ).join(',')
              )
            ).join(',')
          : '-'
      },
      showOverflowTooltip: false
    },
    {
      label: '工艺要求',
      prop: 'craftAttrList',
      render(h, { row }) {
        return row.craftAttrList
          ? row.craftAttrList
              .map((i) => parseRemarkText(i.craftVo.craftAttrRemark).text)
              .filter(Boolean)
              .join(',')
          : '-'
      }
    },

    {
      label: '工期',
      prop: 'orderExtra.taskOrderPlanStartTime',
      width: 90,
      render(h, { row }) {
        return dayjs(new Date(row.orderExtra.taskOrderPlanStartTime)).format(
          'MM-DD HH:mm'
        )
      }
    },

    {
      label: '预出/入',
      prop: 'orderExtra.taskOrderPlanInputCount',
      width: 90,
      render(h, { row }) {
        return (
          row.orderExtra.taskOrderPlanOutputCount +
          '/' +
          row.orderExtra.taskOrderPlanInputCount
        )
      }
    },

    {
      label: '实出'
    },
    {
      label: '签名'
    },
    {
      label: '名称[扫码报工]',
      width: 120,
      prop: 'arrangeOrder.normalArrangeNo',
      render(h, { row }) {
        return (
          <div class="text-base">
            <QrcodeVue
              class="p-1"
              value={row.arrangeOrder.qrcodeArrange}
              size={80}
              level="L"
            />
            <div>{row.arrangeOrder.normalArrangeName}</div>
          </div>
        )
      }
    }
  ],
  { align: 'center', showOverflowTooltip: true }
)

function arraySpanMethod({ row, column, rowIndex, columnIndex }) {
  if (columnIndex === 10) {
    if (row.span) {
      return {
        rowspan: row.span,
        colspan: 1
      }
    } else {
      return {
        rowspan: 0,
        colspan: 0
      }
    }
  }
}

function remarkFormatter(v) {
  if (!v) return [null, null, null]
  const match = v.match(/(?:\[url\:(.*)?\])(.*)/)

  if (match) return match
  return [null, null, v]
}
</script>
<style scoped>
.el-table {
  border-collapse: collapse !important;
}

.el-table,
tr,
th,
td {
  border-right: 1px solid #000 !important;
  border-bottom: 1px solid #000 !important;
  border-left: 1px solid #000 !important;
}

:deep(.el-table td.el-table__cell, .el-table th.el-table__cell.is-leaf) {
  border-right: 1px solid #000 !important;
  border-bottom: 1px solid #000 !important;
}

:deep(
    .el-table .el-table__header-wrapper th,
    .el-table .el-table__fixed-header-wrapper th
  ) {
  height: auto !important;
  color: black !important;

  border-top: 1px solid #000 !important;
  border-right: 1px solid #000 !important;
  border-bottom: 1px solid #000 !important;
}

:deep(.el-scrollbar) {
  --el-scrollbar-opacity: 0.3;
  --el-scrollbar-bg-color: var(--el-text-color-secondary);
  --el-scrollbar-hover-opacity: 0.5;
  --el-scrollbar-hover-bg-color: var(--el-text-color-secondary);
  height: 100%;
  overflow: hidden;
  position: relative;
  border-bottom: 1px solid #000;
}
</style>

<template>
  <div>
    <div>
      <div class="flex border-t-[#000] border">
        <div class="mt-1 w-full" style="border-top: 1px #000 solid;border-right: 1px #000 solid;" >
          <el-table :span-method="arraySpanMethod" border :data="tasks">
            <taskCols />
          </el-table>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="jsx" name="Source">
import { useConfig } from '@/hooks'
import { useCol } from '@qiyin/hooks'
import { uniq } from 'lodash-es'
import { computed } from 'vue'
import dayjs from 'dayjs'
import { getAttrValue } from '@qiyin/utils'
import { parseRemarkText } from '@qiyin/components/remarkImage'
const props = defineProps({
  printData: {
    type: Array,
    default: () => [],
    validator: (value) => {
      return (
        Array.isArray(value) &&
        value.every(
          (item) => item?.normalArrangeNo && item?.arrangeOrderNormalVoList
        )
      )
    }
  }
})

const { mapping, configs, getConfig } = useConfig(2)
getConfig()

// const sources = computed(() => {
//   let arr=[]
//   props.printData.forEach((item)=>{
//     item.arrangeOrder.forEach((i)=>{
//       i.arrangeOrderSourceList.forEach((j)=>{
//         let obj={
//           arrangeOrder:i,
//           ...j
//         }
//         arr.push(obj)
//       })
//     })
//   })
//   console.log(arr,555555)
//   return arr
// })
console.log(props)
const tasks = computed(() => {
  const tasks = props.printData
    .map((dadan) => {
      return dadan.arrangeOrderNormalVoList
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
  // for (let i = 0; i < tasks.length; i++) {
  //   const j = tasks[i]
  //   console.log({j})
  //   if (j.arrangeOrder.normalArrangeNo + j.dadan.data.flowProduceNo !== name) {
  //     j.span = tasks.filter(
  //       (i) =>
  //         i.arrangeOrder.normalArrangeNo === j.arrangeOrder.normalArrangeNo &&
  //         i.dadan.data.flowProduceNo === j.dadan.data.flowProduceNo
  //     ).length

  //     name = j.arrangeOrder.normalArrangeNo + j.dadan.data.flowProduceNo
  //   } else {
  //     j.span = 0
  //   }
  // }
  return tasks
})

const { cols: taskCols } = useCol(
  [
    {
      label: '任务单号',
      prop: 'taskOrderNo',
      width: 160,
      // render(h, { row }) {
      //   return '··' + row.taskOrderNo.slice(-6)
      // }
    },
    {
      label: '外',
      prop: 'processType',
      width: 40,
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
      width: '140',
      render(h, { row }) {
        return (
          <div class="break-words whitespace-normal " >
            {row.craftAttrList
          ?  uniq(row.craftAttrList
              .map((i) => parseRemarkText(i.craftVo.craftAttrRemark).text)
              .filter(Boolean))
              .join(',')
          : '-'}
          </div>
        )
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
    // {
    //   label: '名称[扫码报工]',
    //   width: 120,
    //   prop: 'arrangeOrder.normalArrangeNo',
    //   render(h, { row }) {
    //     return (
    //       <div class="text-base">
    //         <QrcodeVue
    //           class="p-1"
    //           value={row.arrangeOrder.qrcodeArrange}
    //           size={80}
    //           level="L"
    //         />
    //         <div>{row.arrangeOrder.normalArrangeName}</div>
    //       </div>
    //     )
    //   }
    // }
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
:deep(.el-table) {
  border-collapse: collapse;
  border-left: 1px solid #000;
}

/* 仅针对单元格与表头加边框，避免全局 tr/th/td 影响性能 */
:deep(.el-table td.el-table__cell, .el-table th.el-table__cell.is-leaf) {
  border-right: 1px solid #000;
  border-bottom: 1px solid #000;
}

:deep(
  .el-table .el-table__header-wrapper th,
  .el-table .el-table__fixed-header-wrapper th
) {
  height: auto;
  color: black;
  border-top: 1px solid #000;
  border-right: 1px solid #000;
  border-bottom: 1px solid #000;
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

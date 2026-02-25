<template>
  <div class="mt-2">
    <div>
      <div class="flex border ">
        <div style="border-top: 1px #000 solid; border-right: 1px #000 solid;" class="w-full">
            <el-table :span-method="arraySpanMethod" border :data="tasks">
            <taskCols />
            </el-table>
        </div>
      </div>
        <div class="mt-1" v-if="tasksNoMark">
           无备注订单： {{tasksNoMark}}
        </div>
    </div>
  </div>
</template>
<script setup lang="jsx" name="OrderTable">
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
    default: () => []
  }
})

const { mapping, configs, getConfig } = useConfig(2)
getConfig()
const tasks = computed(() => {
    // const task = props.printData?.map(taskItem => {
    //     taskItem?.extractRemark(taskItem.flowSampleInfo)
    // })
    return props.printData.filter(item => item.productMain?.flowProductRemark && item.productMain?.flowProductRemark != '客服备注：\n买家留言：\n本地备注：')
})
const tasksNoMark = computed(() => {
    // const task = props.printData?.map(taskItem => {
    //     taskItem?.extractRemark(taskItem.flowSampleInfo)
    // })
    const showString = props.printData
        .filter((item) => !item?.productMain?.flowProductRemark || item?.productMain?.flowProductRemark == '客服备注：\n买家留言：\n本地备注：')
        .map((i) => `${i?.systemOrderNo ?? ''}${i?.flowTbName ? '(' + i.flowTbName + ')' : ''}`)
        .filter(Boolean)
        .join(' , ')
        return showString
    return showString
})

const { cols: taskCols } = useCol(
  [
    {
      label: '订单号',
      prop: 'systemOrderNo',
      width: 160,
    },
    {
      label: '旺旺号',
      prop: 'flowTbName',
      width: 140,
    },
    {
      label: '备注',
      prop: 'productMain.flowProductRemark',
      render(h, { row }) {
        
        const text = String(row?.productMain?.flowProductRemark ?? '')
        const lines = text.split(/\r?\n/)
        return (
          <div style="white-space: pre-wrap; " class='w-full'>
            {lines.map((line) => (
              <div class='text-left'>{line}</div>
            ))}
          </div>
        )
      }
    },
    {
      label: '生产备注',
      prop: 'orderExtra.flowRemark',
      width: 240,
      render(h, { row }) {
        
        const text1 = String(row?.orderExtra?.flowRemark ?? '')
        const lines1 = text1.split(/\r?\n/)
        return (
          <div style="white-space: pre-wrap;" class='w-full'>
            {lines1.map((line1) => (
              <div class='text-left'>{line1}</div>
            ))}
          </div>
        )
      }
    },
  ],
  { align: 'center', showOverflowTooltip: true }
)

function extractRemark(str) {
  // 检查格式 [url:xxxxx]aaaa:备注 并提取
  // 提取 []、中间文本、以及最后一个冒号后的备注
  const regex = /^\[url:(.+?)\]([^:]*)[:]([^:]*)$/
  const match = str?.match(regex)
  if (match) {
    const mid = match[2].trim()
    const remark = match[3].trim()
    return {
      // match[2]为中间文本, match[3]为最后一个:后的内容
      text: remark,
      desc: mid,
      hasUrl: true,
      urls: (match?.[1] ?? '').split(',').map((s) => s.trim()).filter(Boolean)
    }
  }
  // console.log({ match })
  return {
    text: str,
    desc: '',
    hasUrl: false,
    url: ''
  }
}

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

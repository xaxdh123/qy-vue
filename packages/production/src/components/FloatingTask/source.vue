<template>
  <div class="">
    <el-skeleton :rows="10" animated v-if="isLoading" />
    <div v-else class="w-[80%] mx-auto print-table">
      <div class="flex w-full">
        <div class="w-2/3 flex flex-col">
          <span class="w-full text-center font-bold text-[48px] mt-4"
            >浙江起印包装</span
          >
          <span class="w-full text-center text-[20px]">生 产 工 单 </span>
        </div>
        <div class="w-1/3 flex justify-end">
          <div class="flex flex-col w-full items-end justify-center pr-4">
            <span class="text-2xl font-medium">
              大版号：{{ typesettingNos }}
            </span>
            <span class="text-lg text-gray-600 mt-1">
              创建时间：{{ createTime }}
            </span>
          </div>
        </div>
      </div>

      <!-- 原材料表格 -->
      <div class="mt-6 table-container">
        <div class="flex items-center bg-gray-100 p-2 rounded-t-lg">
          <span class="text-lg font-bold text-red-600/80">原材料</span>
        </div>
        <el-table
          border
          :data="source.filter((i) => i.isHalfProduct === 0 && i.widgetId)"
          class="rounded-b-lg shadow-sm"
        >
          <cols />
        </el-table>
      </div>

      <!-- 任务单表格 -->
      <div class="mt-8">
        <div class="flex items-center bg-gray-100 p-2 rounded-t-lg">
          <span class="text-lg font-bold text-red-600/80">任务单</span>
        </div>
        <el-table
          :span-method="arraySpanMethod"
          border
          :data="tasks"
          class="rounded-b-lg shadow-sm"
        >
          <taskCols />
        </el-table>
      </div>
      <div>
        <h3>
          创建人:{{
            tasks?.[0].arrangeOrder.arrangeOrderNormalVoList[0].createUserName
          }}
        </h3>
        <h3>备注：</h3>
      </div>
    </div>
  </div>
</template>

<script setup lang="jsx">
import { ArrangeAPI } from '@/api/__generated__'
import { sourceList } from '@/utils/dataList.jsx'
import { parseRemarkText } from '@qiyin/components/remarkImage'
import { useCol } from '@qiyin/hooks'
import { getAttrValue } from '@qiyin/utils'
import to from 'await-to-js'
import dayjs from 'dayjs'
import { uniq } from 'lodash-es'
import QrcodeVue from 'qrcode.vue'
import { ref } from 'vue'
import { ElSkeleton } from 'element-plus'
import printJs from 'print-js'
import html2canvas from 'html2canvas'
import { RouterLink } from 'vue-router'
import { KEY_TYPE_ENUM } from '@qiyin/components/productPreview'

const emit = defineEmits(['close'])
const props = defineProps({
  normalArrangeNo: {
    type: Array,
    default: () => []
  }
})

defineExpose({
  print
})

const source = ref([])
const tasks = ref([])
const crafts = ref([])

const { cols } = useCol(
  [
    {
      label: 'id',
      prop: 'sourceId',
      width: 60
    },
    {
      label: '排单号',
      prop: 'arrangeOrder.normalArrangeNo',
      width: 130,
      render(h, { row }) {
        return (
          <div class="text-xs">
            {row.arrangeOrder.arrangeOrderNormalVoList[0].normalArrangeNo}
          </div>
        )
      }
    },
    {
      label: '大版号',
      prop: 'arrangeOrder.typesettingNo',
      width: 120,
      render(h, { row }) {
        return (
          <div class="text-xs">
            {row.arrangeOrder.arrangeOrderNormalVoList[0].typesettingNo}
          </div>
        )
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
      width: 60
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
      width: 70
    },
    {
      label: '上机数',
      prop: 'sourceNeedCount',
      width: 70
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
      width: 170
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
      width: 100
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
              row.craftAttrList.map((i) => {
                const attrName = i.craftVo?.craftAttrName ?? ''
                console.log(crafts.value
                    .filter(
                      (j) => j.flowProdCraftId === i.craftVo.flowProdCraftId
                    )
                    .map(i => i.erpAttrsList.map(getAttrValue))
                    .flat()
                    )
                return (
                  attrName +
                  `[${crafts.value
                    .filter(
                      (j) => j.flowProdCraftId === i.craftVo.flowProdCraftId
                    )
                    .map(i => i.erpAttrsList.map(j => getAttrValue(j)))
                    .flat()
                    .join(',')}]`
                )
              })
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
          <div class="text-base flex flex-col justify-center items-center">
            <QrcodeVue
              class="p-1"
              value={row.arrangeOrder.arrangeOrderNormalVoList[0].qrcodeArrange}
              size={80}
              level="L"
            />
            <RouterLink
              onClick={() => {
                emit('close')
              }}
              to={{
                name: 'ArrangeOrderDetail',
                query: {
                  normalArrangeNo:
                    row.arrangeOrder.arrangeOrderNormalVoList[0].normalArrangeNo
                }
              }}
            >
              {row.arrangeOrder.arrangeOrderNormalVoList[0].normalArrangeName}
            </RouterLink>
          </div>
        )
      }
    }
  ],
  { align: 'center', showOverflowTooltip: true }
)

const typesettingNos = ref('')
const createTime = ref('')
const isLoading = ref(true)

async function init() {
  try {
    isLoading.value = true
    const res = await Promise.all(
      props.normalArrangeNo.map((item) => {
        return new Promise(async (resolve, reject) => {
          const [err, res] = await to(
            ArrangeAPI.getDetails({
              normalArrangeNo: item
            })
          )
          if (!err) {
            resolve(res.data)
          }
        })
      })
    )

    // 获取所有大版号
    typesettingNos.value = uniq(
      res
        .map((i) => i.arrangeOrderNormalVoList)
        .flat()
        .map((j) => j.typesettingNo)
    ).join(', ')

    crafts.value = res
      .map((i) => i.arrangeOrderNormalVoList)
      .flat()
      .map((j) => j.prodList)
      .flat()
      .map((j) => j.erpAttrsList)
      .flat()
      .filter((i) => i.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_CRAFT)
      .map((i) => i.erpCraftList)
      .flat()
      .filter(Boolean)
    // 获取创建时间
    if (res.length > 0) {
      createTime.value = dayjs(
        new Date(
          Math.min(
            ...res.map((i) =>
              new Date(i.arrangeOrderNormalVoList[0].createTime).getTime()
            )
          )
        )
      ).format('YYYY-MM-DD HH:mm:ss')
    }

    source.value = res
      .map((i) => {
        return i.arrangeOrderNormalVoList.map((j) => {
          return j.arrangeOrderSourceList.map((k) => ({
            arrangeOrder: i,
            ...k
          }))
        })
      })
      .flat(3)

    // 对source数据进行处理，按大版号分组并合并
    const groupedSource = source.value.reduce((acc, curr) => {
      const typesettingNo =
        curr.arrangeOrder.arrangeOrderNormalVoList[0].typesettingNo
      if (!acc[typesettingNo]) {
        acc[typesettingNo] = { ...curr }
      } else {
        // 合并相同大版号的数据，所有字段转为字符串后去重并用逗号拼接
        const existingItem = acc[typesettingNo]
        const fields = [
          'sourceId',
          'widgetName',
          'sourceCode',
          'sourceName',
          'sourceRemark',
          'pagerCount',
          'sourceNeedCount',
          'pagerLength',
          'pagerWidth',
          'pagerCutCount',
          'sourceLength',
          'sourceWidth'
        ]

        fields.forEach((field) => {
          const existingValue = existingItem[field]?.toString() || ''
          const currentValue = curr[field]?.toString() || ''

          const existingValues = existingValue ? existingValue.split(',') : []
          const newValues = currentValue ? currentValue.split(',') : []

          existingItem[field] = [...new Set([...existingValues, ...newValues])]
            .filter(Boolean)
            .join(',')
        })
      }
      return acc
    }, {})

    source.value = Object.values(groupedSource)

    tasks.value = res
      .map((i) => {
        return i.arrangeOrderNormalVoList.map((j) => {
          return j.taskOrderVoList.map((k) => ({
            arrangeOrder: i,
            ...k
          }))
        })
      })
      .flat(3)

    console.log(source.value, tasks.value)
  } catch (error) {
    console.error('初始化失败:', error)
  } finally {
    isLoading.value = false
  }
}

function arraySpanMethod({ row, column, rowIndex, columnIndex }) {
  // 任务单表格的合并逻辑
  if (column.property === 'arrangeOrder.normalArrangeNo') {
    const sameArrangeNoRows = tasks.value.filter(
      (item) =>
        item.arrangeOrder.arrangeOrderNormalVoList[0].normalArrangeNo ===
        row.arrangeOrder.arrangeOrderNormalVoList[0].normalArrangeNo
    )

    if (
      rowIndex ===
      tasks.value.findIndex(
        (item) =>
          item.arrangeOrder.arrangeOrderNormalVoList[0].normalArrangeNo ===
          row.arrangeOrder.arrangeOrderNormalVoList[0].normalArrangeNo
      )
    ) {
      return {
        rowspan: sameArrangeNoRows.length,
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

// 添加打印方法
function print(callback) {
  const printContent = document.querySelector('.print-table')
  if (!printContent) return

  const config = {
    ignoreElements: (e) => {
      return (
        e.classList.value.includes('copy-btn') ||
        e.classList.value.includes('drag-divider')
      )
    },
    imageTimeout: 0,
    useCORS: true,
    width: printContent.offsetWidth,
    height: printContent.offsetHeight,
    scrollX: 0,
    scrollY: 0,
    x: 0,
    y: 0
  }

  html2canvas(printContent, config)
    .then((canvas) => {
      let dataURL = canvas.toDataURL('image/png')
      printJs({
        printable: dataURL,
        style:
          '@media print { @page {size: A4 landscape; margin: 0.5cm; } body{margin:0 0.5cm}}',
        type: 'image'
      })
    })
    .catch((e) => console.log(e))
    .finally(() => {
      callback?.(false)
    })
}

onMounted(() => {
  init()
})
</script>

<style lang="scss">
.print-table {
  .el-table .cell {
    padding: 0 !important;
  }

  .el-table__cell {
    padding: 0 !important;
    color: black !important;
    border-color: black !important;
  }

  .el-table .el-table__header-wrapper th,
  .el-table .el-table__fixed-header-wrapper th {
    height: auto !important;
    color: black !important;
    padding: 0 !important;
    border-color: black !important;
  }

  .el-descriptions {
    --el-descriptions-table-border: 1px solid black !important;
  }

  .el-descriptions__body .el-descriptions__table .el-descriptions__cell {
    border: 1px solid black !important;
    --el-descriptions-table-border: 1px solid black !important;
    border-bottom: none !important;
  }

  .el-descriptions__label.el-descriptions__cell.is-bordered-label {
    padding: 0 6px !important;
  }

  .el-table {
    border: 1px solid black !important;
    border-radius: 0 0 0.5rem 0.5rem;
    overflow: hidden;
    border-color: black !important;
  }

  .el-table--border {
    border: 1px solid black !important;
  }

  .el-table--border::after,
  .el-table--border::before {
    background-color: black !important;
  }
}

/* 调整表头样式 */
:deep(.el-table__header) th {
  background-color: #f8f9fa;
  font-weight: 600;
  color: #4a5568;
  border-color: black !important;
}

/* 调整表格行样式 */
:deep(.el-table__row) {
  transition: background-color 0.2s;
  border-color: black !important;
}

:deep(.el-table__row:hover) {
  background-color: #f8f9fa;
}

/* 调整表格边框颜色 */
:deep(.el-table--border) {
  border: 1px solid black !important;
}

:deep(.el-table--border th),
:deep(.el-table--border td) {
  border-color: black !important;
}

.table-container {
  overflow-x: auto;
}
</style>

<template>
  <div>
    <el-table
      :key="key"
      :data="data"
      row-key="sourceId"
      ref="tableRef"
      height="100%"
      border
      :span-method="spanMethod"
      v-loading="loading"
    >
      <cols />
    </el-table>
  </div>
</template>
<script setup lang="jsx">
import { useCol, useCreateInstance } from '@qiyin/hooks'
import CutPaperForm from '@/components/CutPaperForm'
import { cloneDeep } from 'lodash-es'

const props = defineProps({
  data: Array,
  loading: {
    type: Boolean,
    default: false
  }
})
const createInstance = useCreateInstance()
const emit = defineEmits(['confirm'])

const key = ref(1)
const data = ref(cloneDeep(props.data))
const tableRef = ref()

watch(
  () => props.data,
  () => {
    data.value = cloneDeep(props.data)
  }
)

defineExpose({
  getRows() {
    return data.value
  },
  getSelection() {
    // 获取所有选中行的 typeset
    const selectedTypesets = new Set(
      tableRef.value.getSelectionRows().map((row) => row.typeset)
    )

    // 从 data 中筛选出所有选中 typeset 对应的第一行数据
    const groupedRows = []
    data.value.forEach((row) => {
      if (selectedTypesets.has(row.typeset)) {
        groupedRows.push(row)
      }
    })

    return groupedRows
  }
})

const { cols } = useCol([
  {
    type: 'selection'
  },
  {
    label: '大版号',
    prop: 'typeset',
    width: 115
  },
  {
    label: '材料名称',
    prop: 'sourceName',
    width: 110
  },
  {
    label: '上机规格',
    prop: 'sourceLength',
    width: 80,
    render(h, { row }) {
      return (
        <div>
          {row.sourceLength}x{row.sourceWidth}
        </div>
      )
    }
  },
  {
    label: '上机数量',
    prop: 'sourceNeedCount'
  },
  {
    label: '买纸规格',
    prop: 'pagerLength',
    width: 80,
    render(h, { row }) {
      return (
        <div>
          {row.pagerLength}x{row.pagerWidth}
        </div>
      )
    }
  },
  {
    label: '买纸数量',
    prop: 'pagerCount'
  },
  {
    label: '材料编码',
    prop: 'sourceCode',
    showOverflowTooltip: true,
    width: 150
  },

  {
    label: '开数',
    prop: 'pagerCutCount'
  },

  {
    label: '部件名称',
    prop: 'widgetName',
    width: 250,
    render(h, { row }) {
      return (
        <div>
          {row.prodVo ? (
            <div>
              {row.prodVo?.produceFlowNo}-{row.prodVo.flowProductName}
            </div>
          ) : (
            '-'
          )}
        </div>
      )
    }
  },

  {
    label: '外发',
    prop: 'waifa',
    type: 'edit-checkbox'
  },
  {
    label: '备注',
    prop: 'sourceRemark',
    type: 'edit-input',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    }
  },
  {
    label: '备注图片',
    prop: 'image',
    type: 'image',
    width: 90
  },

  {
    label: '库存',
    prop: 'repoInfo.huowei',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '地址',
    prop: 'repoInfo.dizhi',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '剩余数量',
    prop: 'sourceCount',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '供应商',
    prop: 'repoInfo.gongyingshang',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '操作',
    prop: 'menu',
    type: 'menu-horizontal',
    width: 60,
    fixed: 'right',
    menus: ({ row }) => {
      return [
        {
          label: '填写',
          async function({ row }, { setLoading }) {
            createInstance((destroy) => {
              return (
                <CutPaperForm
                  row={row}
                  onConfirm={(form) => {
                    const rows = data.value.filter(
                      (i) => i.typeset === row.typeset
                    )
                    rows.forEach((i) => {
                      i.repoInfo = {}
                      Object.assign(i.repoInfo, form)
                      i.sourceCount = form.sourceCount
                      i.pagerCount = form.pagerCount
                      i.pagerCutCount = form.pagerCutCount
                      i.pagerLength = form.pagerLength
                      i.pagerWidth = form.pagerWidth
                    })
                    key.value++
                    emit('confirm', rows)
                  }}
                />
              )
            })
          }
        }
      ]
    }
  }
])

function spanMethod({ row, column, rowIndex, columnIndex }) {
  if (
    [
      'typeset',
      'menu',
      'sourceName',
      'sourceCode',
      'pagerCount',
      'pagerLength',
      'pagerWidth',
      'pagerCutCount'
    ].includes(column.property) ||
    column.type === 'selection'
  ) {
    return {
      rowspan: row.rowspan,
      colspan: row.colspan
    }
  }
}
</script>

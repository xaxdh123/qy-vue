<template>
  <div>
    <qy-table border :data="[currentMaterial]" row-class-name="!bg-sky-50">
      <cols />
    </qy-table>
    <div class="mt-2">
      <div
        v-for="(quotes, index) in currentMaterial.rangeResultList"
        :key="quotes.rangeCode"
      >
        <qy-table
          border
          :data="getQuotes(quotes, index)"
          :row-class-name="({row}) => row.default ? '!bg-red-50' : '!bg-cyan-50'"
        >
          <quote-cols />
        </qy-table>
      </div>
    </div>
  </div>
</template>
<script setup lang="jsx">
import { useCol } from '@qiyin/hooks'
import { ElButton, ElTable } from 'element-plus'
import { computed } from 'vue'
import { amountFormatter } from '@qiyin/utils'

const props = defineProps({
  materials: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['set-cost-amount'])

const selectMaterial = inject('selectMaterial')

const { cols } = useCol([
  {
    label: '材质组',
    prop: 'sourceAttrValue',
    width: 150
  },
  {
    label: '选中材质',
    prop: 'sourceAttrValue',
    width: 150
  },
  {
    label: '公式名',
    prop: 'formulaName',
    width: 150
  },
  {
    label: '重量',
    prop: 'weight',
    width: 120
  },
  {
    label: '详情',
    prop: 'formulaDetail'
  },
  {
    label: '价格',
    prop: 'widgetItemPrice',
    width: 120,
    formatter: (r, c, v) => amountFormatter(v)
  }
])

const currentMaterial = computed(() => {
  return props.materials?.[0]
})

function getQuotes(quote, rangeIndex) {
  return [
    {
      ...quote.formulaResult,
      default: true,
      rangeIndex
    },
    ...(quote.leftFormulaResultList?.map((i) => ({
      ...i,
      default: false,
      rangeIndex
    })) ?? [])
  ]
}

const { cols: quoteCols } = useCol([
  {
    label: '公式名',
    prop: 'formulaName',
    width: 150
  },
  {
    label: '公式编码',
    prop: 'formulaCode',
    width: 150
  },
  {
    label: '公式详情',
    prop: 'formulaResultDetail'
  },
  {
    label: '公式参数',
    prop: 'inputParamList',
    render(h, { row }) {
      return (
        <div class="space-x-1">
          {row.inputParamList?.map((param) => (
            <el-tag>{param.attr_name}</el-tag>
          ))}
        </div>
      )
    }
  },
  {
    label: '价格',
    prop: 'formulaResultPrice',
    width: 120,
    formatter: (r, c, v) => amountFormatter(v)
  },
  {
    label: '操作',
    render(h, { row }) {
      const using = selectMaterial.value[row.rangeIndex]
        ? selectMaterial.value[row.rangeIndex].formulaCode === row.formulaCode
        : false
      return row.default ? (
        <ElButton type="danger" link disabled>
          当前使用
        </ElButton>
      ) : (
        <ElButton
          type="success"
          disabled={using}
          size="small"
          onClick={() => {
            emit('set-cost-amount', row)
          }}
        >
          {using ? '使用中' : '使用'}
        </ElButton>
      )
    }
  }
])
</script>

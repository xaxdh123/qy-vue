<template>
  <el-table
    v-bind="attrs"
    height="100%"
    border
    ref="tableRef"
    :row-style="setRowStyle"
    :data="props.widgets"
  >
    <cols />
  </el-table>
</template>

<script setup lang="tsx">
import { provide, ref, withDefaults, isVNode, useAttrs, watch } from 'vue'
import {
  ElDialog,
  ElMessage,
  ElTable,
  ElSkeleton,
  roleTypes
} from 'element-plus'
import type { ProduceFlowProductProdVo } from '@api/data-contracts'
import { useCol } from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import WidgetDetail from './widgetDetail.vue'
// import router from '@/router'
import { useRouter } from 'vue-router'

type PropTypes = {
  widgets: ProduceFlowProductProdVo[]
  second: string
}

const router = useRouter()

const detailRef = ref<any>(null)
const tableRef = ref<InstanceType<typeof ElTable> | null>(null)
const attrs = useAttrs()
// console.log(attrs)
defineExpose({
  setExpand,
  getSelections: () => tableRef.value?.getSelectionRows()
})

const props = withDefaults(defineProps<PropTypes>(), {
  widgets: () => [],
  second: null
})

const { mapping, getConfig } = useConfig(2)

provide('configMapping', mapping)

function setRowStyle({ row }) {
  if (!props.second)  {
    return {
      background: row.curStatus === -1 ? 'rgb(255, 240, 240)' : 'white'
    }
  }
}

const { cols } = useCol([
  {
    type: 'selection',
    selectable:
      props.second === 'true'
        ? () => true
        : (attrs.selectable as any) ?? (() => true)
  },
  {
    type: 'expand',
    render(h, { row }) {
      return (
        <div class="px-2">
          <WidgetDetail ref="detailRef" widget={row} />
        </div>
      )
    }
  },
  {
    label: '大单No',
    prop: 'produceFlowNo'
  },
  {
    label: '货品名称',
    prop: 'flowProductName'
  },
  {
    label: '货品编码',
    prop: 'flowProductCode'
  },
  {
    label: '类型',
    prop: 'produceFlowNo',
    render(h, { row }) {
      return '成品'
    }
  },
  {
    label: '数量',
    prop: 'num'
  }
])

function setExpand(status: boolean) {
  for (const widget of props.widgets) {
    tableRef.value?.toggleRowExpansion(widget, status)
  }
  detailRef.value?.setExpand(status)
}
watch(
  () => props.widgets,
  () => {
    const arr = props.widgets.filter((val) => val.curStatus === 0)
    if (arr.length) {
      router.push({
        name: 'OrderList'
      })
      return ElMessage.warning('存在未完成排单')
    }
  }
)

getConfig()
</script>

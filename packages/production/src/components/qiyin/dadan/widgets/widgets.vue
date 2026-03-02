<template>
  <el-table
    v-bind="attrs"
    height="100%"
    border
    ref="tableRef"
    :row-style="setRowStyle"
    :data="props.widgets"
    @select="handleSelect"
    @select-all="handleSelect"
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
import { useRouter, useRoute } from 'vue-router'

type PropTypes = {
  widgets: ProduceFlowProductProdVo[]
  second?: string
  showSelect?: boolean
}

const router = useRouter()
const route = useRoute()

const emit = defineEmits(['select'])

const detailRef = ref<any>(null)
const tableRef = ref<InstanceType<typeof ElTable> | null>(null)
const attrs = useAttrs()
// console.log(attrs)
defineExpose({
  setExpand,
  getSelections: () => tableRef.value?.getSelectionRows(),
  getTableRef: () => tableRef.value
})

const props = withDefaults(defineProps<PropTypes>(), {
  widgets: () => [],
  second: null,
  showSelect: true
})

const { mapping, getConfig } = useConfig(2)

provide('configMapping', mapping)

function setRowStyle({ row }) {
  if (!props.second || route.query.second !== 'true') {
    return {
      background: row.curStatus === -1 ? 'rgb(255, 240, 240)' : 'white'
    }
  }
}

const { cols } = useCol(
  [
    props.showSelect
      ? {
          type: 'selection',
          selectable:
            props.second === 'true'
              ? () => true
              : ((attrs.selectable as any) ?? (() => true))
        }
      : null,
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
    // {
    //   label: '大单No',
    //   prop: 'produceFlowNo'
    // },
    {
      label: '货品名称',
      prop: 'flowProductName'
    },
    {
      label: '状态',
      prop: 'curStatus',
      render(h, { row }) {
        return (
          <span>
            {
              [
                {
                  name: '未开始',
                  value: 0
                },
                {
                  name: '已制版',
                  value: 1
                },
                {
                  name: '已放料',
                  value: 2
                },
                {
                  name: '已采购',
                  value: 3
                },
                {
                  name: '已录单',
                  value: 4
                },
                {
                  name: '生产中',
                  value: 5
                },
                {
                  name: '已生产',
                  value: 6
                },
                {
                  name: '全部完成',
                  value: 7
                },
                {
                  name: '异常',
                  value: -1
                }
              ].find((i) => i.value === row.curStatus).name
            }
          </span>
        )
      }
    },
    {
      label: '货品编码',
      prop: 'flowProductCode'
    },
    {
      label: '父部件',
      prop: 'parentProductName'
    },
    {
      label: '类型',
      prop: 'productTypeName'
    },
    {
      label: '数量',
      prop: 'planCount',
      render(h, { row }, v) {
        return row.planCount === -1 ? (
          <span>暂未生成</span>
        ) : (
          <span>{row.planCount}</span>
        )
      }
    }
  ],
  { showOverflowTooltip: true }
)

function handleSelect(selection, row) {
  emit('select', selection, row)
}

function setExpand(status: boolean) {
  for (const widget of props.widgets) {
    tableRef.value?.toggleRowExpansion(widget, status)
  }
  detailRef.value?.setExpand(status)
}
if (route.query.second === 'true') {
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
}

getConfig()
</script>

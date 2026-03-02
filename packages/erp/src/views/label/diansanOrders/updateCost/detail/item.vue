<template>
  <div>
    <qy-table
      default-expand-all
      border
      :data="productData"
      row-class-name="!bg-indigo-50"
    >
      <el-table-column type="expand">
        <template v-slot="{ row }">
          <div class="space-y-1 px-6 bg-gray-50">
            <material
              :materials="row.materialResultList"
              @set-cost-amount="(row) => emit('set-cost-amount', row)"
            />
            <craft :crafts="row.craftResultList" />
          </div>
        </template>
      </el-table-column>
      <productCols />
    </qy-table>
    <el-dialog
      append-to-body
      title="更多部件列表"
      :model-value="!!moreWidgetList"
      @closed="moreWidgetList = null"
      width="95vw"
      top="25px"
    >
      <item v-for="widget in moreWidgetList" :product="[widget]" />
    </el-dialog>
    <el-dialog
      append-to-body
      title="剩余部件列表"
      :model-value="!!leftWidgetList"
      @closed="leftWidgetList = null"
      width="95vw"
      top="25px"
    >
      <item v-for="widget in leftWidgetList" :product="[widget]" />
    </el-dialog>
  </div>
</template>

<script setup lang="jsx" name="item">
import { useCol } from '@qiyin/hooks'
import { ElButton, ElTable } from 'element-plus'
import material from './material'
import craft from './craft'

const props = defineProps({
  product: {
    type: Object,
    default: () => []
  },
  widget: {
    type: Boolean,
    default: false
  }
})

const moreWidgetList = ref(null)
const leftWidgetList = ref(null)
const modeTypeWidget = ref(null)

const emit = defineEmits(['set-cost-amount'])

const attrs = computed(() => {
  if (!props.product?.length) return []

  return props.product[0].widgetHeaderVO.intermediateBoxList.map((attr) => ({
    label: attr.basicAttrName,
    prop: 'attr.' + attr.basicAttrCode
  }))
})

const productData = computed(() => {
  const ret = []
  for (const item of props.product) {
    const tmp = { ...item, attr: {} }
    for (const attr of item.widgetHeaderVO.intermediateBoxList) {
      tmp.attr[attr.basicAttrCode] = attr.basicAttrValue
    }
    ret.push(tmp)
  }
  return ret
})

const { cols: productCols } = useCol([
  {
    label: props.widget ? '部件' : '产品',
    prop: 'widgetHeaderVO.widgetName'
  },
  {
    label: '组合部件',
    prop: 'widgetHeaderVO.widgetGroups'
  },
  {
    label: '拼版方式',
    prop: 'widgetHeaderVO.modeType',
    render: (h, { row }) => {
      return row.widgetHeaderVO.modeExpansionVOList?.length ? (
        <ElButton
          text
          type="primary"
          link
          onClick={() => (modeTypeWidget.value = row.widgetHeaderVO)}
        >
          查看
        </ElButton>
      ) : (
        '无'
      )
    }
  },
  {
    label: '结果尺寸',
    prop: 'widgetHeaderVO.sizeExpansionResult',
    formatter: (r, c, v) => v ?? '无'
  },
  {
    label: '剩余部件',
    prop: 'leftWidgetList',
    render(h, { row }) {
      return row.leftWidgetList?.length ? (
        <ElButton
          text
          type="primary"
          link
          onClick={() => (leftWidgetList.value = row.leftWidgetList)}
        >
          {row.leftWidgetList.length}个部件
        </ElButton>
      ) : (
        '无'
      )
    }
  },
  ...attrs.value,
  {
    label: '策略',
    prop: 'widgetHeaderVO.strategyName'
  },
  {
    label: '总价',
    prop: 'widgetHeaderVO.totalPrice'
  }
])
</script>

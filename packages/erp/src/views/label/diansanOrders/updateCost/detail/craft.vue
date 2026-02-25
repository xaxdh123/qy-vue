<template>
  <div>
    <qy-table
      v-if="craftData.length"
      :data="craftData"
      border
      row-class-name="!bg-green-50"
    >
      <cols />
    </qy-table>
    <el-dialog
      append-to-body
      title="更多工艺列表"
      :model-value="!!moreCraftList"
      @closed="moreCraftList = null"
      width="95vw"
      top="25px"
    >
      <craft v-for="craft in moreCraftList" :crafts="[craft]" />
    </el-dialog>
  </div>
</template>
<script setup lang="jsx" name="craft">
import { useCol } from '@qiyin/hooks'
import { ElTable } from 'element-plus'
import { amountFormatter } from '@qiyin/utils'
const props = defineProps({
  crafts: {
    type: Array,
    default: () => []
  }
})

const moreCraftList = ref(null)

const attrs = computed(() => {
  if (!props.crafts?.length) return []

  return props.crafts[0].intermediateBoxList.map((attr) => ({
    label: attr.basicAttrName,
    prop: attr.basicAttrCode
  }))
})

const craftData = computed(() => {
  const ret = []
  for (const item of props.crafts) {
    const tmp = { ...item }
    for (const attr of item.intermediateBoxList) {
      tmp[attr.basicAttrCode] = attr.basicAttrValue
    }
    ret.push(tmp)
  }
  return ret
})

const { cols } = useCol([
  {
    label: '工艺组',
    prop: 'sourceAttrName'
  },
  {
    label: '选中工艺',
    prop: 'sourceAttrValue'
  },
  {
    label: '工艺属性',
    prop: 'craftUseAttrValue'
  },
  ...attrs.value,
  {
    label: '公式名',
    prop: 'formulaName'
  },
  {
    label: '详情',
    prop: 'formulaDetail'
  },
  {
    label: '价格',
    prop: 'widgetItemPrice',
    formatter: (r, c, v) => amountFormatter(v)
  }
])
</script>

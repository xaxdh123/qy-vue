<template>
  <div>
    <el-table
      v-if="craftData.length"
      :data="craftData"
      border
      row-class-name="!bg-green-50"
    >
      <cols />
    </el-table>
    <qy-dialog
      append-to-body
      title="更多工艺列表"
      :model-value="!!moreCraftList"
      :layout="false"
      @closed="moreCraftList = null"
      width="95vw"
      top="25px"
    >
      <craft v-for="craft in moreCraftList" :crafts="[craft]" />
    </qy-dialog>
  </div>
</template>
<script setup lang="jsx" name="craft">
import { useCol } from '@qiyin/hooks'
import { ElTable } from 'element-plus'
import qyDialog from '@qiyin/components/qyDialog'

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

const { cols } = useCol(
  [
    {
      type: 'setup'
    },
    {
      label: '工艺组',
      prop: 'sourceAttrName',
      width: 150
    },
    {
      label: '选中工艺',
      prop: 'sourceAttrValue',
      width: 150
    },
    {
      label: '工艺属性',
      prop: 'craftUseAttrValue',
      width: 150
    },
    {
      label: '机器',
      prop: 'machineName',
      width: 200
    },
    ...attrs.value,
    {
      label: '公式名',
      prop: 'formulaName',
      width: 150
    },
    {
      label: '详情',
      prop: 'formulaDetail'
    },
    {
      label: '价格',
      prop: 'widgetItemPrice',
      width: 150,
      fixed: 'right'
    },
    {
      label: '操作',
      width: 120,
      fixed: 'right',
      render(h, { row }) {
        return (
          <div>
            <el-button
              type="primary"
              size="small"
              text
              link
              disabled={!row.moreCraftList.length}
              onClick={() => (moreCraftList.value = row.moreCraftList)}
            >
              查看更多
            </el-button>
          </div>
        )
      }
    }
  ],
  { id: 'QuoteDetailCraftTable' }
)
</script>

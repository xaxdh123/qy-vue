<template>
  <div class="detail-quoter">
    <el-tabs v-model="activeName" type="card">
      <el-tab-pane
        v-for="[key, d] in Object.entries(props.data)"
        :label="key"
        :name="key"
      >
        <Table :data="d" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script setup lang="jsx" name="DetailQuoter">
import { useCol, usePermission } from '@qiyin/hooks'
import { ElTable, ElTableColumn } from 'element-plus'

const props = defineProps({
  data: Object
})
const isQuoter = inject('isQuoter')
const isManager = inject('isManager')
const activeName = ref(Object.keys(props.data ?? {})?.[0])
const { cols: productCols } = useCol([
  {
    label: '产品/部件名',
    prop: 'widgetName'
  },
  {
    label: '总价',
    prop: 'totalPrice'
  },
  {
    label: '成本价',
    prop: 'costPrice',
    render(h, { row }) {
      return <span> (成本价) {row.costPrice} </span>
    }
  },
  {
    label: '印面',
    prop: 'effectSize',
    render(h, { row }) {
      return <span> (印面) {row.effectSize} </span>
    }
  },
  {
    label: '拼数',
    prop: 'spellNum',
    render(h, { row }) {
      return <span> (拼数) {row.spellNum} </span>
    }
  }
])

const { cols: craftCols } = useCol([
  {
    label: '工艺名',
    prop: 'sourceAttrValue'
  },
  {
    label: '价格',
    prop: 'widgetItemPrice'
  },
  {
    label: '成本价',
    prop: 'widgetItemCostPrice',
    render(h, { row }) {
      return <span>(成本价) {row.widgetItemCostPrice}</span>
    }
  }
])

const { cols: materialCols } = useCol([
  {
    label: '材质',
    prop: 'sourceAttrValue'
  },
  {
    label: '价格',
    prop: 'widgetItemPrice'
  },
  {
    label: '成本价',
    prop: 'widgetItemCostPrice',
    render(h, { row }) {
      return <span>(成本价) {row.widgetItemCostPrice}</span>
    }
  }
])

const Table = ({ data }) => {
  return (
    <ElTable default-expand-all border data={data}>
      <ElTableColumn type="expand">
        {{
          default({ row }) {
            return (
              <div class="space-y-1 px-6 bg-gray-50">
                {row?.materialResultList?.length ? (
                  <ElTable border data={row.materialResultList}>
                    <materialCols />
                  </ElTable>
                ) : null}
                {row?.craftResultList?.length ? (
                  <ElTable border data={row.craftResultList}>
                    <craftCols />
                  </ElTable>
                ) : null}

                {row?.childWidgetList?.length ? (
                  <Table data={row.childWidgetList} />
                ) : null}
              </div>
            )
          }
        }}
      </ElTableColumn>
      <productCols />
    </ElTable>
  )
}
</script>
<style lang="scss">
.detail-quoter .el-table__header-wrapper {
  display: none;
}
</style>

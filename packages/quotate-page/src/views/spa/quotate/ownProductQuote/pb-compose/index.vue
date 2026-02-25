<template>
  <div class="detail-quoter">
    <el-tabs v-model="activeName" type="card">
      <el-tab-pane
        v-for="item in data"
        :label="item.widgetGroups"
        :name="item.widgetGroups"
      >
        <Table :data="[item]" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script setup lang="jsx" name="DetailQuoter">
import { QuoteAPI } from '@/api/__generated__'
import { useCol, usePermission } from '@qiyin/hooks'
import to from 'await-to-js'
import { ElTable, ElTableColumn } from 'element-plus'

const props = defineProps({
  quoteSnapshotCode: String
})
const data = ref({})
const isQuoter = inject('isQuoter')
const isManager = inject('isManager')
const activeName = ref()
const { cols: productCols } = useCol([
  {
    label: '产品/部件名',
    prop: 'widgetGroups'
  },
  {
    label: '总价',
    prop: 'totalPrice'
  },
  {
    label: '成本价',
    prop: 'costPrice',
    render(h, { row }) {
      return <span> {row.costPrice} </span>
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
  },
  {
    label: '印数',
    prop: 'printingNum',
    render(h, { row }) {
      return <span> (印数) {row.printingNum} </span>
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
init()
async function init() {
  const [err, res] = await to(
    QuoteAPI.getQuoteCombDetail({
      quoteOrderCode: props.quoteSnapshotCode
    })
  )
  
  // 处理重复的 widgetGroups
  if (res.data && Array.isArray(res.data)) {
    const widgetGroupsMap = new Map()
    
    res.data.forEach(item => {
      if (!item.widgetGroups) return
      
      const originalName = item.widgetGroups
      if (widgetGroupsMap.has(originalName)) {
        const count = widgetGroupsMap.get(originalName) + 1
        widgetGroupsMap.set(originalName, count)
        item.widgetGroups = `${originalName} ${count}`
      } else {
        widgetGroupsMap.set(originalName, 0)
      }
    })
  }
  
  data.value = res.data
  activeName.value = res.data?.[0]?.widgetGroups
}
</script>
<style lang="scss">
.detail-quoter .el-table__header-wrapper {
  display: none;
}
</style>

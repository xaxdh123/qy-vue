<template>
  <div>
    <recycleTemplate
      :data="formItemss"
      title="物流资费列表"
      :getApi="LogisticsAPI.getStrategyList"
      :deleteApi="LogisticsAPI.removeStrategy"
      :recycleApi="LogisticsAPI.reductionStrategy"
      prefix="costStrategyCode"
    >
      <template #cols>
        <cols />
      </template>
    </recycleTemplate>
  </div>
</template>

<script setup name="RecycleLogStrategy" lang="jsx">
import { LogisticsAPI, GlobalAPI, TemplateAPI } from '@api/index'
import { provide } from 'vue'
import { useCol } from '@qiyin/hooks'

import recycleTemplate from '@/components/recycleTemplate'

const updateTabel = function (value) {
  queryForm.category = []
  getWorkingProcedureList({ page: 1 })
}
provide('updateTabel', updateTabel)

// 搜索 prop
const formItemss = [
  {
    type: 'string',
    key: 'conditions',
    props: {
      placeholder: '物流资费名称/编码'
    }
  }
]

// 表格 prop
const { cols } = useCol(
  [
    { type: 'setup' },
    { type: 'selection', align: 'center', label: '选择', width: 35 },
    {
      prop: 'costStrategyCode',
      align: 'left',
      label: '编码'
    },
    {
      prop: 'costStrategyName',
      label: '名称',
      spanMethod: { rowspan: 3, colspan: 4 }
    },
    {
      prop: 'attrIsMulti',
      label: '选择',
      render: (h, { row }) => (
        <span> {row.attrIsMulti < 1 ? '单选' : '多选'}</span>
      )
    },
    { prop: 'sortNo', label: '排序' },
    {
      prop: 'curStatus',
      label: '状态',
      render: (h, { row }) => (
        <span> {row.curStatus === 0 ? '启用' : '禁用'}</span>
      )
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationRecycleLogStrage'
  }
)
// 获取工序列表的参数
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  code: '',
  conditions: '',
  category: [],
  type: ''
})
</script>

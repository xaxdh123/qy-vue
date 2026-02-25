<template>
  <div>
    <recycleTemplate
      :data="formItemss"
      title="工序列表"
      :getApi="ProcessAPI.getList"
      :deleteApi="ProcessAPI.removeProcess"
      :recycleApi="ProcessAPI.reductionProcess"
      prefix="craftProcessCode"
    >
      <template #cols>
        <cols />
      </template>
    </recycleTemplate>
  </div>
</template>

<script setup name="RecycleProcess" lang="jsx">
import { ProcessAPI, GlobalAPI, TemplateAPI } from '@api/index'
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
      placeholder: '工序名称'
    }
  }
]

// 表格 prop
const { cols } = useCol(
  [
    { type: 'setup' },
    { type: 'selection', align: 'center', label: '选择', width: 35 },
    {
      prop: 'craftProcessCode',
      align: 'left',
      label: '编码'
    },
    {
      prop: 'craftProcessName',
      label: '名称',
      spanMethod: { rowspan: 3, colspan: 4 }
    },
    { prop: 'craftProcessCateName', label: '分类名称', width: 160 },
    {
      prop: 'craftProcessTypeName',
      label: '类型',
      width: 70
    },
    { prop: 'sortNo', label: '排序', width: 70 },
    {
      prop: 'curStatus',
      label: '状态',
      render: (h, { row }) => (
        <span> {row.curStatus === 0 ? '启用' : '禁用'}</span>
      ),
      width: 70
    },
    {
      label: '备注',
      prop: 'remark'
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationRecycleProcess'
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

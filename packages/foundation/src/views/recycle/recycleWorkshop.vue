<template>
  <div>
    <recycleTemplate
      :data="formItemss"
      title="车间列表"
      :getApi="WorkshopAPI.getList"
      :deleteApi="WorkshopAPI.removeWorkshop"
      :recycleApi="WorkshopAPI.reductionWorkshop"
      prefix="factoryWorkshopCode"
    >
      <template #cols>
        <cols />
      </template>
    </recycleTemplate>
  </div>
</template>

<script setup name="RecycleWorkshop" lang="jsx">
import { WorkshopAPI, GlobalAPI, TemplateAPI } from '@api/index'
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
      placeholder: '车间名称'
    }
  }
]

// 表格 prop
const { cols } = useCol(
  [
    { type: 'setup' },
    { type: 'selection', align: 'center', label: '选择', width: 35 },
    {
      prop: 'factoryWorkshopCode',
      align: 'left',
      label: '编码'
    },
    { prop: 'factoryWorkshopName', label: '名称' },
    { prop: 'workshopCateName', label: '分类名称' },
    { prop: 'workshopAdmin', label: '主管' },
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
    id: 'foundationRecycleWork'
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
<style scoped>
.table-controls .el-form-item {
  margin-right: 10px;
}

.tree-wrapper {
  margin-top: 12px;
  max-height: 570px;
  /* height: 70%; */
  overflow: auto;
}

.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
}

.table-op span {
  font-size: 12px;
  margin-right: 6px;
  cursor: pointer;
  user-select: none;
}

.table-op .primary {
  color: var(--el-color-primary);
}

.node-icon-wrapper > * {
  margin-left: 4px;
}

.node-icon-wrapper > *:hover {
  color: var(--el-color-primary);
}
</style>

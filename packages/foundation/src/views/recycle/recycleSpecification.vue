<template>
  <div>
    <recycleTemplate
      :data="formItemss"
      :cols="cols"
      title="规格列表"
      :getApi="RepositoryAPI.getRepositoryList"
      :deleteApi="RepositoryAPI.removeRepository"
      :recycleApi="RepositoryAPI.reductionRepository"
      prefix="factorySpecificationCode"
    >
      <template #cols>
        <cols />
      </template>
    </recycleTemplate>
  </div>
</template>

<script setup name="RecycleSpecification" lang="jsx">
import { RepositoryAPI, GlobalAPI, TemplateAPI } from '@api/index'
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
    props:{
      placeholder:'规格名称'
    }
  }
]

// 表格 prop
const { cols } = useCol([
  { type: 'setup'},
  { type: 'selection', align: 'center', label: '选择', width: 35 },
  {
    prop: 'factorySpecificationCode',
    align: 'left',
    label: '编码'
  },
  {
    prop: 'factorySpecificationName',
    label: '名称',
    spanMethod: { rowspan: 3, colspan: 4 }
  },
  { prop: 'specLength', label: '长度(mm)' },
  { prop: 'specWidth', label: '宽度(mm)' },
  { prop: 'sortNo', label: '排序' },
  {
    prop: 'curStatus',
    label: '状态',
    render: (h, { row }) => (
      <span> {row.curStatus === 0 ? '启用' : '禁用'}</span>
    )
  }
],{
  showOverflowTooltip:true,
  id:'foundationRecycleSpecification'
})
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

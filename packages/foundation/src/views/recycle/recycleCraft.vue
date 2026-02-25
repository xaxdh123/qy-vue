<template>
  <div>
    <recycleTemplate
      :data="formItemss"
      title="工艺列表"
      :getApi="CraftAPI.getCraftList"
      :deleteApi="CraftAPI.removeCraft"
      :recycleApi="CraftAPI.reductionCraft"
      prefix="effectCraftCode"
    >
      <template #cols>
        <cols />
      </template>
    </recycleTemplate>
  </div>
</template>

<script setup name="RecycleCraft" lang="jsx">
import { CraftAPI } from '@api/index'
import { provide } from 'vue'
import { useCol } from '@qiyin/hooks'

import recycleTemplate from '@/components/recycleTemplate'

// const updateTabel = function (value) {
//   queryForm.category = []
//   getWorkingProcedureList({ page: 1 })
// }
// provide('updateTabel', updateTabel)

// 搜索 prop
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  code: '',
  conditions: '',
  category: [],
  type: ''
})

// 搜索 prop
const formItemss = [
  {
    type: 'string',
    key: 'conditions',
    props: {
      placeholder: '工艺名称'
    }
  }
]

// 表格 prop
const { cols } = useCol(
  [
    { type: 'setup' },
    { type: 'selection', align: 'center', label: '选择', width: 35 },
    {
      prop: 'effectCraftCode',
      align: 'left',
      label: '编码'
    },
    {
      prop: 'effectCraftName',
      label: '名称',
      spanMethod: { rowspan: 3, colspan: 4 }
    },
    { prop: 'craftCateName', label: '分类名称', width: 160 },
    {
      prop: 'haveRelatedProcess',
      label: '已绑定工序',
      render(h, { row }) {
        return row.haveRelatedProcess.map((val) => val).join(',')
      }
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
    id: 'foundationRecycleCraft'
  }
)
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

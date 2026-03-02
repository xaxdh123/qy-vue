<template>
  <div>
    <el-skeleton v-if="loading" />
    <recycleTemplate
      v-else
      :data="formItemss"
      title="加工列表"
      :getApi="TemplateAPI.getList"
      :deleteApi="TemplateAPI.removeTemplate"
      :recycleApi="TemplateAPI.reductionTemplate"
      prefix="arrangeTemplateCode"
    >
      <template #cols>
        <cols />
      </template>
    </recycleTemplate>
  </div>
</template>

<script setup lang="jsx" name="RecycleProcessflow">
// import { BasicAPI, GlobalAPI, basicCategoryAPI } from '@/api/system'
import { TemplateAPI, GlobalAPI, BasicCategoryAPI } from '@api/index'
import { provide, ref } from 'vue'
import { useConfig } from '@/hooks'
import { useCol } from '@qiyin/hooks'
const updateTabel = function (value) {
  queryForm.category = []
  getAttributes({ page: 1 })
}

import recycleTemplate from '@/components/recycleTemplate'
const loading = ref(false)

// provide('updateTabel', updateTabel)
const configs = ref([])

const formItemss = ref([])

async function init() {
  loading.value = true
  const res = await TemplateAPI.getAllTypeList()
  configs.value = res.data
  formItemss.value = [
    {
      type: 'string',
      key: 'conditions',
      props: {
        placeholder: '加工名称',
        clearable: true
      }
    },
    {
      type: 'select',
      key: 'type',
      props: {
        placeholder: '请选择',
        clearable: true
      },
      options: Object.entries(configs.value).map((status) => ({
        label: status[1].arrangeTypeName,
        value: status[1].arrangeTypeCode
      }))
    }
  ]
  loading.value = false
}
init()
// 搜索 prop

// 表格 prop
const { cols } = useCol(
  [
    { type: 'setup' },
    { type: 'selection', align: 'center', label: '选择', width: 35 },
    {
      prop: 'arrangeTemplateCode',
      align: 'left',
      label: '编码'
    },
    { prop: 'arrangeTemplateName', label: '名称' },
    { prop: 'arrangeTemplateCateCode', label: '分类名称' },
    { prop: 'arrangeTemplateTypeName', label: '类型' },
    {
      prop: 'curStatus',
      label: '状态',
      render: (h, { row }) => (
        <span> {row.curStatus === 0 ? '启用' : '禁用'}</span>
      )
    },
    {
      label: '备注',
      prop: 'remark'
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationRecycleProcessFlow'
  }
)

provide('updateTabel', updateTabel)
const queryForm = reactive({
  page: 1,
  pageSize: 20,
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
<style>
.attribute-wrapper .el-tree-node__label {
  width: 100%;
}

.attribute-wrapper .el-tree-node__content {
  margin-top: 4px;
}
</style>

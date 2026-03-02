<template>
  <div>
    <el-skeleton v-if="loading" />
    <recycleTemplate
      v-else
      :data="formItemss"
      title="属性列表"
      :getApi="BasicAPI.getBasicList"
      :deleteApi="BasicAPI.removeAttr"
      :recycleApi="BasicAPI.reductionAttr"
      prefix="attrCode"
    >
      <template #cols>
        <cols />
      </template>
    </recycleTemplate>
  </div>
</template>

<script setup lang="jsx" name="RecycleAttribute">
// import { BasicAPI, GlobalAPI, basicCategoryAPI } from '@/api/system'
import { BasicAPI, GlobalAPI, BasicCategoryAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import { provide } from 'vue'
import { useConfig } from '@/hooks'
import { useCol } from '@qiyin/hooks'
const updateTabel = function (value) {
  queryForm.category = []
  getAttributes({ page: 1 })
}

import recycleTemplate from '@/components/recycleTemplate'
const loading = ref(false)

// provide('updateTabel', updateTabel)
const { configs, getConfig } = useConfig(1)

const formItemss = ref([])

async function init() {
  loading.value = true
  await getConfig()
  formItemss.value = [
    {
      type: 'string',
      key: 'conditions',
      props: {
        placeholder: '属性名称',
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
        label: status[1].globalValue,
        value: status[1].globalKey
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
      prop: 'attrCode',
      align: 'left',
      label: '编码'
    },
    {
      prop: 'attrName',
      label: '名称',
      spanMethod: { rowspan: 3, colspan: 4 }
    },
    { prop: 'attrCateValue', label: '分类名称', width: 160 },
    {
      prop: 'attrIsMulti',
      label: '选择',
      width: 100,
      render: (h, { row }) => (
        <span> {row.attrIsMulti < 1 ? '单选' : '多选'}</span>
      )
    },
    {
      prop: 'attrValueType',
      label: '类型',
      width: 120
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
    id: 'foundationRecycleAttr'
  }
)

provide('updateTabel', updateTabel)
// const config = ref([])

const isMove = ref(false)
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)

const selection = ref([])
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

<template>
  <div>
    <el-skeleton v-if="loading" />
    <recycleTemplate
      v-else
      :data="formItemss"
      title="属性值模板列表"
      :getApi="BasicModelAPI.getModelList"
      :deleteApi="BasicModelAPI.removeAttrModel"
      :recycleApi="BasicModelAPI.reductionAttrModel"
      prefix="limitModelCode"
    >
      <template #cols>
        <cols />
      </template>
    </recycleTemplate>
  </div>
</template>

<script setup name="RecycleAttrTemp" lang="jsx">
import { ref, reactive, watch, provide } from 'vue'
import { BasicAPI, BasicCategoryAPI, BasicModelAPI } from '@api/index'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import { ElMessage, ElMessageBox } from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import { useHeight } from '@qiyin/hooks'
import Category from '@/components/Category'
import { getCodePath } from '@/utils'
import { useConfig } from '@/hooks'
import recycleTemplate from '@/components/recycleTemplate'
import { useCol } from '@qiyin/hooks'
const updateTabel = function (value) {
  queryForm.category = []
  getAttributes({ page: 1 })
}

provide('updateTabel', updateTabel)
const loading = ref(false)

const { configs, getConfig } = useConfig(1)

const formItemss = ref([])

async function init() {
  loading.value = true
  await getConfig()
  // 搜索内容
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

// 表格 prop
const { cols } = useCol(
  [
    { type: 'setup' },
    { type: 'selection', align: 'center', label: '选择', width: 35 },
    {
      prop: 'limitModelCode',
      align: 'left',
      label: '编码'
    },
    {
      prop: 'limitModelName',
      label: '名称',
      spanMethod: { rowspan: 3, colspan: 4 }
    },
    { prop: 'limitModelCateName', label: '分类名称', width: 160 },
    {
      prop: 'attrIsMulti',
      label: '选择',
      render: (h, { row }) => (
        <span> {row.attrIsMulti < 1 ? '单选' : '多选'}</span>
      ),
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
    id: 'foundationRecycleAttrTemp'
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

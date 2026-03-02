<template>
  <div>
    <el-skeleton v-if="loading" />
    <recycleTemplate
      v-else
      :data="formItemss"
      title="机器列表"
      :getApi="MachineAPI.getList"
      :deleteApi="MachineAPI.removeMachine"
      :recycleApi="MachineAPI.reductionMachine"
      prefix="workshopMachineId"
    >
      <template #cols>
        <cols />
      </template>
    </recycleTemplate>
  </div>
</template>

<script setup name="RecycleMachine" lang="jsx">
import { MachineAPI, GlobalAPI, TemplateAPI } from '@api/index'
import { provide } from 'vue'
import { useCol } from '@qiyin/hooks'
import { useConfig } from '@/hooks'

import recycleTemplate from '@/components/recycleTemplate'

const updateTabel = function (value) {
  queryForm.category = []
  getWorkingProcedureList({ page: 1 })
}
const loading = ref(false)
provide('updateTabel', updateTabel)

const { mapping, configs, getConfig } = useConfig(10)

const formItemss = ref([])

async function init() {
  loading.value = true
  await getConfig()
  formItemss.value = [
    {
      type: 'string',
      key: 'conditions',
      props: {
        placeholder: '机器名称',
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
const { cols } = useCol([
  { type: 'setup'},
  { type: 'selection', align: 'center', label: '选择', width: 35 },
  {
    prop: 'workshopMachineNo',
    align: 'left',
    label: '编码'
  },
  { prop: 'workshopMachineName', label: '名称' },
  { prop: 'workshopMachineCateName', label: '分类名称' },
  {
    prop: 'workshopMachineType',
    label: '纸张类型',
    render: (h, { row }) => <span>{mapping[row.workshopMachineType]}</span>
  },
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
],{
  showOverflowTooltip:true,
  id:'foundationRecycleMachine'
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

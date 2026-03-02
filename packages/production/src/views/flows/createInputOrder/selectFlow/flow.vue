<template>
  <div>
    <div class="table-controls mt-2">
      <el-form inline>
        <el-form-item>
          <el-input
            v-model="queryForm.conditions"
            clearable
            placeholder="加工名称"
            @keydown.enter.prevent="handleQueryProcess()"
            @clear="handleQueryProcess()"
          />
        </el-form-item>
        <el-form-item>
          <el-select
            v-model="queryForm.type"
            clearable
            @change="handleQueryProcess()"
          >
            <el-option
              v-for="item in config"
              :key="item.arrangeTypeCode"
              :label="item.arrangeTypeName"
              :value="item.arrangeTypeCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button @click="handleQueryProcess()"> 查询 </el-button>
        </el-form-item>
      </el-form>
    </div>
    <el-table
      ref="tableRef"
      v-loading="loading"
      height="100%"
      class="table"
      :data="tableData"
      border
      :show-empty-pic="false"
      highlight-current-row
      @row-click="handleRowClick"
    >
      <cols />
    </el-table>
    <div class="flex items-center mt-4">
      <el-button
        class="mx-auto w-72"
        type="primary"
        @click="submit"
        :disabled="!currentRow"
        >添加</el-button
      >
    </div>
  </div>
</template>

<script setup lang="tsx">
// import { TemplateAPI, GlobalAPI } from '@/api/system'
import { RequestAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useConfig } from '@/hooks'
import { useHeight, useCol } from '@qiyin/hooks'
import { ref, reactive } from 'vue'
import to from 'await-to-js'
import type { Task } from '../../types'

const props = defineProps({
  type: String
})

const config = ref([])
const tableData = ref([])
const tableRef = ref(null)
const loading = ref(false)
const currentRow = ref(null)
const { mapping, configs, getConfig } = useConfig(12)

const emit = defineEmits(['select'])

// 表格 prop
const { cols } = useCol([
  {
    prop: 'arrangeTemplateCode',
    align: 'left',
    label: '编码'
  },
  { prop: 'arrangeTemplateName', label: '名称' },
  { prop: 'arrangeTemplateCateCode', label: '分类名称' },
  {
    prop: 'arrangeTemplateType',
    label: '类型',
    render(h, { row }) {
      return <div>{maaping[row.arrangeTemplateType]}</div>
    }
  },
  {
    prop: 'curStatus',
    label: '状态',
    render: (h, { row }) => (
      <span> {row.curStatus === 0 ? '启用' : '禁用'}</span>
    )
  }
])

// 获取工艺列表的参数
const queryForm = reactive({
  code: '',
  conditions: '',
  category: [],
  type: props.type
})

async function handleQueryProcess() {
  const [err, res] = await to(
    RequestAPI.getTemplateList({
      ...queryForm
    })
  )
  if (!err) {
    tableData.value = res.data
  }
}

const maaping = ref([])
async function getType() {
  const res = await RequestAPI.getAllTypeList()
  config.value = res.data
  for (const item of config.value) {
    maaping[item.arrangeTypeCode] = item.arrangeTypeName
  }
}

async function handleRowClick({ arrangeTemplateCode }) {
  currentRow.value = arrangeTemplateCode
}

async function submit() {
  loading.value = true
  const [err, res] = await to(
    RequestAPI.getTemplateDetails({
      code: currentRow.value
    })
  )
  loading.value = false
  const ret = []
  for (const item of res.data.templateChild) {
    ret.push({
      taskType: 'flow',
      craftName: item.defaultCraftName,
      craftCode: item.defaultCraftCode,
      crafts: [
        {
          craftName: item.defaultCraftName,
          craftCode: item.defaultCraftCode
        }
      ],
      processInfo: {
        craftProcessName: item.defaultProcessName,
        craftProcessCode: item.defaultProcessCode,
        craftProcessType: res.data.arrangeTemplateType
      },
      machines: [
        {
          workshopMachineName: item.defaultMachineName,
          workshopMachineNo: item.defaultMachineCode
        }
      ],
      workshops: [
        {
          factoryWorkshopName: item.defaultWorkshopName,
          factoryWorkshopCode: item.defaultWorkshopCode
        }
      ],
      processCode: item.defaultProcessCode,
      processName: item.defaultProcessName,
      machineCode: item.defaultMachineCode,
      machineName: item.defaultMachineName,
      workshopCode: item.defaultWorkshopCode,
      workshopName: item.defaultWorkshopName
    })
  }
  emit('select', ret)
}

async function init() {
  loading.value = true
  await getType()
  await getConfig()
  await handleQueryProcess()
  loading.value = false
}

init()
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

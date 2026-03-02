<template>
  <div class="table-controls mt-2">
    <el-form inline>
      <el-form-item>
        <el-input
          v-model="queryForm.conditions"
          clearable
          placeholder="工序名称"
          @keydown.enter="getWorkingProcedureList({ page: 1 })"
          @clear="getWorkingProcedureList({ page: 1 })"
        />
      </el-form-item>
      <el-form-item>
        <el-select
          v-model="queryForm.type"
          clearable
          @change="getWorkingProcedureList({ page: 1 })"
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
        <el-button @click="getWorkingProcedureList({ page: 1 })">
          查询
        </el-button>
      </el-form-item>
    </el-form>
  </div>
  <el-table
    ref="tableRef"
    v-loading="loading"
    height="100%"
    class="table"
    :data="tableData"
    row-key="craftProcessCode"
    border
    :show-empty-pic="false"
    @selection-change="handleSelect"
  >
    <cols />
  </el-table>
  <div>
    <Pagination
      v-show="total > 0"
      v-model:page="queryForm.page"
      v-model:limit="queryForm.pageSize"
      :total="total"
      @pagination="getWorkingProcedureList"
    />
  </div>
  <div class="flex items-center mt-4">
    <el-button class="mx-auto w-72" type="primary" @click="submit"
      >添加</el-button
    >
  </div>
</template>

<script setup name="workProcedure" lang="tsx">
// import { ProcessAPI, GlobalAPI } from '@/api/system'
import { RequestAPI } from '@api/index'
import { ElMessage, ElMessageBox, ElTable } from 'element-plus'
import Pagination from '@qiyin/components/Pagination/index'
import { useHeight, useCol } from '@qiyin/hooks'
import { ref, reactive } from 'vue'
import to from 'await-to-js'

const props = defineProps({
  type: String,
  single: Boolean,
  rawData: Boolean
})

const config = ref([])
const maaping = ref([])
const tableData = ref([])
const tableRef = ref<InstanceType<typeof ElTable>>(null)
const total = ref(0)
const loading = ref(false)

const emit = defineEmits(['select'])

// 表格 prop
const { cols } = useCol([
  {
    type: 'selection',
    align: 'center',
    label: '选择',
    width: 35,
    reserveSelection: true
  },
  {
    prop: 'craftProcessCode',
    align: 'left',
    label: '编码'
  },
  { prop: 'craftProcessName', label: '名称' },
  { prop: 'craftProcessCateName', label: '分类名称' },
  {
    prop: 'attrValueType',
    label: '类型',
    width: 70,
    render(h, { row }) {
      return <div>{maaping[row.craftProcessType]}</div>
    }
  },
  { prop: 'sortNo', label: '排序', width: 55 },
  {
    prop: 'curStatus',
    label: '状态',
    width: 70,
    render: (h, { row }) => (
      <span> {row.curStatus === 0 ? '启用' : '禁用'}</span>
    )
  }
])
const selection = ref([])
// 获取工艺列表的参数
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  code: '',
  conditions: '',
  category: [],
  type: props.type
})

function handleSelect(select) {
  selection.value = select
}

async function getWorkingProcedureList(pagination?) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm
  }
  const res = await RequestAPI.getProcessList(body)
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

async function getType() {
  const res = await RequestAPI.getAllTypeList()
  config.value = res.data
  for (const item of config.value) {
    maaping[item.arrangeTypeCode] = item.arrangeTypeName
  }
}

async function submit() {
  const selections = tableRef.value?.getSelectionRows()
  if (props.single && selections.length > 1) {
    ElMessage.error('只能选择一个工序')
    return
  }
  if (props.rawData) {
    emit('select', selections)
    return
  }
  loading.value = true
  const data = await Promise.all(
    selections.map((i) =>
      RequestAPI.getProcessDetails({
        code: i.craftProcessCode
      })
    )
  )
  loading.value = false
  const ret = []
  for (const { data: item } of data) {
    ret.push({
      taskType: 'process',
      crafts: item.craftList ?? [],
      machines: item.machineList ?? [],
      workshops: item.workshopList ?? [],
      craftName: null,
      craftCode: null,
      craftInfo: null,
      processInfo: {
        ...item
      },
      machineInfo: null,
      workshopInfo: null,
      processCode: item.craftProcessCode,
      processName: item.craftProcessName,
      machineCode: null,
      machineName: null,
      workshopCode: null,
      workshopName: null
    })
  }
  emit('select', ret)
}

async function init() {
  loading.value = true
  await getType()
  await getWorkingProcedureList()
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

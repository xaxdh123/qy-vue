<template>
  <el-dialog
    v-model="props.open"
    width="1200px"
    draggable
    title="选择地址"
    align-center
  >
    <div v-compute class="flex items-center">
      <div class="text-sm">已选工厂:</div>
      <el-tag v-if="selection?.factoryAddressName" class="ml-2">{{
        selection.factoryAddressName
      }}</el-tag>
      <el-tag v-else class="ml-2">无</el-tag>
    </div>
    <div v-compute class="table-controls mt-2">
      <el-form inline>
        <el-form-item>
          <el-input
            v-model="queryForm.conditions"
            clearable
            placeholder="工厂名称"
            @keydown.enter.prevent="getAddress({ page: 1 })"
            @clear="getAddress({ page: 1 })"
          />
        </el-form-item>
        <el-form-item>
          <el-button @click="getAddress({ page: 1 })"> 查询 </el-button>
        </el-form-item>
      </el-form>
    </div>
    <wrapper>
      <el-table
        ref="tableRef"
        v-compute.target
        class="table"
        :data="tableData"
        height="100%"
        :table-data="tableData"
        :show-empty-pic="false"
        border
        @row-click="handleSelect"
      >
        <cols />
      </el-table>
    </wrapper>
    <el-button type="primary" @click="submit" class="mt-2">确定</el-button>
  </el-dialog>
</template>

<script setup name="Address" lang="jsx">
// import { AddressAPI } from '@/api/system'
import { AdminAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import { provide } from 'vue'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import { useCol, useHeight } from '@qiyin/hooks'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})

const updateTabel = function (value) {
  queryForm.category = []
  getAddress({ page: 1 })
}
provide('updateTabel', updateTabel)
const tableData = ref([])
const tableRef = ref(null)
const loading = ref(false)

// 表格 prop
const { cols } = useCol([
  // { type: 'selection', align: 'center', label: '选择', width: 35 },
  {
    prop: 'factoryAddressName',
    align: 'left',
    label: '工厂名称',
    render: (h, { row }) => {
      return (
        <div class="table-op">
          <span>{row.factoryAddressName}</span>
        </div>
      )
    }
  },
  { prop: 'administrator', label: '负责人' },
  { prop: 'adminPhone', label: '联系方式' },
  {
    prop: 'addressDetail',
    label: '详细地址',
    width: 450,
    render(h, { row }) {
      return (
        <span>
          {`${row.addressProvince}${row.addressCity}${row.addressArea}${row.addressDetail}`}
        </span>
      )
    }
  },
  {
    prop: 'curStatus',
    label: '状态',
    width: 70,
    render: (h, { row }) => (
      <span> {row.curStatus === 0 ? '启用' : '禁用'}</span>
    )
  }
])
const emit = defineEmits('selectAddress')
const selection = ref([])
// 获取工艺列表的参数
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  code: '',
  conditions: '',
  category: [],
  type: ''
})

function submit() {
  emit('selectAddress', selection.value)
}

const router = useRouter()

function handleSelect(select) {
  selection.value = select
}
const { vCompute, wrapper } = useHeight({
  defaultHeight: '480px'
})

async function getAddress(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    conditions: queryForm.conditions.trim()
  }
  const res = await AdminAPI.getAddressList(body)
  tableData.value = res.data
  return res
}

async function init() {
  loading.value = true
  await getAddress()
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

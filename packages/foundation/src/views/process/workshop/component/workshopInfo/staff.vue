<template>
  <div>
    <div class="flex justify-between mb-2 items-center">
      <div class="text-gray-700 text-sm">车间人员</div>
      <div>
        <el-button
          v-if="!isDetail"
          size="small"
          type="primary"
          @click="dialogOpen = true"
        >
          选择人员
        </el-button>
        <el-button
          v-if="!isDetail"
          size="small"
          type="danger"
          @click="deleteList"
        >
          批量删除
        </el-button>
      </div>
    </div>
    <el-table
      ref="tableRef"
      row-key="userId"
      :data="tableData"
      border
      size="small"
      style="width: 100%"
      @selection-change="handleSelect"
    >
      <el-table-column
        type="selection"
        width="50"
        align="center"
        reserve-selection
      />
      <el-table-column
        v-if="columns[0].visible"
        key="userId"
        label="用户编号"
        align="center"
        prop="userId"
      />
      <el-table-column
        v-if="columns[1].visible"
        key="userName"
        label="用户名称"
        align="center"
        prop="userName"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        v-if="columns[2].visible"
        key="nickName"
        label="用户昵称"
        align="center"
        prop="nickName"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        v-if="columns[3].visible"
        key="deptName"
        label="部门"
        align="center"
        prop="dept.deptName"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        v-if="columns[4].visible"
        key="phonenumber"
        label="手机号码"
        align="center"
        prop="phonenumber"
        width="120"
      />
      <el-table-column
        v-if="columns[6].visible"
        label="创建时间"
        align="center"
        prop="createTime"
        width="160"
      >
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
    </el-table>
    <select-staff
      v-if="dialogOpen"
      :open="dialogOpen"
      :default-codes="tableData.map((i) => i.userId)"
      @close="dialogOpen = false"
      @add="handleAdd"
    />
  </div>
</template>

<script setup>
import selectStaff from '@qiyin/components/SelectStaff/index.vue'
import { useRoute } from 'vue-router'
const route = useRoute()

const props = defineProps({
  detail: {
    type: Object,
    default: null
  },
  detailSetup: {
    type: Object,
    default: null
  }
})

const selection = ref([])
const dialogOpen = ref(false)
const tableData = ref(
  props.detailSetup
    ? props.detailSetup.table.workshopUserIdsSetup
      ? props.detailSetup.table.workshopUserIdsSetup
      : []
    : props.detail?.workshopUser
      ? props.detail.workshopUser
      : []
)
const tableRef = ref(null)
const emit = defineEmits(['change'])

const { isEdit, isDetail } = inject('pageState')

const columns = ref([
  { key: 0, label: '用户编号', visible: true },
  { key: 1, label: '用户名称', visible: true },
  { key: 2, label: '用户昵称', visible: true },
  { key: 3, label: '部门', visible: true },
  { key: 4, label: '手机号码', visible: true },
  { key: 5, label: '状态', visible: true },
  { key: 6, label: '创建时间', visible: true }
])

function emitData() {
  emit('change', tableData.value)
}
function handleSelect(select) {
  selection.value = select
}

function handleAdd(value) {
  value.forEach((val) => {
    const curIndex = tableData.value.findIndex((i) => i.userId === val.userId)
    if (curIndex > -1) return
    tableData.value.push(val)
  })
  emitData()
  dialogOpen.value = false
}

function deleteList() {
  selection.value.forEach((item) => {
    tableData.value = tableData.value.filter((i) => i.userId !== item.userId)
  })
  tableRef.value.clearSelection()
  emitData()
}

if (isEdit.value || isDetail.value || route.query?.factoryWorkshopCode) {
  watch(
    () => props.detail.factoryWorkshopCode,
    () => {
      tableData.value = props.detailSetup
        ? props.detailSetup.table.workshopUserIdsSetup
          ? props.detailSetup.table.workshopUserIdsSetup
          : []
        : props.detail?.workshopUser
          ? props.detail.workshopUser
          : []
      emitData()
    }
  )
}

emitData()
</script>

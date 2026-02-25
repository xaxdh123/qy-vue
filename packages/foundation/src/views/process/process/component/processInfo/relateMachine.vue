<template>
  <div>
    <div class="flex justify-between mb-2 items-center">
      <div class="text-gray-700 text-sm">关联机器</div>
      <div v-if="!isDetail">
        <el-button size="small" type="primary" @click="handleOpen">
          新增
        </el-button>
        <el-button size="small" type="danger" @click="deleteList">
          批量删除
        </el-button>
      </div>
    </div>
    <el-table
      ref="tableRef"
      :data="tableData"
      row-key="effectCraftCode"
      border
      size="small"
      style="width: 100%"
    >
      <el-table-column type="selection" width="35" />
      <el-table-column
        prop="workshopMachineNo"
        label="编码"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <router-link
            :to="{
              name: ROUTE_NAME_ENUM.MACHINE_DETAIL_ROUTE,
              query: {
                workshopMachineId: row.workshopMachineId
              }
            }"
            class="underline text-blue-600"
          >
            {{ row.workshopMachineNo }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column
        prop="workshopMachineName"
        label="名称"
        show-overflow-tooltip
      />
      <el-table-column
        prop="workshopMachineType"
        label="纸张类型"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <span>{{ mapping[row.workshopMachineType] }}</span>
        </template>
      </el-table-column>
    </el-table>
    <select-machine
      v-if="dialogOpen"
      :open="dialogOpen"
      :default-type="props.workshopMachineType"
      :default-codes="tableData.map((i) => i.workshopMachineId)"
      @close="dialogOpen = false"
      @add="handleAddMachine"
    />
  </div>
</template>

<script setup>
import { ElMessage } from 'element-plus'
import { useConfig } from '@/hooks'
import SelectMachine from '@/components/SelectMachine/index.vue'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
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
  },
  workshopMachineType: {
    type: String,
    default: ''
  }
})

const form = reactive({
  attrLimitDevelopValue: '',
  wasteNumEachThousand: '',
  wasteNumEachPlate: ''
})
const dialogOpen = ref(false)
const tableData = ref(
  props.detailSetup
    ? props.detailSetup.tableList.machineCodeList
      ? props.detailSetup.tableList.machineCodeList
      : []
    : props.detail
    ? props.detail.machineList ?? []
    : []
)
const tableRef = ref(null)
const emit = defineEmits(['change'])
const { isEdit, isDetail } = inject('pageState')

const { mapping, configs, getConfig } = useConfig(10)

function emitData() {
  emit('change', tableData.value)
}

function handleOpen() {
  dialogOpen.value = true
}

if (isEdit.value || isDetail.value || route.query?.craftProcessCode) {
  watch(
    () => props.detail.craftProcessCode,
    () => {
      tableData.value = props.detailSetup
        ? props.detailSetup.tableList.machineCodeList
          ? props.detailSetup.tableList.machineCodeList
          : []
        : props.detail
        ? props.detail.machineList ?? []
        : []

      emitData()
    }
  )
}

function deleteList() {
  const list = tableRef.value.getSelectionRows().map((i) => i.workshopMachineId)
  tableData.value = tableData.value.filter(
    (item) => !list.includes(item.workshopMachineId)
  )
  emitData()
}

function handleAddMachine(val) {
  tableData.value = val
  dialogOpen.value = false
  emitData()
}
emitData()
getConfig()
</script>

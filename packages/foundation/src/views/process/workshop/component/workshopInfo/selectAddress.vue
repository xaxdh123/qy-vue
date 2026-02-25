<template>
  <div>
    <div class="flex justify-between mb-2 items-center">
      <div class="text-gray-700 text-sm">工厂地址</div>
      <div>
        <el-button
          v-if="!isDetail"
          size="small"
          type="primary"
          @click="dialogOpen = true"
        >
          选择地址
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
      :data="tableData"
      border
      row-key="factoryAddressId"
      size="small"
      style="width: 100%"
      @selection-change="handleSelect"
    >
      <el-table-column type="selection" reserve-selection width="35" />
      <el-table-column prop="factoryAddressId" label="编码">
        <template #default="{ row }">
          <span
            @click="getrouter(row)"
            class="text-blue-600 underline cursor-pointer"
          >
            {{ row.factoryAddressId }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="factoryAddressName" label="名称" />
      <el-table-column prop="administrator" label="负责人"> </el-table-column>
    </el-table>
    <Select-address
      v-if="dialogOpen"
      :open="dialogOpen"
      :default-codes="tableData.map((i) => i.factoryAddressId)"
      single
      @close="dialogOpen = false"
      @add="handleAdd"
    />
  </div>
</template>

<script setup>
import SelectAddress from '@/components/SelectAddress/index.vue'
import { AddressAPI } from '@api/index'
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
    ? props.detailSetup.table.workshopaddressSetup
      ? props.detailSetup.table.workshopaddressSetup
      : []
    : props.detail
    ? props.detail.factory ? [props.detail.factory] : []
    : []
)
const tableRef = ref(null)
const emit = defineEmits(['change'])

const { isEdit, isDetail } = inject('pageState')

function emitData() {
  emit('change', tableData.value)
}
function handleSelect(select) {
  selection.value = select
}

function handleAdd(value) {
  tableData.value = value
  emitData()
  dialogOpen.value = false
}

function deleteList() {
  selection.value.forEach((item) => {
    tableData.value = tableData.value.filter(
      (i) => i.factoryAddressId !== item.factoryAddressId
    )
  })
  tableRef.value.clearSelection()
  emitData()
}

if (isEdit.value || isDetail.value || route.query?.factoryWorkshopCode) {
  watch(
    () => props.detail.factoryWorkshopCode,
    () => {
      tableData.value = props.detailSetup
        ? props.detailSetup.table.workshopaddressSetup
          ? props.detailSetup.table.workshopaddressSetup
          : []
        : props.detail
        ? [props.detail.factory]
        : []
      emitData()
    }
  )
}

emitData()
</script>

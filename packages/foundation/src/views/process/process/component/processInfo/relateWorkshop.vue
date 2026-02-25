<template>
  <div>
    <div class="flex justify-between mb-2 items-center">
      <div class="text-gray-700 text-sm">关联车间</div>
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
        prop="factoryWorkshopCode"
        label="编码"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <router-link
            :to="{
              name: ROUTE_NAME_ENUM.WORKSHOP_DETAIL_ROUTE,
              query: {
                factoryWorkshopCode: row.factoryWorkshopCode
              }
            }"
            class="underline text-blue-600"
          >
            {{ row.factoryWorkshopCode }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column
        prop="factoryWorkshopName"
        label="名称"
        show-overflow-tooltip
      />
    </el-table>
    <select-workshop
      v-if="dialogOpen"
      :open="dialogOpen"
      :default-codes="tableData.map((i) => i.factoryWorkshopCode)"
      @close="dialogOpen = false"
      @add="handleAddWorkshop"
    />
  </div>
</template>

<script setup>
import { ElMessage } from 'element-plus'
import { useConfig } from '@/hooks'
import SelectWorkshop from '@/components/SelectWorkshop/index.vue'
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
    ? props.detailSetup.tableList.workshopCodeList
      ? props.detailSetup.tableList.workshopCodeList
      : []
    : props.detail
    ? props.detail.workshopList ?? []
    : []
)
const tableRef = ref(null)
const emit = defineEmits(['change'])
const { isEdit, isDetail } = inject('pageState')

function emitData() {
  emit('change', tableData.value)
}

if (isEdit.value || isDetail.value || route.query?.craftProcessCode) {
  watch(
    () => props.detail.craftProcessCode,
    () => {
      tableData.value = props.detailSetup
        ? props.detailSetup.tableList.workshopCodeList
          ? props.detailSetup.tableList.workshopCodeList
          : []
        : props.detail
        ? props.detail.workshopList ?? []
        : []
      emitData()
    }
  )
}

function handleOpen() {
  dialogOpen.value = true
}

function deleteList() {
  const list = tableRef.value
    .getSelectionRows()
    .map((i) => i.factoryWorkshopCode)
  tableData.value = tableData.value.filter(
    (item) => !list.includes(item.factoryWorkshopCode)
  )
  emitData()
}

function handleAddWorkshop(val) {
  tableData.value = val
  dialogOpen.value = false
  emitData()
}
emitData()
</script>

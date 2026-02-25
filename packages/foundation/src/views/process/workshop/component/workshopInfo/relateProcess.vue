<template>
  <div>
    <div class="flex justify-between mb-2 items-center">
      <div class="text-gray-700 text-sm">关联工序</div>
      <div>
        <el-button
          v-if="!isDetail"
          size="small"
          type="primary"
          @click="dialogOpen = true"
        >
          选择工序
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
      row-key="craftProcessCode"
      border
      size="small"
      style="width: 100%"
      @selection-change="handleSelect"
    >
      <el-table-column type="selection" width="35" />
      <el-table-column
        prop="craftProcessCode"
        label="编码"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <router-link
            :to="{
              name: ROUTE_NAME_ENUM.PROCESS_DETAIL_ROUTE,
              query: {
                craftProcessCode: row.craftProcessCode
              }
            }"
            class="underline text-blue-600"
          >
            {{ row.craftProcessCode }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column
        prop="craftProcessName"
        label="名称"
        show-overflow-tooltip
      />
      <el-table-column prop="sortNo" label="排序" show-overflow-tooltip />
      <el-table-column prop="curStatus" label="状态" show-overflow-tooltip />
    </el-table>
    <select-process
      v-if="dialogOpen"
      :open="dialogOpen"
      :default-codes="tableData.map((i) => i.craftProcessCode)"
      @close="dialogOpen = false"
      @add="handleAddAttributes"
    />
  </div>
</template>

<script setup lang="jsx">
import { GlobalAPI } from '@/api/system'
import selectProcess from '@/components/SelectProcess'
import { provide } from 'vue'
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

const selection = ref([])
const { isEdit, isDetail } = inject('pageState')
const dialogOpen = ref(false)
const tableData = ref(
  props.detailSetup
    ? props.detailSetup.table.relateProcessData
    : props.detail?.processList
    ? props.detail.processList
    : []
)
const tableRef = ref(null)

const emit = defineEmits(['change'])

function emitData() {
  emit('change', tableData.value)
}
function handleSelect(select) {
  selection.value = select
}

if (isEdit.value || isDetail.value || route.query?.factoryWorkshopCode) {
  watch(
    () => props.detail?.factoryWorkshopCode,
    () => {
      tableData.value = props.detailSetup
        ? props.detailSetup.table.relateProcessData
        : props.detail?.processList
        ? props.detail.processList
        : []
      emitData()
    }
  )
}

function handleAddAttributes(value) {
  value.forEach((val) => {
    const curIndex = tableData.value.findIndex(
      (i) => i.craftProcessCode === val.craftProcessCode
    )
    if (curIndex > -1) return
    tableData.value.push(val)
  })
  emitData()
  dialogOpen.value = false
}

function deleteList() {
  selection.value.forEach((item) => {
    tableData.value = tableData.value.filter(
      (i) => i.craftProcessCode !== item.craftProcessCode
    )
  })
  tableRef.value.clearSelection()
  emitData()
}

emitData()
</script>

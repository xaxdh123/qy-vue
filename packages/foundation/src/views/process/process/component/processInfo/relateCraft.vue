<template>
  <div>
    <div class="flex justify-between mb-2 items-center">
      <div class="text-gray-700 text-sm">关联工艺</div>
      <div>
        <el-button
          v-if="!isDetail"
          size="small"
          type="primary"
          @click="dialogOpen = true"
        >
          选择工艺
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
      row-key="effectCraftCode"
      border
      size="small"
      style="width: 100%"
    >
      <el-table-column type="selection" width="35" />
      <el-table-column
        prop="effectCraftCode"
        label="编码"
        width="120"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <router-link
            :to="getCodePath(row.effectCraftCode, true)"
            class="underline text-blue-"
          >
            {{ row.effectCraftCode }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column
        prop="effectCraftName"
        label="名称"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column prop="craftAttrRels" label="内容列表">
        <template #default="{ row }">
          <el-tag
            v-for="i in row.craftAttrRels"
            :key="i.craftAttrCode"
            class="mx-1 m-1"
          >
            <!-- {{ isDetail || isEdit ? i.attrName : i.craftAttrName }}-->
            {{ i.craftAttrName ? i.craftAttrName : i.attrName }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>
    <from-craft
      v-if="dialogOpen"
      :open="dialogOpen"
      :default-codes="tableData.map((val) => val.effectCraftCode)"
      @close="dialogOpen = false"
      @add-attribute="handleAddAttributes"
    />
  </div>
</template>

<script setup>
import fromCraft from '@/components/FormCraft/index'
import { getCodePath } from '@/utils'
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
const dialogOpen = ref(false)
const tableData = ref(
  props.detailSetup
    ? props.detailSetup.tableList.craftCodeList
      ? props.detailSetup.tableList.craftCodeList
      : []
    : props.detail
    ? getDefault(props.detail.craftList)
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
        ? props.detailSetup.tableList.craftCodeList
          ? props.detailSetup.tableList.craftCodeList
          : []
        : props.detail
        ? getDefault(props.detail.craftList)
        : []
      emitData()
    }
  )
}

function handleAddAttributes(value) {
  tableData.value = [...value]
  emitData()
  dialogOpen.value = false
}

function getDefault(detail) {
  const ret = []
  if (detail) {
    for (const item of detail) {
      item.craftAttrRels = []
      if (item.requiredAttrRel) item.craftAttrRels.push(item.requiredAttrRel)
      if (item.proprietaryCraftAttrRels)
        item.craftAttrRels.push(...item.proprietaryCraftAttrRels)
      if (item.materialCraftAttrRels)
        item.craftAttrRels.push(...item.materialCraftAttrRels)
      ret.push(item)
    }
  }
  return ret
}

function deleteList() {
  const list = tableRef.value.getSelectionRows().map((i) => i.effectCraftCode)
  tableData.value = tableData.value.filter(
    (item) => !list.includes(item.effectCraftCode)
  )
  emitData()
}

emitData()
</script>

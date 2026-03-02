<template>
  <Dialog
    :open="open"
    :query="ProfitAPI.getSheetPage"
    :tagName="'profitSheetName'"
    :mainKey="'profitSheetCode'"
    :selection="props.selection"
    :title="'选择利润表'"
    @close="emit('close')"
    @submit="save"
    :selected="defaultSelection"
  >
    <template v-slot:cols>
      <el-table-column label="编码" align="center" property="profitSheetCode" />

      <el-table-column property="profitSheetName" label="名称" align="center" />
      <el-table-column
        property="profitFormDescription"
        label="说明"
        align="center"
      />
      <el-table-column label="操作" align="center">
        <template #default="{ row }"
          ><span
            @click="edit(row)"
            style="color: #165dff; cursor: pointer"
            v-hasPermi="['quotation:profit:edit']"
            >编辑</span
          ></template
        >
      </el-table-column>
    </template>
  </Dialog>
</template>
<script setup>
import ProfitAPI from '@/api/__generated__/Profit.ts'
import Dialog from '@qiyin/components/Dialog'
import { usePaginationSelect } from '@qiyin/hooks'
import { ref, defineProps, defineEmits } from 'vue'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  defaultCodes: {
    type: Array,
    default: []
  },
  selection: {
    type: String,
    default: 'single'
  }
})
const emit = defineEmits()
const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: ProfitAPI.getFormDetails,
  defaultCodes: props.defaultCodes
})
const save = ({ selection }) => {
  emit('save', selection)
}
setDefaultSelect()
const edit = (val) => {
  window.open(
    `/quotation/roleManagement/profitForm/editProfit?code=${val.profitSheetCode}`
  )
}
</script>

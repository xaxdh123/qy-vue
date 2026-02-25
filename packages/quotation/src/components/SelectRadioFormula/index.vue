<template>
  <Dialog
    :open="open"
    :category="FormulaCombinationCategoryAPI.getCombinationCategoryList"
    :categoryFormatter="['cateName', 'cateCode']"
    :query="FormulaTogether.getCombinationPage"
    :tagName="'formulaName'"
    :mainKey="'formulaCode'"
    :selection="props.selection"
    :title="'选择公式'"
    @close="emit('close')"
    @submit="save"
    :selected="defaultSelection"
    :append="true"
    :select="selecAdd"
    @open-dialog="openAppendDialog"
  >
    <template v-slot:cols>
      <el-table-column label="编码" align="center" property="formulaCode" />

      <el-table-column property="formulaName" label="名称" align="center" />
      <el-table-column
        property="formulaDescription"
        label="说明"
        align="center"
      />
      <el-table-column label="操作" align="center">
        <template #default="{ row }"
          ><span
            @click="edit(row)"
            style="color: #165dff; cursor: pointer"
            v-hasPermi="['quotation:formula:edit']"
            >编辑</span
          ></template
        >
      </el-table-column>
    </template>
    <template #dialog="{ state, getData }">
      <el-dialog
        v-model="state.dialogOpen"
        @close="state.dialogOpen = false"
        width="1100px"
        title="新增公式"
        :append-to-body="true"
        draggable
        align-center
        z-index="2000"
        top="20px"
      >
        <div v-hasPermi="['quotation:formula:append']">
          <AddFormula
            v-if="state.dialogOpen"
            @close="
              (val) => {
                state.dialogOpen = false
                getData()
                selecAdd = val
              }
            "
          ></AddFormula>
        </div>
      </el-dialog>
    </template>
  </Dialog>
</template>
<script setup>
import FormulaTogether from '@/api/__generated__/FormulaTogether'
import AddFormula from '@/components/AddFormula/addformula.vue'
import Dialog from '@qiyin/components/Dialog'
import { usePaginationSelect } from '@qiyin/hooks'
import FormulaCombinationCategoryAPI from '@/api/__generated__/FormulaCombinationCategory'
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
  service: FormulaTogether.getCombinationById,
  defaultCodes: props.defaultCodes
})
const selecAdd = ref()
const save = ({ selection }) => {
  emit('save', selection)
}
setDefaultSelect()
const edit = (val) => {
  window.open(
    `/quotation/formulaStrategy/formula/Editformula?code=${val.formulaCode}&title=编辑公式`
  )
}

const openAppendDialog = () => {
  // window.open(`/quotation/formulaStrategy/formula/editAllFormulaList?add=1`)
}
</script>

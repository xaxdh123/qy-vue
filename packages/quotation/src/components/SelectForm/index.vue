<template>
  <Dialog
    :open="open"
    :category="PriceFormCategoryAPI.formCategoryList"
    :categoryFormatter="['cateName', 'cateFormCode']"
    :query="FormulaTogetherAPI.getForm"
    :tagName="'formName'"
    :mainKey="'formCode'"
    :selection="props.selection"
    :title="'选择表单'"
    @close="emit('close')"
    @submit="save"
    :selected="defaultCodes"
    :append="true"
    top="20px"
    :select="selecAdd"
  >
    <template v-slot:cols>
      <el-table-column
        prop="formCode"
        label="编码"
        align="center"
        width="100px"
      />
      <el-table-column
        prop="formName"
        label="名称"
        align="center"
        width="100px"
      />
      <el-table-column label="内容列表" align="center">
        <template #default="{ row }">
          <el-tag
            v-for="item in row.attributelist"
            :key="item.attrCode"
            style="margin-right: 5px"
          >
            {{ item.attrName }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        prop="formMatchName"
        label="表单匹配项"
        width="120"
        align="center"
      />
      <el-table-column label="操作" align="center" width="100px"
        ><template #default="{ row }">
          <span
            style="cursor: pointer; color: #165dff"
            @click="edit(row)"
            v-hasPermi="['quotation:form:edit']"
            >编辑</span
          >
        </template></el-table-column
      >
    </template>
    <template #dialog="{ state, getData }">
      <el-dialog
        v-model="state.dialogOpen"
        @close="state.dialogOpen = false"
        width="1100px"
        title="新增表单"
        :append-to-body="true"
        draggable
        align-center
        z-index="2000"
        ><div v-hasPermi="['quotation:form:append']">
          <AppendForm
            v-if="state.dialogOpen"
            @close="
              (val) => {
                state.dialogOpen = false
                getData()
                selecAdd = val
              }
            "
          ></AppendForm></div
      ></el-dialog>
    </template>
  </Dialog>
</template>
<script setup>
import FormulaTogetherAPI from '@/api/__generated__/FormulaTogether'
import PriceFormAPI from '@/api/__generated__/PriceForm'
import AppendForm from '@/components/AddForm/appendForm.vue'
import Dialog from '@qiyin/components/Dialog/index.vue'
import { usePaginationSelect } from '@qiyin/hooks'
import PriceFormCategoryAPI from '@/api/__generated__/PriceFormCategory'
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
    default: 'multi'
  }
})
const emit = defineEmits()
console.log(props.defaultCodes)
const selecAdd = ref()
// const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
//   service: PriceFormAPI.getFormAttr,
//   defaultCodes: props.defaultCodes
// })

const save = ({ selection }) => {
  emit('save', selection)
}
const edit = (val) => {
  if (val.originMaterialSpuCode) {
    window.open(
      `/quotation/priceParameter/addMaterial?row=${val.originMaterialSpuCode}`
    )
  } else {
    window.open(`/quotation/formulaStrategy/form/editform?code=${val.formCode}`)
  }
}
// setDefaultSelect()
</script>

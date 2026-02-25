<template>
  <Dialog
    :open="open"
    :category="PriceFormCategoryAPI.formCategoryList"
    :categoryFormatter="['cateName', 'cateFormCode']"
    :query="FormulaTogetherAPI.getForm"
    :tagName="'formName'"
    :mainKey="'formCode'"
    :selection="'multi'"
    :title="'选择表单'"
    @close="emit('close')"
    @submit="save"
    :selected="defaultSelection"
    :append="true"
    top="20px"
  >
    <template v-slot:cols>
      <el-table-column prop="formCode" label="编码" align="center" />
      <el-table-column prop="formName" label="名称" align="center" />
      <el-table-column label="内容列表" align="center">
        <template #default="{ row }">
          <el-tag v-for="item in row.attributelist" :key="item.attrCode">
            {{ item.attrName }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="formMatchName" label="表单匹配项" width="120" />
    </template>
    <template #dialog="{ state, getData }">
      <el-dialog
        v-model="state.dialogOpen"
        @close="state.dialogOpen = false"
        width="1200px"
        titel="新增表单"
        append-to-body="true"
        ><AppendForm
          v-if="state.dialogOpen"
          @close="
            () => {
              state.dialogOpen = false
              getData()
            }
          "
        ></AppendForm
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
  }
})

const emit = defineEmits()
const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: PriceFormAPI.getFormAttrPage,
  defaultCodes: props.defaultCodes
})

const save = ({ selection }) => {
  emit('save', selection)
}
setDefaultSelect()
</script>

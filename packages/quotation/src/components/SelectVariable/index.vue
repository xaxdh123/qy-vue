<template>
  <Dialog
    :open="props.open"
    :category="PriceVariableCategoryAPI.variableCategoryList"
    :categoryFormatter="['cateName', 'cateVariableCode']"
    :query="FormulaTogetherAPI.getVariable"
    :tagName="'publicVariableName'"
    :mainKey="'publicVariableCode'"
    :selection="props.selection"
    :title="props.title"
    @close="variableFlag = false"
    @submit="save"
    :selected="defaultCodes"
    :append="true"
    :select="selecAdd"
  >
    <template v-slot:cols>
      <el-table-column
        label="编码"
        property="publicVariableCode"
        align="center"
      />

      <el-table-column
        property="publicVariableName"
        label="名称"
        align="center"
      />
      <el-table-column
        property="publicVariableRealValue"
        label="变量值"
        align="center"
      />
      <el-table-column label="操作" align="center" width="100px"
        ><template #default="{ row }">
          <span
            style="cursor: pointer; color: #165dff"
            @click="edit(row)"
            v-hasPermi="['quotation:commonVariable:edit']"
            >编辑</span
          >
        </template></el-table-column
      >
    </template>
    <template #dialog="{ state, getData }">
      <el-dialog
        v-model="state.dialogOpen"
        @close="state.dialogOpen = false"
        width="1200px"
        titel="新增变量"
        append-to-body
        align-center
        draggable
        z-index="2000"
        ><div v-hasPermi="['quotation:commonVariable:append']"></div>
        <AddPublicVariable
          v-if="state.dialogOpen"
          @close="
            (val) => {
              state.dialogOpen = false
              getData()
              selecAdd = val
            }
          "
        ></AddPublicVariable
      ></el-dialog>
    </template>
  </Dialog>
</template>
<script setup>
import AddPublicVariable from '@/components/AddPublicVariable/commonVariableAppend.vue'
import Dialog from '@qiyin/components/Dialog/index.vue'
import { usePaginationSelect } from '@qiyin/hooks'
import {
  PriceVariableCategoryAPI,
  FormulaTogetherAPI
} from '@/api/__generated__/index.ts'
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
  },
  title: {
    type: String,
    default: '选择变量'
  }
})
const emit = defineEmits()

const selecAdd = ref()
// const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
//   service: PriceFormAPI.getFormAttr,
//   defaultCodes: props.defaultCodes
// })

const save = ({ selection }) => {
  emit('save', selection)
}
const edit = (val) => {
  window.open(
    `/quotation/formulaStrategy/commonVariable/editCommonVariableAppend?row=${JSON.stringify(
      val
    )}`
  )
}
// setDefaultSelect()
</script>

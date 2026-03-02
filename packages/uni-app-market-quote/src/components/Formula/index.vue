<template>
  <Dialog
    v-if="open"
    :open="open"
    :category="FormulaCombinationCategoryAPI.getCombinationCategoryList"
    :categoryFormatter="['cateName', 'cateCode']"
    :query="FormulaTogetherAPI.getCombinationPage"
    :tagName="'formulaName'"
    :mainKey="'formulaCode'"
    :selection="'multi'"
    :title="'选择公式入参'"
    @close="emit('close')"
    @submit="save"
    :selected="defaultSelection"
    :append="true"
  >
    <template v-slot:cols>
      <el-table-column prop="formulaCode" label="编码" />
      <el-table-column prop="formulaName" label="名称" show-overflow-tooltip />

      <el-table-column prop="formulaDescription" label="说明" />
      <el-table-column label="操作"
        ><template #default="{ row }"
          ><span @click="editFormula(row)" class="btn">编辑</span></template
        ></el-table-column
      >
    </template>
    <template #dialog="{ state, getData }">
      <el-dialog
        v-model="state.dialogOpen"
        @close="state.dialogOpen = false"
        width="1200px"
        titel="新增公式"
        append-to-body="true"
        ><Addformula
          v-if="state.dialogOpen"
          @close="
            () => {
              state.dialogOpen = false;
              getData();
            }
          "
        />
      </el-dialog>
    </template>
  </Dialog>
</template>
<script setup>
import FormulaTogetherAPI from "@/api/__generated__/FormulaTogether";
import Addformula from "@/components/AddFormula/addformula.vue";
import Dialog from "@qiyin/components/Dialog";
import { usePaginationSelect } from "@qiyin/hooks";
import FormulaCombinationCategoryAPI from "@/api/__generated__/FormulaCombinationCategory";
import { ref, defineProps, defineEmits } from "vue";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  defaultCodes: {
    type: Array,
    default: [],
  },
});
const emit = defineEmits();
const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: FormulaTogetherAPI.getCombinationById,
  defaultCodes: props.defaultCodes,
});

const save = ({ selection }) => {
  emit("save", selection);
};
const editFormula = (val) => {
  window.open(`/quotation/formulaStrategy/formula/Editformula?code=${val.formulaCode}`);
};
setDefaultSelect();
</script>

<style scoped>
.btn {
  cursor: pointer;
  color: #165dff;
}
</style>

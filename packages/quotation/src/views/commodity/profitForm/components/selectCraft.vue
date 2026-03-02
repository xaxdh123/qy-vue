<template>
  <Dialog
    :open="props.open"
    :category="TechnologyAPI.getCategory"
    :categoryFormatter="['cateName', 'cateCraftCode']"
    :query="TechnologyAPI.getCraftList"
    :tagName="'effectCraftName'"
    :mainKey="'effectCraftCode'"
    :title="'选择工艺'"
    @close="emit('close')"
    @submit="save"
    :selected="props.defaultData"
    selection="single"
  >
    <template v-slot:cols>
      <el-table-column label="编码" property="effectCraftCode" align="center">
      </el-table-column>
      <el-table-column
        property="effectCraftName"
        label="名称"
        align="center"
      /> </template
  ></Dialog>
</template>
<script setup>
import { useHeight } from "@qiyin/hooks";
import { ref, reactive, defineProps, defineEmits, nextTick, watch } from "vue";
import TechnologyAPI from "@/api/__generated__/Technology";

import Dialog from "@qiyin/components/Dialog";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  defaultData: {
    type: Array,
    default: [],
  },
  editData: {
    type: Object,
    default: {},
  },
  selection: {
    type: String,
    default: "multi",
  },
});

const selecAdd = ref();
const emit = defineEmits();

const save = ({ selection }) => {
  emit("save", selection);
};
</script>
<style scoped>
.btn {
  color: #165dff;
  cursor: pointer;
}
</style>

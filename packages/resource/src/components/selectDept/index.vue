<template>
  <Dialog
    :open="props.open"
    :query="PermissionApi.listUsingGET"
    :tagName="'deptName'"
    :mainKey="'deptId'"
    :selection="props.selection"
    :title="'选择部门'"
    @close="emit('close')"
    @submit="save"
    :selected="props.defaultCodes"
    searchKey="deptName"
    :responseFormatter="responseFormatter"
  >
    <template v-slot:cols>
      <el-table-column label="编码" align="center" property="deptId" />
      <el-table-column property="deptName" label="名称" align="center" />
    </template>
  </Dialog>
</template>
<script setup>
import PermissionApi from "@qiyin/api/__generated__/PermissionApi.ts";
import Dialog from "@qiyin/components/Dialog";
import { usePaginationSelect } from "@qiyin/hooks";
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
  selection: {
    type: String,
    default: "single",
  },
  default: {
    type: Array,
    default: null,
  },
});
const emit = defineEmits();

const save = ({ selection }) => {
  emit("save", selection);
};
const responseFormatter = (res) => {
  return {
    code: res.code,
    data: {
      records: res.data,
    },
  };
};
</script>

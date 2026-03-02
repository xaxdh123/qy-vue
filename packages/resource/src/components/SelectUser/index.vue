<template>
  <Dialog
    :open="open"
    :query="SchoolAPI.getManagePage"
    :tagName="'userName'"
    :mainKey="'userId'"
    :selection="props.selection"
    :title="'选择人员'"
    @close="emit('close')"
    @submit="save"
    :selected="props.default ? props.default : defaultSelection"
    searchKey="userName"
  >
    <template v-slot:cols>
      <el-table-column label="编码" align="center" property="userId" />
      <el-table-column property="deptName" label="部门" align="center" />
      <el-table-column property="userName" label="名称" align="center" />
      <el-table-column property="lectureCount" label="讲课次数" align="center" />
      <el-table-column property="attendanceCount" label="听课次数" align="center" />
    </template>
  </Dialog>
</template>
<script setup>
import SchoolAPI from "@/api/__generated__/School.ts";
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
const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: SchoolAPI.getManageUserDetail,
  defaultCodes: props.defaultCodes,
});

const save = ({ selection }) => {
  emit("save", selection);
};
const init = () => {
  if (props.default) return;
  setDefaultSelect();
};
init();
</script>

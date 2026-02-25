<template>
  <Dialog
    :open="open"
    :query="SchoolAPI.getLectureList"
    :tagName="'userName'"
    :mainKey="'lectureId'"
    :selection="props.selection"
    :title="'选择开课课程'"
    @close="emit('close')"
    @submit="save"
    :selected="props.defaultSelection"
    searchKey="userName"
  >
    <template v-slot:cols>
      <el-table-column label="时间" align="center" property="lectureTime"
        ><template #default="{ row }">
          {{ YYYYMMDD(row.lectureTime) }}
        </template></el-table-column
      >
      <el-table-column property="courseName" label="课程" align="center" />
    </template>
  </Dialog>
</template>
<script setup>
import SchoolAPI from "@/api/__generated__/School.ts";
import Dialog from "@qiyin/components/Dialog";
import { usePaginationSelect } from "@qiyin/hooks";
import { ref, defineProps, defineEmits } from "vue";
import { YYYYMMDD, YYYYMM, amountFormatter } from "@qiyin/utils";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  defaultSelection: {
    type: Array,
    default: [],
  },
  selection: {
    type: String,
    default: "single",
  },
});
const emit = defineEmits();

const save = ({ selection }) => {
  emit("save", selection);
};
</script>

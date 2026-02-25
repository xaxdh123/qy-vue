<template>
  <Dialog
    :open="open"
    :category="CourseAPI.getCoursePage"
    :categoryFormatter="['cateName', 'courseCateCode']"
    :query="SchoolAPI.getCoursePage"
    :tagName="'courseName'"
    :mainKey="'courseCode'"
    :selection="props.selection"
    :title="'选择课程'"
    @close="emit('close')"
    @submit="save"
    :selected="defaultSelection"
  >
    <template v-slot:cols>
      <el-table-column label="编码" align="center" property="courseCode" />

      <el-table-column property="courseName" label="名称" align="center" />
      <el-table-column property="remark" label="说明" align="center" />
      <el-table-column label="操作" align="center">
        <template #default="{ row }"
          ><span @click="edit(row)" style="color: #165dff; cursor: pointer"
            >编辑</span
          ></template
        >
      </el-table-column>
    </template>
  </Dialog>
</template>
<script setup>
import SchoolAPI from "@/api/__generated__/School.ts";
import Dialog from "@qiyin/components/Dialog";
import { usePaginationSelect } from "@qiyin/hooks";
import CourseAPI from "@/api/__generated__/Course.ts";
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
});
const emit = defineEmits();
const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: SchoolAPI.getCourseDetails,
  defaultCodes: props.defaultCodes,
});
const selecAdd = ref();
const save = ({ selection }) => {
  emit("save", selection);
};
setDefaultSelect();
const edit = (val) => {
  window.open(`/trainIntegral/course/editCourse?code=${val.courseCode}`);
};
</script>

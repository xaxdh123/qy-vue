<template>
  <qy-dialog
    title="考勤表"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="handleClosed"
    width="1600px"
    align-center
    append-to-body
  >
    <div class="" v-loading="loading">
      <h2 class="flex justify-center">{{ titleList[0] }}</h2>
      <div class="flex justify-end mb-3">{{ titleList[1] }}</div>
      <el-table
        :data="tableData"
        border
        style="width: 100%"
        height="600px"
        row-key="item0"
      >
        <el-table-column
          v-for="(item, index) in headList"
          :key="index"
          :label="item"
          :prop="'item' + index"
          :width="labelList.findIndex((i) => i == item) === -1 ? '' : '150px'"
        />
      </el-table>
    </div>
  </qy-dialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog";
import { ref, reactive, defineProps, defineEmits } from "vue";
import { ElMessage, ElButton, ElLink } from "element-plus";
import RuleAPI from "@/api/__generated__/Rule.ts";

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  data: {
    type: Object,
    default: null,
  },
});
const emit = defineEmits(["close", "save"]);
const titleList = ref([]);
const tableData = ref([]);
const headList = ref([]);
const labelList = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20",
  "21",
  "22",
  "23",
  "24",
  "25",
  "26",
  "27",
  "28",
  "29",
  "30",
  "31",
  "六",
  "日",
];
const loading = ref(false);
const init = async () => {
  loading.value = true;
  tableData.value = props.data.data;
  tableData.value.forEach((item) => {
    Object.keys(item).forEach((key) => {
      item[`item${key}`] = item[key];
      delete item[key];
    });
  });
  headList.value = props.data.headers;
  titleList.value = props.data.beforeHeaders;
  nextTick(() => {
    loading.value = false;
  });
};
const handleClosed = () => {
  emit("close");
};
const submit = async () => {
  loading.value = true;

  emit("save", body);

  loading.value = false;
};
</script>
<style scoped lang="scss"></style>

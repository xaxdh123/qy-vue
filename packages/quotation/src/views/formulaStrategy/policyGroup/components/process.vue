<template>
  <qy-dialog
    title="工序类型"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="handleClosed"
    width="1000px"
    align-center
    append-to-body
  >
    <div class="">
      <el-form label-width="100px">
        <el-row style="line-height: 32px" justify="center">
          <el-col :span="10">
            <el-form-item label="策略树">
              <div class="content-wrapper">
                <span v-if="tableData.length">
                  <el-tag
                    v-for="iitem in tableData"
                    :key="iitem.strategyTreeCode"
                    style="margin-right: 4px"
                  >
                    {{ iitem.strategyTreeName }}
                  </el-tag>
                  <el-button
                    size="small"
                    type="primary"
                    @click="followFlag = true"
                    class="ml-1"
                  >
                    修改
                  </el-button>
                </span>
                <span v-else style="margin-right: 4px">
                  <el-tag type="info">无</el-tag>
                  <el-button
                    size="small"
                    type="primary"
                    @click="followFlag = true"
                    class="ml-1"
                  >
                    添加
                  </el-button>
                </span>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="工序类型 ">
              <el-select v-model="process" placeholder="请选择类型" size="large">
                <el-option
                  v-for="item in processList"
                  :key="item.arrangeTypeCode"
                  :label="item.arrangeTypeName"
                  :value="item.arrangeTypeCode"
                /> </el-select></el-form-item></el-col></el-row
      ></el-form>
      <Follow
        v-if="followFlag"
        :open="followFlag"
        @saveFollow="saveFollow"
        @close="followFlag = false"
        :defaultCodes="tableData.map((i) => i.strategyTreeCode)"
        selection="single"
      ></Follow>
    </div>
  </qy-dialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog";
import { ref, reactive, defineProps, defineEmits } from "vue";
import { ElMessage, ElButton, ElLink } from "element-plus";
import Follow from "@/components/SelectStrategyTree";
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
const process = ref("");
const tableData = ref([]);
const headList = ref([]);
const processList = ref([]);
const loading = ref(false);
const followFlag = ref(false);
const init = async () => {
  if (props.data) {
    if (props.data.strategyTree) {
      tableData.value.push(props.data.strategyTree);
    }
    if (props.data.process) {
      process.value = props.data.process.arrangeTypeCode;
    }
  }
};
const handleClosed = () => {
  emit("close");
};
const submit = async () => {
  let arr = processList.value.filter((i) => i.arrangeTypeCode === process.value);
  emit("save", { strategyTree: tableData.value[0], process: arr[0] });
};
const saveFollow = (val) => {
  tableData.value = val;
  followFlag.value = false;
};
</script>
<style scoped lang="scss">
.el-row {
  margin-bottom: 30px;
}

:deep(.checkbox) {
  .el-checkbox {
    display: none;
  }
}
.tag-wrapper {
  display: inline-block;
  margin-bottom: 20px;
}
.btn {
  cursor: pointer;
  margin-right: 5px;
  color: #165dff;
}
.text {
  display: inline-block;
  height: 56px;
  line-height: 56px;
}
.el-select {
  margin: 0;
  width: 80%;
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 80%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
.el-form-item {
  color: #606266;
  font-weight: bold;
}
</style>

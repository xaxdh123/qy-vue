<template>
  <el-dialog
    :model-value="props.open"
    width="960px"
    title="新增展开方式"
    draggable
    @closed="handleClosed"
  >
    <div style="display: flex">
      <el-alert
        title="请点击选择要添加的展开方式"
        type="info"
        :closable="false"
        show-icon
      />
      <el-button type="primary" @click="dialogVisible = true" style="margin-left: 10px"
        >新增</el-button
      >
    </div>

    <el-tabs v-model="activeName">
      <el-tab-pane label="选择展开方式" name="select">
        <SelectCom
          ref="selectWidgetRef"
          :defaultCodes="props.defaultCodes"
          @add-expansion="handleAddWidget"
          :selectAdd="selectAdd"
        />
      </el-tab-pane>
      <el-tab-pane label="复制展开方式" name="copy" lazy>
        <copyCom
          ref="addWidgetRef"
          :defaultCodes="props.defaultCodes"
          @add-expansion="handleAddWidget"
          @copy="handleCopy"
          :productName="productName"
        />
      </el-tab-pane>
    </el-tabs>
  </el-dialog>
  <el-dialog
    v-if="dialogVisible"
    v-model="dialogVisible"
    width="1200px"
    top="20px"
    title="新建展开方式"
    draggable
    destroy-on-close
    append-to-body
  >
    <AddExpansionMode
      ref="appendExpangetRef"
      :embed-code="selectRow?.expansionCode"
      :productName="productName"
      @close="
        (val) => {
          dialogVisible = false;
          selectAdd = val;
        }
      "
    >
    </AddExpansionMode>
  </el-dialog>
</template>
<script setup>
import { defineProps, ref, defineEmits, watch } from "vue";
import SelectCom from "./SelectCom.vue";
import copyCom from "./copyCom.vue";
import AddExpansionMode from "@/components/AddExpansionMode/index.vue";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  defaultCodes: {
    type: Array,
    default: [],
  },
  productName: {
    type: String,
    default: null,
  },
});
const emit = defineEmits();
const activeName = ref("select");
const dialogVisible = ref(false);
const selectRow = ref();
const selectAdd = ref();
const handleClosed = () => {
  emit("close");
};
const handleAddWidget = (val) => {
  emit("save", val);
};
const handleCopy = (val) => {
  dialogVisible.value = true;
  selectRow.value = val;
};
watch(
  () => dialogVisible.value,
  () => {
    if (!dialogVisible.value) {
      selectRow.value = null;
    }
  }
);
</script>

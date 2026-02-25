<template>
  <qyDialog
    title="复制利润表"
    :model-value="props.open"
    destroy-on-close
    draggable
    @confirm="save"
    @cancel="emit('close')"
    width="700px"
    align-center
    append-to-body
  >
    <el-form v-model="form" ref="formRef" class="flex justify-around"
      ><el-form-item label="利润表名称" prop="profitFormName"
        ><el-input v-model="form.profitFormName" @input="capitalize" /></el-form-item
      ><el-form-item label="利润表编码" prop="profitFormCode"
        ><el-input v-model="form.profitFormCode">
          <template #prepend> PO- </template></el-input
        ></el-form-item
      ></el-form
    >
  </qyDialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog";
import { customPinyin, pinyin } from "pinyin-pro";

import { ElMessage } from "element-plus";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
});
const emit = defineEmits(["close", "save"]);
const formRef = ref();
const form = reactive({
  profitFormCode: "",
  profitFormName: "",
});

const save = async () => {
  if (form.profitFormName === "" || form.profitFormCode === "") {
    ElMessage.error("名称或编码不能为空");
    return;
  }
  emit("save", form);
};

const capitalize = (val) => {
  let code = pinyin(val, { pattern: "first", type: "array" }).join("");
  form.profitFormCode = pinyin(code, {
    toneType: "none",
  })
    .replace(/\s/g, "")
    .toUpperCase();
};
</script>

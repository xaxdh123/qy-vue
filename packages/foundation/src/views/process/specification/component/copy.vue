<template>
  <qyDialog
    title="复制规格"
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
      ><el-form-item label="规格名称" prop="factorySpecificationName"
        ><el-input
          v-model="form.factorySpecificationName"
          @input="capitalize" /></el-form-item
      ><el-form-item label="规格编码" prop="factorySpecificationCode"
        ><el-input v-model="form.factorySpecificationCode">
          <template #prepend> {{ CODE_ENUM.SPEC_CODE }}- </template></el-input
        ></el-form-item
      ></el-form
    >
  </qyDialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog";
import { customPinyin, pinyin } from "pinyin-pro";
import { CODE_ENUM } from "@/utils/enum";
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
  factorySpecificationCode: "",
  factorySpecificationName: "",
});

const save = async () => {
  if (form.factorySpecificationName === "" || form.factorySpecificationCode === "") {
    ElMessage.error("名称或编码不能为空");
    return;
  }
  emit("save", form);
};

const capitalize = (val) => {
  let code = pinyin(val, { pattern: "first", type: "array" }).join("");
  form.factorySpecificationCode = pinyin(code, {
    toneType: "none",
  })
    .replace(/\s/g, "")
    .toUpperCase();
};
</script>

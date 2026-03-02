<template>
  <el-dialog
    v-model="props.open"
    :title="props.title"
    @closed="close"
    :width="props.width"
    @opened="init"
    id="dialog"
  >
    <div class="px-6 pb-6">
      <el-row justify="end" style="margin-bottom: 10px">
        <el-checkbox v-model="form.isDefault" label="默认地址" v-if="defaultFlag" />
      </el-row>
      <el-form label-width="110px" :model="form" :rules="rules" ref="formRef" status-icon>
        <el-form-item label="收件人姓名：" prop="recvName">
          <el-input v-model="form.recvName" placeholder="请输入收货人姓名" />
        </el-form-item>
        <el-form-item label="收货人电话：" prop="recvPhone">
          <el-input
            v-model="form.recvPhone"
            placeholder="请收入收货人手机号"
            @input="filte"
          />
        </el-form-item>
        <el-form-item label="所在地区：" prop="recvAddressId">
          <el-cascader
            v-model="form.recvAddressId"
            class="w-full"
            :options="regionData"
            placeholder="选择地区"
            popper-class="custom"
            placement="bottom-start"
            :teleported="false"
          />
        </el-form-item>
        <el-form-item label="详细地址：" prop="recvArea">
          <el-input
            v-model="form.recvArea"
            type="textarea"
            placeholder="请输入详细地址，小区楼栋/乡村名称"
          />
        </el-form-item>
      </el-form>
      <el-row justify="end">
        <el-button @click="add">确定</el-button>
        <el-button @click="close">取消</el-button>
      </el-row>
    </div>
  </el-dialog>
</template>
<script setup>
import { ref, reactive, defineProps, defineEmits } from "vue";
import { regionData, CodeToText, TextToCode } from "element-china-area-data";

import { ElMessage } from "element-plus";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  row: {
    type: Object,
    default: null,
  },
  title: {
    type: String,
    default: "修改收货地址",
  },
  defaultFlag: {
    type: Boolean,
    default: true,
  },
  phoneFlag: {
    type: Boolean,
    default: false,
  },
  width: {
    type: String,
    default: "420px",
  },
});
const emit = defineEmits();

const form = reactive({
  recvAddressId: [],
  recvName: "",
  recvPhone: "",
  recvArea: "",
  isDefault: false,
  recvAddress: "",
});
const rules = reactive({
  recvName: [
    {
      required: true,
      message: "缺少名称",
      trigger: "blur",
    },
  ],
  recvPhone: [
    {
      required: true,
      message: "缺少手机号",
      trigger: "blur",
    },
  ],
  recvAddressId: [
    {
      required: true,
      message: "缺少所在地区",
      trigger: "blur",
    },
  ],
  recvArea: [
    {
      required: true,
      message: "缺少详细地址",
      trigger: "blur",
    },
  ],
});

const formRef = ref(null);
const close = () => {
  emit("close");
};
const init = () => {
  if (props.row) {
    Object.assign(form, props.row);
    if (form.isDefault == 0) {
      form.isDefault = true;
    } else {
      form.isDefault = false;
    }
    let dep = TextToCode;
    let arr = props.row.recvAddress.split(",");

    form.recvAddressId = arr.map((i) => {
      dep = dep[i];
      return dep?.code;
    });
  }
};
const filte = () => {
  const integerPattern = /^-?\d+$/;
  form.recvPhone = form.recvPhone.replace(/[^0-9]/g, "");
};
const add = async () => {
  const valid = await formRef.value.validate();
  if (!valid) return false;
  const phoneNumberPattern = /^1[3456789]\d{9}$/;

  if (phoneNumberPattern.test(form.recvPhone)) {
    const body = {
      ...form,
      recvAddress: form.recvAddressId.map((c) => CodeToText[c]).join(","),
      recvAddressId: form.recvAddressId[2],
      recvPhone: `${form.recvPhone}`,
    };
    if (props.defaultFlag) {
      body.isDefault = form.isDefault ? 0 : -1;
    } else {
      delete body.isDefault;
    }
    emit("save", body);
  } else {
    ElMessage.error("请输入正确的手机号");
  }
};
</script>
<style scoped lang="scss">
:deep(.el-input-number .el-input-number__decrease) {
  display: none;
}
:deep(.el-dialog) {
  border-radius: 4px;
}
:deep(#dialog > .el-dialog__body) {
  border-top: 1px solid #999 !important;
  padding-top: 0;
}
@media screen and (max-width: 640px) {
  :deep(.custom .el-cascader-panel .el-cascader-menu) {
    width: 120px !important;
    min-width: 120px;
  }
}
</style>

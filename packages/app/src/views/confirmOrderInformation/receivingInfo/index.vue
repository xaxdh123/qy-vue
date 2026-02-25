<template>
  <el-drawer
    v-model="props.open"
    title="收货信息"
    direction="rtl"
    :size="650"
    append-to-body
    @close="emit('close')"
  >
    <template #header>
      <div class="text-[18px] text-black font-bold">收货信息</div>
    </template>
    <el-form ref="formRef" :model="form" :rules="rules">
      <el-form-item label="粘贴地址">
        <el-input
          v-model="textarea"
          style="width: 100%"
          :rows="8"
          type="textarea"
          placeholder="粘贴地址区域地址如有特殊备注(如楼栋门牌号,店铺地址,向东50米,不放菜鸟驿站等)，请写在圆括号内示例：张xx，136xxxxxxxx，xx省xx市xx区xx路/街道xx号(非地址的备注信息请写在括号内，如楼栋门牌号,店铺地址,向东50米,不放菜鸟驿站等)"
        />
        <div class="mt-2">
          <el-button
            style="background: #333; border-color: #333; color: white"
            size="small"
            @click="handleConfirm"
            >识别地址</el-button
          >
          <!-- <el-button
            style="background: #333; border-color: #333; color: white"
            size="small"
            >识别单号</el-button
          > -->
        </div>
      </el-form-item>
      <el-form-item label="收 货 人" prop="recvName">
        <el-input v-model="form.recvName" style="width: 100%" @change="delId" />
      </el-form-item>
      <el-form-item label="手 机 号" prop="recvPhone">
        <el-input v-model="form.recvPhone" style="width: 100%" @change="delId" />
      </el-form-item>
      <el-form-item label="所在地区" prop="recvAddressId">
        <el-cascader
          v-model="form.recvAddressId"
          class="w-full"
          :options="regionData"
          placeholder="选择地区"
          popper-class="custom"
          placement="bottom-start"
          :teleported="false"
          @change="delId"
        />
      </el-form-item>
      <el-form-item label="详细地址" prop="recvArea">
        <el-input
          v-model="form.recvArea"
          style="width: 100%"
          type="textarea"
          :rows="4"
          maxlength="200"
          show-word-limit
          @change="delId"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="flex text-left">
        <div class="flex-grow">
          <el-button @click="addressFlag = true">选择常用地址</el-button>
        </div>
        <el-button @click="emit('close')">取消</el-button>
        <el-button
          type=""
          style="background: #333; border-color: #333; color: white"
          @click="save"
          >确认修改</el-button
        >
      </div>
    </template>
    <addressList
      v-if="addressFlag"
      :open="addressFlag"
      @close="addressFlag = false"
      @save="saveAdress"
    ></addressList>
  </el-drawer>
</template>
<script setup>
import { reactive, ref, defineProps, defineEmits } from "vue";
import user from "@/store/modules/userInfo";
import { regionData, CodeToText, TextToCode } from "element-china-area-data";
import addressList from "./addressList.vue";
import to from "await-to-js";
import { addressParse } from "@qiyin/utils";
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
const emit = defineEmits(["save", "close"]);
const addressFlag = ref(false);
const formRef = ref();
const form = reactive({
  recvName: "",
  recvPhone: "",
  recvAddressId: "",
  recvArea: "",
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
const textarea = ref("");
const init = () => {
  if (props.data) {
    Object.assign(form, props.data);
    let dep = TextToCode;
    let arr = form.recvAddress.split(",");

    form.recvAddressId = arr.map((i) => {
      dep = dep[i];
      return dep?.code;
    });
  } else {
    form.recvName = user().userInfo.userName;
    form.recvPhone = user().userInfo.userPhone;
  }
};
const saveAdress = (val) => {
  Object.assign(form, val);

  let dep = TextToCode;
  let arr = val.recvAddress.split(",");

  form.recvAddressId = arr.map((i) => {
    dep = dep[i];
    return dep?.code;
  });
  addressFlag.value = false;
};
async function handleConfirm() {
  const [
    err,
    {
      data: { express_extract: val },
    },
  ] = await to(addressParse(textarea.value));
  if (err) {
    return ElMessage.error("地址解析错误");
  }
  delId();
  form.recvAddress = `${val.prov ?? ""},${val.city ?? ""},${val.district ?? ""}`;
  form.recvArea = `${val.addr_info ?? ""}`;
  form.recvName = `${val.per ?? ""}`;
  form.recvPhone = `${val.tel ?? ""}`;
  let dep = TextToCode;
  let arr = form.recvAddress.split(",");
  form.recvAddressId = arr.map((i) => {
    dep = dep[i];
    return dep?.code;
  });
}
const save = async () => {
  const valid = await formRef.value.validate();
  if (!valid) return false;
  const phoneNumberPattern = /^1[3456789]\d{9}$/;

  if (phoneNumberPattern.test(form.recvPhone)) {
    console.log(form);
    const body = {
      ...form,
      recvAddress: form.recvAddressId.map((c) => CodeToText[c]).join(","),
      recvAddressId: form.recvAddressId[2],
      recvPhone: `${form.recvPhone}`,
      address: form.recvAddressId.map((c) => CodeToText[c]),
    };
    emit("save", body);
  } else {
    ElMessage.error("请输入正确的手机号");
  }
};
const delId = () => {
  delete form.recvId;
};
init();
</script>
<style scoped lang="scss">
:deep(.el-drawer .rtl .el-drawer__header) {
  border-bottom: 1px solid #e8e8e8;
}
</style>

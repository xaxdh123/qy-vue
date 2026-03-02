<template>
  <el-drawer
    v-model="props.open"
    direction="rtl"
    :size="500"
    append-to-body
    @close="emit('close')"
  >
    <template #header>
      <div class="text-[18px] text-black font-bold">
        {{ props.data ? "编辑地址" : "新增地址" }}
      </div>
    </template>
    <el-form :model="form" :rules="rules" ref="formRef">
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
            style="background: #f5f7fa; color: #409eff"
            size="small"
            text
            @click="handleConfirm"
            >智能识别</el-button
          >
        </div>
      </el-form-item>
      <el-form-item label="收 货 人" prop="recvName">
        <el-input v-model="form.recvName" style="width: 100%" />
      </el-form-item>
      <el-form-item label="手 机 号" prop="recvPhone">
        <el-input v-model="form.recvPhone" style="width: 100%" />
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
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="flex justify-end">
        <el-button @click="emit('close')">取消</el-button>
        <el-button
          type=""
          style="background: #333; border-color: #333; color: white"
          @click="saveAdress"
          >确定</el-button
        >
      </div>
    </template>
  </el-drawer>
</template>
<script setup>
import { reactive, ref, defineProps, defineEmits } from "vue";
import user from "@/store/modules/userInfo";
import AppAPI from "@/api/__generated__/App";
import { regionData, CodeToText, TextToCode } from "element-china-area-data";
import { ElMessage, ElMessageBox } from "element-plus";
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
  isDefault: -1,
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
    let arr = props.data.recvAddress.split(",");

    form.recvAddressId = arr.map((i) => {
      dep = dep[i];
      return dep?.code;
    });
  } else {
    form.recvName = user().userInfo.userName;
    form.recvPhone = user().userInfo.userPhone;
  }
};
const saveAdress = async () => {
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

    if (props.data) {
      const res = await AppAPI.updateUserAddress(body);
      if (res.code === 200) {
        ElMessage.success("修改地址成功");
        emit("save");
      }
    } else {
      const res = await AppAPI.addUserAddress(body);
      if (res.code === 200) {
        ElMessage.success("新增地址成功");
        emit("save");
      }
    }
  } else {
    ElMessage.error("请输入正确的手机号");
  }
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
init();
</script>

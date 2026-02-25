<template>
  <div v-loading="formModel().loading">
    <div class="text-sm flex mb-5 items-center">
      导入的文件：
      <div
        class="overflow-hidden text-ellipsis whitespace-nowrap text-base font-bold"
        v-if="fileList.length"
      >
        {{ fileList[0].name }}
      </div>
      <div v-else class="text-red-600 text-base">请导入excel文件</div>
    </div>
    <div class="flex items-center mb-5">
      <el-upload
        ref="upload"
        class="upload-demo w-full"
        :action="action"
        :limit="1"
        drag
        :on-success="uploadfile"
        :on-exceed="handleExceed"
        :file-list="fileList"
        :before-upload="beforeUpload"
        :show-file-list="false"
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">将文件拖拽到此处或 <em>点击此处</em></div>
        <template #tip> </template>
      </el-upload>
    </div>

    <div class="bg-[#fffbe6] rounded-xl h-[124px]" style="border: 1px solid #ffe58f">
      <div
        class="text-[#1890ff] text-sm h-8 leading-8 pl-[22px] cursor-pointer"
        style="border-bottom: solid 1px #e8e8e8"
        @click="downLoad"
      >
        下载报价模板文件
      </div>
      <div>
        <div class="font-bold pl-[10px] mt-[5px]">注意</div>
        <div class="text-xs text-[#595850] pl-[22px] h-[22px] leading-[22px]">
          1.文件格式为Excel文件
        </div>
        <div class="text-xs text-[#595850] pl-[22px] h-[22px] leading-[22px]">
          2.请下载Excel的模板文件，按模板格式填写导入内容，否则无法导入
        </div>
      </div>
    </div>
    <div class="flex justify-end mt-5">
      <el-button
        type="primary"
        class="mr-4"
        @click="save"
        :disabled="fileData.length === 0"
      >
        报价并导出excel</el-button
      >
      <el-button @click="emit('close')">取消</el-button>
    </div>
  </div>
</template>
<script setup>
import { defineProps, defineEmits } from "vue";
import { ElMessage } from "element-plus";
import Exrel from "@/plugins/download";
import formModel from "@/store/modules/formModel";
const action = ref(import.meta.env.VITE_APP_BASE_API + "/quote/importProductInfo");
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  prod: {
    type: Object,
    default: null,
  },
});
const emit = defineEmits(["close", "save"]);
const fileData = ref([]);
const fileList = ref([]);
const upload = ref(null);

const handleExceed = async (files) => {
  let arr = files[0].name.split(".");
  if (arr[arr.length - 1] != "xlsx") {
    ElMessage.error("请选择excel文件");
    return false;
  }
  fileList.value = files;

  upload.value.handleStart(files[0]);
  upload.value.submit();
};
const beforeUpload = (file) => {
  let arr = file.name.split(".");
  if (arr[arr.length - 1] != "xlsx") {
    ElMessage.error("请选择excel文件");
    return false;
  }
  fileList.value[0] = file;
};
const uploadfile = async (res) => {
  console.log(res);
  if (res.code === 200) {
    fileData.value = res.data;
    ElMessage.success("导入成功");
  } else {
    ElMessage.error(res.msg);
  }
};
const uploadError = () => {
  ElMessage.error("导入失败");
};
const save = async () => {
  formModel().loading = true;
  const body = {
    quoteInfoDTOList: fileData.value,
    product: {
      ...props.prod,
      split: true,
      cutSpace: "1.5",
      cutShortLayer: "15",
      cutLongLayer: "10",
    },
    userRole: null,
  };
  const res = await Exrel.name("quote/quoteProductDiff", body, props.prod.prod_name);
  fileList.value = [];
  fileData.value = [];
};
const downLoad = () => {
  var link = document.createElement("a");
  link.href = import.meta.env.VITE_APP_URL + "/permission-api/profile/excel/quote.xlsx";
  link.download = "报价模板.xlsx";
  link.click();
};
</script>

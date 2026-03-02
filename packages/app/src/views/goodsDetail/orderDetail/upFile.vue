<template>
  <qy-dialog
    :title="props.title"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="emit('close')"
    width="800px"
    align-center
    append-to-body
    v-loading="loading"
  >
    <div>
      <el-upload
        class="upload-demo"
        :action="uploadFileUrl"
        multiple
        :before-upload="handleBeforeUpload"
        name="multipartFiles"
        :on-success="addFile"
        :on-remove="removeFile"
        drag
        ref="upload"
        :file-list="fileList"
        :show-file-list="false"
      >
        <!-- 上传按钮 -->
        <div class="text-center select-none">
          <img src="@/assets/images/upload.png" class="w-[20px] h-[20px]" />
          <div class="text-[14px] h-[32px] flex items-center justify-center">
            上传印品文件
          </div>
          <div class="text-[#999] text-sm">
            <span>或将文件拖到此处可上传。</span>
            支持的文件类型.pdf
          </div>
        </div>
      </el-upload>
      <div class="flex items-center justify-between mt-2">
        <span class="text-xs">共成功上传{{ fileList.length }}个文件</span>
        <div class="flex flex-items-center">
          <el-button :disabled="fileList.length === 0" size="small" @click="clearFile">
            <span class="icon-[material-symbols--delete-outline]"></span
            ><span class=""> 一键删除所有文件 </span></el-button
          ><!---->
        </div>
      </div>
      <div class="mt-2">
        <div
          v-for="(item, index) in fileList"
          :key="index"
          class="flex items-center justify-between py-2 px-3 hover:bg-gray-100 rounded"
        >
          <div class="flex items-center">
            <el-icon class="mr-2"><Document /></el-icon>
            <span class="text-sm">{{ item.originalFilenames }}</span>
          </div>
          <el-button type="danger" link @click="removeFile(item)" class="!text-red-500">
            删除
          </el-button>
        </div>
      </div>
    </div>
  </qy-dialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog";
import { ref, reactive, defineProps, defineEmits } from "vue";
import { ElMessage, ElButton, ElLink } from "element-plus";
import AppAPI from "@/api/__generated__/App";
const uploadFileUrl = ref(import.meta.env.VITE_APP_BASE_API + "app/sellingWare/upload");
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: "修改文件",
  },
  data: {
    type: Object,
    default: null,
  },
});
const emit = defineEmits(["close", "save"]);
const fileList = ref([]);
const upload = ref();
const loading = ref(false);

const init = async () => {
  fileList.value = props.data.fileList;
  fileList.value.forEach((item) => {
    item.urls = item.url;
    item.originalFilenames = item.name;
  });
};
const addFile = (response) => {
  console.log(response);
  if (response.code == 200) {
    fileList.value.push(response);
    ElMessage.success("上传成功");
  } else {
    ElMessage.error(response.msg);
  }
};

const handleBeforeUpload = (file) => {
  const arr = ["pdf"];

  let fileIndex = fileList.value.findIndex((i) => i.originalFilenames === file.name);
  if (fileIndex !== -1) {
    ElMessage.error(
      `发现已存在文件【${file.name}】，请检查是否上传重复，如内容不重复可更改文件名称后继续上传`
    );
    return false;
  }
  const fileName = file.name.split(".");

  let arr2 = arr.filter((i) => i === fileName[fileName.length - 1]);
  console.log(arr2);
  if (arr2.length) {
    if (file.size > 104857600) {
      ElMessage.error(`上传的文件大小超出限制的文件大小，允许的文件最大大小是：100MB`);
      return false;
    } else {
      return true;
    }
  } else {
    ElMessage.error(`文件格式不正确, 请上传${arr.join("/")}格式文件 ! `);
    return false;
  }
};
const removeFile = (file) => {
  fileList.value = fileList.value.filter(
    (i) => i.originalFilenames !== file.originalFilenames
  );
};
const clearFile = () => {
  fileList.value = [];
};
const submit = async () => {
  const body = {
    wareId: props.data.wareId,
    orderNo: props.data.orderNo,
    fileUrls: fileList.value.map((i) => i.urls).join(","),
    fileNames: fileList.value.map((i) => i.originalFilenames).join(","),
  };
  const res = await AppAPI.updateFile(body);
  if (res.code === 200) {
    ElMessage.success(`修改文件成功`);
    emit("save");
  }
};
</script>
<style scoped lang="scss">
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
</style>

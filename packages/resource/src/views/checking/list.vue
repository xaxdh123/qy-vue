<template>
  <el-container class="">
    <el-main>
      <div v-compute class="flex items-center justify-between">
        <div class="text-3xl">时长统计</div>
      </div>
      <div class="flex">
        <el-form-item prop="answerFile">
          <el-upload
            class="w-full"
            :http-request="(opts) => uploadfile(opts)"
            :show-file-list="false"
          >
            <el-buttom type="primary" @click="url = '/attendance/export/total'"
              >点击上传</el-buttom
            >
          </el-upload>
        </el-form-item>
      </div>

      <div v-compute class="flex items-center justify-between">
        <div class="text-3xl">加班筛选</div>
      </div>
      <div class="flex">
        <el-form-item prop="answerFile">
          <el-upload
            class="w-full"
            :http-request="(opts) => uploadfile(opts)"
            :show-file-list="false"
          >
            <el-buttom type="primary" @click="url = '/attendance/export/overtime'"
              >点击上传</el-buttom
            >
          </el-upload>
        </el-form-item>
      </div>
      <div v-compute class="flex items-center justify-between">
        <div class="text-3xl">打卡记录</div>
      </div>
      <div class="flex">
        <el-form-item prop="answerFile">
          <el-upload
            class="w-full"
            :http-request="(opts) => uploadfile(opts)"
            :show-file-list="false"
          >
            <el-buttom type="primary" @click="url = '/attendance/export/simple'"
              >点击上传</el-buttom
            >
          </el-upload>
        </el-form-item>
      </div>
    </el-main>
    <shift
      v-if="dialogOpen"
      :open="dialogOpen"
      @close="dialogOpen = false"
      :data="tableData"
    />
  </el-container>
</template>

<script setup name="Address" lang="jsx">
import { KnowledgeAPI } from "@api/index";
import { ElMessage, ElMessageBox } from "element-plus";
import { provide } from "vue";
import { useCol, useHeight, useAfterSubmit } from "@qiyin/hooks";
import to from "await-to-js";
import { saveAs } from "file-saver";
import { service } from "@/api/__generated__/http-client";
import shift from "./shift.vue";
const uploadFileUrl = ref("attendance/export");
// 表格 prop
const dialogOpen = ref(false);
const tableData = ref();
const selection = ref([]);
// 获取工艺列表的参数
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  code: "",
  conditions: "",
  category: [],
  ask: "",
  type: "",
});

const router = useRouter();
const url = ref("");
async function uploadfile(opts) {
  const formData = new FormData();
  formData.append("file", opts.file);
  const [err, res] = await to(
    service.post(url.value, formData, { responseType: "blob" })
  );
  console.log(res);
  if (!err) {
    saveAs.saveAs(res, opts.file.name);
    ElMessage.success("上传成功");
  } else {
    ElMessage.error("上传失败" + err);
  }
}
async function uploadfile2(opts) {
  const formData = new FormData();
  formData.append("file", opts.file);
  const [err, res] = await to(
    service.post(url.value, formData, { responseType: "blob" })
  );
  if (!err) {
    // 将blob数据转换为JSON格式
    const text = await res.text();
    const jsonData = JSON.parse(text);

    ElMessage.success("上传成功");
    // 将解析后的JSON数据赋值给tableData
    console.log(jsonData, 666);
    tableData.value = jsonData.data;
    // dialogOpen.value = true;
  } else {
    ElMessage.error("上传失败" + err);
  }
}
</script>
<style scoped>
.table-controls .el-form-item {
  margin-right: 10px;
}

.tree-wrapper {
  margin-top: 12px;
  max-height: 570px;
  /* height: 70%; */
  overflow: auto;
}

.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
}

.table-op span {
  font-size: 12px;
  margin-right: 6px;
  cursor: pointer;
  user-select: none;
}

.table-op .primary {
  color: var(--el-color-primary);
}

.node-icon-wrapper > * {
  margin-left: 4px;
}

.node-icon-wrapper > *:hover {
  color: var(--el-color-primary);
}
</style>

<template>
  <el-container class="attribute-wrapper">
    <el-main>
      <div class="flex justify-between">
        <div class="flex">
          <div class="text-3xl">考勤记录</div>
          <div class="min-w-[300px] h-[60px] mx-8">
            <el-upload
              class="w-full"
              :http-request="(opts) => uploadfile2(opts)"
              drag
              :show-file-list="false"
            >
              <div
                v-if="!fileList"
                class="el-upload__text"
                @click="url = '/attendance/import'"
              >
                点击上传钉钉考勤文件
              </div>
              <div v-else class="text-xs">{{ fileList?.name }}</div>
            </el-upload>
          </div>
          <div class="min-w-[200px] h-[60px] mx-8">
            <el-upload
              class="w-full"
              :http-request="(opts) => uploadfile3(opts)"
              drag
              :show-file-list="false"
            >
              <div
                v-if="!fileList2"
                class="el-upload__text"
                @click="url = '/attendance/import/overtime'"
              >
                点击上传加班文件
              </div>
              <div v-else class="text-xs">{{ fileList2?.name }}</div>
            </el-upload>
          </div>
          <div>
            <el-button style="height: 38px" @click="getpolicyType"> 生成 </el-button>
          </div>
          <div class="text-red-500 text-xs flex ml-5 items-center h-[38px]">
            * 如有加班文件请先上传加班文件
          </div>
        </div>
        <div>
          <el-button style="height: 38px" @click="exportData"> 导出 </el-button>
        </div>
      </div>

      <wrapper>
        <el-table
          :data="paginatedData"
          border
          style="width: 100%"
          height="100%"
          row-key="item0"
          :row-style="{
            fontSize: '12px',
          }"
          :header-row-style="{
            fontSize: '12px',
          }"
          :cell-style="
            ({ row, column, rowIndex }) => {
              console.log(arrangeMap[rowIndex][column.property]?.ruleColor);
              if (arrangeMap[rowIndex][column.property]?.ruleColor) {
                return {
                  backgroundColor: arrangeMap[rowIndex][column.property]?.ruleColor,
                };
              }
              return {};
            }
          "
        >
          <el-table-column
            v-for="(item, index) in headList"
            :key="index"
            :label="item"
            :prop="'item' + index"
            :width="labelList.findIndex((i) => i == item) === -1 ? '' : '150px'"
          />
        </el-table>
      </wrapper>
      <pagination
        v-compute
        v-show="total > 0"
        v-model:page="currentPage"
        v-model:limit="pageSize"
        :total="total"
        @pagination="handleSizeChange"
      />
    </el-main>
  </el-container>
</template>

<script setup name="DataGenerate">
import { ElMessage, ElMessageBox } from "element-plus";
import { useRouter } from "vue-router";
import { provide } from "vue";
import { useHeight, useCol } from "@qiyin/hooks";
import { service } from "@/api/__generated__/http-client";
import AttendanceAPI from "@/api/__generated__/Attendance.ts";
import to from "await-to-js";
import download from "@/plugins/download";
const { wrapper, vCompute } = useHeight({
  defaultHeight: "200px",
});

const tableData = ref([]);
const labelList = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20",
  "21",
  "22",
  "23",
  "24",
  "25",
  "26",
  "27",
  "28",
  "29",
  "30",
  "31",
  "六",
  "日",
];
const fileData = ref();
const fileData2 = ref();
const loading = ref(false);
const router = useRouter();
const headList = ref([]);
const fileList = ref();
const fileList2 = ref();
const url = ref("");
const pageSize = ref(20);
const currentPage = ref(1);
const total = ref(0);
const arrangeMap = ref([]);
const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return tableData.value.slice(start, end);
});
async function getpolicyType() {
  if (!fileData.value) {
    ElMessage.error("请先上传文件");
    return;
  }
  tableData.value = JSON.parse(JSON.stringify(fileData.value.data));
  tableData.value.forEach((item) => {
    Object.keys(item).forEach((key) => {
      item[`item${key}`] = item[key];
      delete item[key];
    });
  });
  total.value = fileData.value.data.length;
  // 计算当前页数据

  let array = [];

  Object.keys(fileData.value.arrangeMap).forEach((item) => {
    array.push(fileData.value.arrangeMap[item]);
  });
  arrangeMap.value = array;
  arrangeMap.value.forEach((item) => {
    Object.keys(item).forEach((key) => {
      item[`item${key}`] = item[key];
      delete item[key];
    });
  });

  headList.value = fileData.value.columnHeadings;
}
const handleSizeChange = (val) => {
  console.log(val);
  // pageSize.value = val
  // currentPage.value = val
};
const handleCurrentChange = (val) => {
  currentPage.value = val;
};
async function uploadfile2(opts) {
  const formData = new FormData();
  formData.append("file", opts.file);
  formData.append("overtimeData", fileData2.value ? JSON.stringify(fileData2.value) : "");
  const [err, res] = await to(
    service.post("/attendance/import", formData, { responseType: "blob" })
  );
  if (!err) {
    // 将blob数据转换为JSON格式

    const text = await res.text();
    const jsonData = JSON.parse(text);
    headList.value = [];
    tableData.value = [];

    if (jsonData.code === 200) {
      ElMessage.success("上传成功");
      fileData.value = jsonData.data;

      fileList.value = opts.file;
    } else {
      ElMessage.error(jsonData.msg ? jsonData.msg : "上传失败");
    }
    // 将解析后的JSON数据赋值给tableData

    // dialogOpen.value = true;
  } else {
    ElMessage.error("上传失败" + err);
  }
}
async function uploadfile3(opts) {
  const formData = new FormData();
  formData.append("file", opts.file);

  const [err, res] = await to(
    service.post("/attendance/import/overtime", formData, {
      responseType: "blob",
    })
  );
  if (!err) {
    // 将blob数据转换为JSON格式
    const text = await res.text();
    const jsonData = JSON.parse(text);

    if (jsonData.code === 200) {
      ElMessage.success("上传成功");
      fileData2.value = jsonData.data;

      fileList2.value = opts.file;
    } else {
      ElMessage.error(jsonData.msg ? jsonData.msg : "上传失败");
    }

    // 将解析后的JSON数据赋值给tableData

    // dialogOpen.value = true;
  } else {
    ElMessage.error("上传失败" + err);
  }
}
const exportData = async () => {
  if (!fileList.value) {
    ElMessage.error("请先上传文件");
    return;
  }

  const data = JSON.parse(JSON.stringify(fileData.value));

  Object.keys(data.arrangeMap).forEach((item) => {
    Object.keys(data.arrangeMap[item]).forEach((item2) => {
      console.log(item[item2.replace("item", "")]);

      data.arrangeMap[item][item2.replace("item", "")] = data.arrangeMap[item][item2];
      if (item2.includes("item")) {
        delete data.arrangeMap[item][item2];
      }
    });
  });
  download.resource("/attendance/export", data, fileList.value.name);

  // const res = await AttendanceAPI.downLoadExcel(fileData.value)
  // download.saveAs(res, fileList.value.name)
  // saveAs.saveAs(res, fileList.value.name);
};
// getAttrValue()
</script>
<style scoped lang="scss">
:deep(.el-upload-dragger) {
  padding: 10px;
  border: 1px solid #dcdfe6;
}
:deep(.el-main) {
  padding: 0;
}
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
.node-icon-wrapper > * {
  margin-left: 4px;
}
.node-icon-wrapper > *:hover {
  color: var(--el-color-primary);
}
</style>
<style>
.attribute-wrapper .el-tree-node__label {
  width: 100%;
}
.attribute-wrapper .el-tree-node__content {
  margin-top: 4px;
}
</style>

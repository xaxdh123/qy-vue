<template>
  <el-container class="attribute-wrapper">
    <el-aside class="override-aside bg-white">
      <Category
        :get-api="courseAPI.getCategoryList"
        :create-api="courseAPI.saveCourseCategory"
        :delete-api="courseAPI.delCourseCategory"
        :update-api="courseAPI.upCourseCategory"
        :search-api="courseAPI.getCategoryList"
        code="courseCateCode"
        prefix="CC"
        @change="handleCategoryChange"
      />
    </el-aside>
    <el-main>
      <div>
        <div class="text-3xl">商学院课程</div>
      </div>
      <div class="table-controls mt-2">
        <el-form inline>
          <el-form-item>
            <el-input
              v-model="queryForm.conditions"
              clearable
              placeholder="请输入名称或编码"
              @keydown.enter.prevent="getpolicyType({ page: 1 })"
              @clear="getpolicyType({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-button @click="getpolicyType({ page: 1 })"> 查询 </el-button>
          </el-form-item>
          <el-form-item style="float: right">
            <el-button
              v-hasPermi="['recourse:course:openCourse']"
              type="primary"
              @click="
                () => {
                  router.push({ path: 'appendOpenCourse' });
                }
              "
            >
              培训开课
            </el-button>
            <el-button
              v-hasPermi="['recourse:course:append']"
              type="primary"
              @click="
                () => {
                  router.push({ path: 'appendCourse' });
                }
              "
            >
              新增
            </el-button>
            <el-button
              v-hasPermi="['recourse:course:delete']"
              style="margin-left: 8px"
              type="danger"
              :disabled="selection.length === 0"
              @click="deleteList"
            >
              批量删除
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <wrapper>
        <el-table
          ref="tableRef"
          v-loading="loading"
          :data="tableData"
          height="100%"
          row-key="strategyTypeCode"
          border
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <el-table-column type="selection" reserve-selection width="35" />
          <el-table-column
            prop="courseCode"
            align="center"
            label="编码"
            v-if="!phoneFlag"
            show-overflow-tooltip
            ><template #default="{ row }">
              <span
                class="text-blue-600 underline detail cursor-pointer"
                v-hasPermi="['recourse:course:detail']"
                @click="details(row)"
              >
                {{ row.courseCode }}
              </span></template
            ></el-table-column
          >
          <el-table-column
            prop="courseName"
            label="课程"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="remark"
            label="备注"
            show-overflow-tooltip
            align="center"
          />
          <cols />
        </el-table>
      </wrapper>
      <pagination
        v-compute
        v-show="total > 0"
        v-model:page="queryForm.page"
        v-model:limit="queryForm.pageSize"
        :total="total"
        @pagination="getpolicyType"
      />
    </el-main>
  </el-container>
</template>

<script setup name="CourseList">
import SchoolAPI from "@/api/__generated__/School.ts";
import courseAPI from "@/api/__generated__/Course.ts";
import { ElMessage, ElMessageBox } from "element-plus";
import Category from "@/components/Category";
import { useRouter } from "vue-router";
import { provide } from "vue";
import { useHeight, useCol } from "@qiyin/hooks";
const updateTabel = function (value) {
  queryForm.category = [];
  getpolicyType({ page: 1 });
};
const { wrapper, vCompute } = useHeight({
  defaultHeight: "260px",
});
provide("updateTabel", updateTabel);
const config = ref([]);
const tableData = ref([]);
const tableRef = ref(null);
const total = ref(0);
const loading = ref(false);
const dialogOpen = ref(false);

const editData = ref({});

const selection = ref([]);
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  conditions: "",
  code: "",
  category: [],
  type: "",
  required: "",
  isDel: true,
  userId: 0,
  startTime: "",
  endTime: "",
});

const router = useRouter();

function handleSelect(select) {
  selection.value = select;
}

function handleAppendCraft() {
  router.push({
    name: "AppendCraft",
    query: { craftCateCode: queryForm.category[0] },
  });
}

async function getpolicyType(pagination) {
  queryForm.page = pagination?.page || queryForm.page;
  const body = {
    ...queryForm,
  };
  const res = await SchoolAPI.getCoursePage(body);
  tableData.value = res.data.records;
  total.value = res.data.total;
  return res;
}

async function handleCategoryChange(node) {
  queryForm.category = node;
  loading.value = true;
  await getpolicyType();
  loading.value = false;
}

// async function getAttrValue() {
//   const { data: configRes } = await GlobalAPI.getConfig(1)
//   config.value = configRes
// }

async function deleteList() {
  ElMessageBox.confirm("确定批量删除选中的课程吗?", "批量删除", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    loading.value = true;
    const res = await SchoolAPI.delCourse(selection.value.map((i) => i.courseCode));
    ElMessage.success("批量删除成功");
    queryForm.page = 1;
    getpolicyType();
    tableRef.value.clearSelection();
    loading.value = false;
  });
}

function deleteCraftHandler({ courseCode }) {
  ElMessageBox({
    title: "删除课程",
    message: "确认要删除该课程吗？",
    type: "warning",
    showCancelButton: true,
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    beforeClose: async (action, instance, done) => {
      if (action === "confirm") {
        instance.confirmButtonLoading = true;
        instance.confirmButtonText = "删除中...";
        const res = await SchoolAPI.delCourse([courseCode]);
        instance.confirmButtonLoading = false;
        ElMessage.success("删除成功");
        getpolicyType();
        done();
      } else {
        done();
      }
    },
  });
}
const { cols } = useCol(
  [
    {
      label: "操作",
      type: "menu",
      menus: [
        {
          permission: ["recourse:course:edit"],
          label: "编辑",
          function({ row }) {
            edit(row);
          },
        },

        {
          type: "danger",
          permission: ["recourse:course:delete"],
          label: "删除",
          function({ row }) {
            deleteCraftHandler(row);
          },
        },
      ],
    },
  ],
  {
    showOverflowTooltip: true,
    id: "foundationMaterials",
  }
);
function edit(row) {
  router.push({ path: "editCourse", query: { code: row.courseCode } });
}
function details(row) {
  router.push({ path: "detailCourse", query: { code: row.courseCode } });
}
getpolicyType();
// getAttrValue()
</script>
<style scoped>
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

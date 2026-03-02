<template>
  <el-container class="attribute-wrapper">
    <el-main>
      <div>
        <div class="text-3xl">排班记录</div>
      </div>
      <div class="table-controls mt-2">
        <el-form inline>
          <el-form-item>
            <el-date-picker
              v-model="queryForm.arrangeMonth"
              type="month"
              placeholder="选择月份"
              value-format="YYYY-MM"
            />
          </el-form-item>

          <el-form-item>
            <el-input
              v-model="queryForm.conditions"
              clearable
              placeholder="请输入名称"
              @keydown.enter.prevent="getpolicyType({ page: 1 })"
              @clear="getpolicyType({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-select
              v-model="queryForm.deptId"
              placeholder="请输入部门"
              style="width: 240px"
              filterable
              clearable
              @change="getpolicyType({ page: 1 })"
            >
              <el-option
                v-for="item in deptList"
                :key="item.deptId"
                :label="item.deptName"
                :value="item.deptId"
              />
            </el-select>
            <!-- <SelectStaffByRole
              v-model="queryForm.userName"
              @done="getpolicyType({ page: 1 })"
            /> -->
          </el-form-item>

          <el-form-item>
            <el-button @click="getpolicyType({ page: 1 })"> 查询 </el-button>
          </el-form-item>
          <el-form-item style="float: right">
            <el-button
              v-hasPermi="['resource:shiftRecord:append']"
              type="primary"
              @click="
                () => {
                  dialogOpen2 = true;
                  editData = null;
                }
              "
            >
              新增
            </el-button>
            <el-button
              v-hasPermi="['resource:shiftRecord:delete']"
              type="danger"
              @click="deleteList"
              :disabled="selection.length === 0"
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
          @cell-dblclick="updateCell"
          :cell-style="
            ({ row, column }) => {
              return { backgroundColor: row.ruleColor };
            }
          "
        >
          <el-table-column type="selection" width="35" class-name="!bg-white" fixed />
          <el-table-column
            property="deptName"
            label="部门"
            show-overflow-tooltip
            align="center"
            fixed
          />
          <el-table-column
            label="记录名称"
            show-overflow-tooltip
            align="center"
            property="arrangeName"
          >
          </el-table-column>
          <el-table-column
            label="排班月份"
            show-overflow-tooltip
            align="center"
            property="arrangeMonth"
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
    <!-- <upRecord
      v-if="dialogOpen"
      :open="dialogOpen"
      @close="dialogOpen = false"
      @save="save"
    ></upRecord> -->
    <addrecord
      v-if="dialogOpen2"
      :open="dialogOpen2"
      :data="editData"
      @close="dialogOpen2 = false"
      @save="save2"
    ></addrecord>
  </el-container>
</template>

<script setup name="PolicyType">
import { ElMessage, ElMessageBox } from "element-plus";
import ArrangeAPI from "@/api/__generated__/Arrange.ts";
import { useRouter } from "vue-router";
import { provide } from "vue";
import { useHeight, useCol } from "@qiyin/hooks";
import { YYYYMMDD, YYYYMM, amountFormatter } from "@qiyin/utils";
import EnumAPI from "@/api/__generated__/Enum.ts";
import SelectStaffByRole from "@qiyin/components/SelectStaffByRole/index.vue";
import upRecord from "./upRecord.vue";
import addrecord from "./addrecord.vue";
import PermissionApi from "@qiyin/api/__generated__/PermissionApi.ts";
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
const typeList = ref([]);
const editData = ref();
const time = ref();
const selection = ref([]);
const userList = ref([]);
const dayList = ref([]);
const deptList = ref([]);
const dialogOpen2 = ref(false);
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  category: [],
  conditions: "",
  type: "",
  userName: "",
  arrangeMonth: "",
});
const week = ref({
  0: "星期日",
  1: "星期一",
  2: "星期二",
  3: "星期三",
  4: "星期四",
  5: "星期五",
  6: "星期六",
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
  loading.value = true;
  queryForm.page = pagination?.page || queryForm.page;
  const body = {
    ...queryForm,
  };

  const res = await ArrangeAPI.getArrangePage(body);
  tableData.value = res.data.records;
  total.value = res.data.total;

  loading.value = false;
  return res;
}

async function handleCategoryChange(node) {
  queryForm.category = node;
  loading.value = true;
  await getpolicyType();
  loading.value = false;
}
const { cols } = useCol(
  [
    {
      label: "操作",
      type: "menu",
      menus: [
        {
          permission: ["resource:shiftRecord:edit"],
          label: "编辑",
          function({ row }) {
            editData.value = row;
            dialogOpen2.value = true;
          },
        },
        // {
        //   permission: ["resource:openCourse:detail"],
        //   label: "详情",
        //   function({ row }) {
        //     router.push({
        //       name: "DetailOpenCourse",
        //       query: {
        //         code: row.lectureId,
        //       },
        //     });
        //   },
        // },
        {
          type: "danger",
          permission: ["resource:shiftRecord:delete"],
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
async function getAttrValue() {
  const { data: configRes } = await GlobalAPI.getConfig(1);
  config.value = configRes;
}

async function deleteList() {
  ElMessageBox.confirm("确定批量删除选中的记录吗?", "批量删除", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    loading.value = true;
    const res = await ArrangeAPI.deleteArrange(selection.value.map((i) => i.arrangeId));
    ElMessage.success("批量删除成功");
    queryForm.page = 1;
    getpolicyType();
    tableRef.value.clearSelection();
    loading.value = false;
  });
}

function deleteCraftHandler({ arrangeId }) {
  ElMessageBox({
    title: "删除记录",
    message: "确认要删除该记录吗？",
    type: "warning",
    showCancelButton: true,
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    beforeClose: async (action, instance, done) => {
      if (action === "confirm") {
        instance.confirmButtonLoading = true;
        instance.confirmButtonText = "删除中...";
        const res = await ArrangeAPI.deleteArrange([arrangeId]);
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
const save = () => {
  dialogOpen.value = false;
  getpolicyType();
};
const save2 = () => {
  dialogOpen2.value = false;
  getpolicyType();
};
function getMonthDays(time) {
  let arr = time.split("-");
  let year = arr[0];
  let month = arr[1];
  // 获取该月份的天数
  const days = new Date(year, month, 0).getDate();

  // 生成该月份每一天的日期和星期
  const result = [];
  for (let day = 1; day <= days; day++) {
    const date = new Date(year, month - 1, day);
    const weekDay = date.getDay(); // 0-6, 0表示周日
    result.push({
      date: `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      weekDay: weekDay,
    });
  }

  return result;
}
const updateCell = (row, column, cell, event) => {
  dialogOpen.value = true;
  console.log(column);
};
watch(
  () => queryForm.arrangeMonth,
  () => {
    getpolicyType({ page: 1 });
  }
);
const getDept = async () => {
  const res = await PermissionApi.listUsingGET();
  deptList.value = res.data;
};
getDept();
getpolicyType({ page: 1 });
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

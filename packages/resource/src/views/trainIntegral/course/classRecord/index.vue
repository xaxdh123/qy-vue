<template>
  <el-container class="attribute-wrapper">
    <el-main>
      <div>
        <div class="text-3xl">上课记录</div>
      </div>
      <div class="table-controls mt-2">
        <el-form inline>
          <el-form-item>
            <el-date-picker
              v-model="time"
              type="daterange"
              range-separator="到"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="YYYY-MM-DD"
              @change="getpolicyType({ page: 1 })"
              clearable
            />
          </el-form-item>
          <el-form-item>
            <el-select
              v-model="queryForm.type"
              placeholder="请选择类型"
              style="width: 100%"
              @change="getpolicyType({ page: 1 })"
              clearable
            >
              <el-option
                v-for="item in typeList"
                :key="item.code"
                :label="item.description"
                :value="item.code"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-input
              v-model="queryForm.conditions"
              clearable
              placeholder="请输入课程"
              @keydown.enter.prevent="getpolicyType({ page: 1 })"
              @clear="getpolicyType({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-select
              v-model="queryForm.userId"
              clearable
              placeholder="请输入用户名"
              filterable
              @change="getpolicyType({ page: 1 })"
              @clear="getpolicyType({ page: 1 })"
              v-if="!disabled"
            >
              <el-option
                v-for="item in userList"
                :key="item.userId"
                :label="item.userName"
                :value="item.userId"
            /></el-select>
          </el-form-item>
          <el-form-item>
            <el-button @click="getpolicyType({ page: 1 })"> 查询 </el-button>
          </el-form-item>
          <el-form-item style="float: right">
            <el-button
              v-hasPermi="['recourse:classRecord:append']"
              type="primary"
              @click="
                () => {
                  dialogOpen = true;
                }
              "
            >
              新增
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
            prop="lectureTime"
            label="时间"
            show-overflow-tooltip
            align="center"
            ><template #default="{ row }"
              ><div>{{ YYYYMMDD(row.lectureTime) }}</div></template
            ></el-table-column
          >
          <el-table-column
            prop="courseName"
            label="课程"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="userName"
            label="用户"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="lectureJoinTypeValue"
            label="类型"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="userPoint"
            label="考核分数"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="userIntegral"
            label="积分"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="userChangeContent"
            label="变动记录"
            show-overflow-tooltip
            align="center"
          />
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
    <addRecord
      v-if="dialogOpen"
      :open="dialogOpen"
      @close="dialogOpen = false"
      @save="save"
    ></addRecord>
  </el-container>
</template>

<script setup name="PolicyType">
import { ElMessage, ElMessageBox } from "element-plus";
import SchoolAPI from "@/api/__generated__/School.ts";
import { useRouter } from "vue-router";
import { provide } from "vue";
import { useHeight, useCol } from "@qiyin/hooks";
import { YYYYMMDD, YYYYMM, amountFormatter } from "@qiyin/utils";
import EnumAPI from "@/api/__generated__/Enum.ts";
import addRecord from "./components/addRecord.vue";
import User from "@/store/modules/user.js";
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
const editData = ref({});
const time = ref([]);
const selection = ref([]);
const userList = ref([]);
const disabled = ref(false);
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  category: [],
  conditions: "",
  type: "",
  userId: "",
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
  if (time.value && time.value.length) {
    body.startTime = time.value[0] + " 00:00:00";
    body.endTime = time.value[1] + " 23:59:59";
  }
  const res = await SchoolAPI.getLecturePage(body);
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

// async function deleteList() {
//   ElMessageBox.confirm("确定批量删除选中的用户吗?", "批量删除", {
//     confirmButtonText: "确认",
//     cancelButtonText: "取消",
//     type: "warning",
//   }).then(async () => {
//     loading.value = true;
//     const res = await RoleStrategyAPI.delStrategy(
//       selection.value.map((i) => i.strategyTypeCode)
//     );
//     ElMessage.success("批量删除成功");
//     queryForm.page = 1;
//     getpolicyType();
//     tableRef.value.clearSelection();
//     loading.value = false;
//   });
// }

// function deleteCraftHandler({ strategyTypeCode }) {
//   ElMessageBox({
//     title: "删除用户",
//     message: "确认要删除该用户吗？",
//     type: "warning",
//     showCancelButton: true,
//     confirmButtonText: "确认",
//     cancelButtonText: "取消",
//     beforeClose: async (action, instance, done) => {
//       if (action === "confirm") {
//         instance.confirmButtonLoading = true;
//         instance.confirmButtonText = "删除中...";
//         const res = await RoleStrategyAPI.delStrategy([strategyTypeCode]);
//         instance.confirmButtonLoading = false;
//         ElMessage.success("删除成功");
//         getpolicyType();
//         done();
//       } else {
//         done();
//       }
//     },
//   });
// }
const save = () => {
  dialogOpen.value = false;
  getpolicyType();
};

const getTypeList = async () => {
  const res = await EnumAPI.getEnumValues({ name: "LectureJoinTypeEnum" });
  typeList.value = res;
  typeList.value.unshift({ description: "全部", code: "" });
};
const getUserList = async () => {
  const res = await SchoolAPI.getManageList();
  userList.value = res.data;
};
const init = () => {
  const arr = User().roles.filter((i) => i === "book" || i === "admin");
  console.log(User().userId);
  if (arr.length) {
    disabled.value = false;
  } else {
    disabled.value = true;
    queryForm.userId = User().userId;
  }

  getUserList();
  getTypeList();
  getpolicyType();
};
init();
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

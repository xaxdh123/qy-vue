<template>
  <el-container class="attribute-wrapper">
    <el-main>
      <div>
        <div class="text-3xl">积分记录</div>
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
              v-hasPermi="['recourse:integralRecord:append']"
              type="primary"
              @click="
                () => {
                  editData = null;
                  dialogOpen = true;
                }
              "
            >
              新增
            </el-button>
            <el-button
              v-hasPermi="['recourse:integralRecord:delete']"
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
        >
          <el-table-column type="selection" reserve-selection width="35" />
          <el-table-column
            prop="createTime"
            label="时间"
            show-overflow-tooltip
            align="center"
            ><template #default="{ row }"
              ><div>{{ YYYYMMDD(row.createTime) }}</div></template
            ></el-table-column
          >
          <el-table-column
            prop="userName"
            label="用户"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="integralChangeTypeValue"
            label="类型"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="integralChange"
            label="积分(分)"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="currentIntegral"
            label="实时/积分(分)"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="changeContent"
            label="变动记录"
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
    <addIntegral
      v-if="dialogOpen"
      :open="dialogOpen"
      :data="editData"
      @close="dialogOpen = false"
      @save="save"
    ></addIntegral>
  </el-container>
</template>

<script setup name="PolicyType">
import { ElMessage, ElMessageBox } from "element-plus";
import SchoolAPI from "@/api/__generated__/School.ts";
import { useRouter } from "vue-router";
import { provide } from "vue";
import { useHeight, useCol } from "@qiyin/hooks";
import { YYYYMMDD, YYYYMM, amountFormatter } from "@qiyin/utils";
import addIntegral from "./components/addIntegral.vue";
import EnumAPI from "@/api/__generated__/Enum.ts";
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
  userId: "",
  type: "",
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
  const res = await SchoolAPI.getIntegralPage(body);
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
    const res = await SchoolAPI.delIntegral(selection.value.map((i) => i.id));
    ElMessage.success("批量删除成功");
    queryForm.page = 1;
    getpolicyType();
    tableRef.value.clearSelection();
    loading.value = false;
  });
}

function deleteCraftHandler({ id }) {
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
        const res = await SchoolAPI.delIntegral([id]);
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

function edit(row) {
  editData.value = row;
  dialogOpen.value = true;
}
const save = () => {
  dialogOpen.value = false;
  getpolicyType();
};
const getTypeList = async () => {
  const res = await EnumAPI.getEnumValues({ name: "IntegralChangeTypeEnum" });
  typeList.value = res;
};
const getUserList = async () => {
  const res = await SchoolAPI.getManageList();
  userList.value = res.data;
};
const init = () => {
  const arr = User().roles.filter((i) => i === "book" || i === "admin");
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
const { cols } = useCol(
  [
    {
      label: "操作",
      type: "menu",
      menus: [
        {
          permission: ["recourse:integralRecord:edit"],
          label: "编辑",
          function({ row }) {
            edit(row);
          },
        },
        {
          type: "danger",
          permission: ["recourse:integralRecord:delete"],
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
init();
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

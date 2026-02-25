<template>
  <el-container class="attribute-wrapper">
    <el-main>
      <div>
        <div class="text-3xl">成员列表</div>
      </div>
      <div class="table-controls mt-2">
        <el-form inline>
          <el-form-item>
            <el-select
              v-model="queryForm.deptId"
              placeholder="请选择部门"
              style="width: 240px"
              @change="getpolicyType({ page: 1 })"
              clearable
            >
              <el-option
                v-for="item in deptList"
                :key="item.id"
                :label="item.label"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-input
              v-model="queryForm.userName"
              clearable
              placeholder="请输入用户名"
              @keydown.enter.prevent="getpolicyType({ page: 1 })"
              @clear="getpolicyType({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-button @click="getpolicyType({ page: 1 })"> 查询 </el-button>
          </el-form-item>
          <el-form-item style="float: right">
            <el-button
              v-hasPermi="['recourse:integral:append']"
              type="primary"
              @click="
                () => {
                  dialogOpen2 = true;
                }
              "
            >
              新增
            </el-button>
            <el-button
              v-hasPermi="['recourse:integral:batchDelete']"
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
          row-key="userId"
          border
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <el-table-column type="selection" reserve-selection width="35" />
          <el-table-column
            prop="userId"
            label="编号"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="deptName"
            label="部门"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="userName"
            label="用户昵称"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="attendanceCount"
            label="听课次数"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="lectureCount"
            label="讲课次数"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="integral"
            label="积分"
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
    <editIntegral
      v-if="dialogOpen"
      :open="dialogOpen"
      :data="editData"
      @close="dialogOpen = false"
      @save="save"
      :title="title"
    ></editIntegral>
    <appendUser
      v-if="dialogOpen2"
      :open="dialogOpen2"
      @close="dialogOpen2 = false"
      @save="save2"
    ></appendUser>
  </el-container>
</template>

<script setup name="PolicyType">
import { ElMessage, ElMessageBox } from "element-plus";
import SchoolAPI from "@/api/__generated__/School.ts";
import RequestAPI from "@/api/__generated__/Request.ts";
import { useRouter } from "vue-router";
import { provide } from "vue";
import { useHeight, useCol } from "@qiyin/hooks";
import editIntegral from "./components/editIntegral.vue";
import appendUser from "./components/appendUser.vue";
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
const dialogOpen2 = ref(false);
const deptList = ref([]);
const editData = ref({});
const title = ref("");
const selection = ref([]);
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  category: [],
  userName: "",
  deptId: "",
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
  const res = await SchoolAPI.getManagePage(body);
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
  ElMessageBox.confirm("确定批量删除选中的用户吗?", "批量删除", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    loading.value = true;
    const res = await SchoolAPI.delManageUser(selection.value.map((i) => i.userId));
    ElMessage.success("批量删除成功");
    queryForm.page = 1;
    getpolicyType();
    tableRef.value.clearSelection();
    loading.value = false;
  });
}

function deleteCraftHandler({ userId }) {
  ElMessageBox({
    title: "删除用户",
    message: "确认要删除该用户吗？",
    type: "warning",
    showCancelButton: true,
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    beforeClose: async (action, instance, done) => {
      if (action === "confirm") {
        instance.confirmButtonLoading = true;
        instance.confirmButtonText = "删除中...";
        const res = await SchoolAPI.delManageUser([userId]);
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
  editData.value = JSON.parse(JSON.stringify(row));
  dialogOpen.value = true;
  title.value = "编辑人员";
}
const { cols } = useCol(
  [
    {
      label: "操作",
      type: "menu",
      menus: [
        {
          permission: ["recourse:integral:edit"],
          label: "编辑",
          function({ row }) {
            edit(row);
          },
        },

        {
          type: "danger",
          permission: ["recourse:integral:delete"],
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
const save = () => {
  dialogOpen.value = false;
  getpolicyType();
};
const save2 = () => {
  dialogOpen2.value = false;
  getpolicyType();
};
const changeArr = (arr1, arr) => {
  arr.map((item) => {
    arr1.push(item);
    if (item.children) {
      changeArr(item.children);
    }
  });
};
const getDeptList = async () => {
  const res = await RequestAPI.getDeptList();

  deptList.value = res.data;
  deptList.value.map((item) => {
    if (item.children) {
      changeArr(deptList.value, item.children);
    }
  });
};
const init = () => {
  const arr = User().roles.filter((i) => i === "book" || i === "admin");
  if (arr.length) {
  } else {
    queryForm.userId = User().userId;
  }

  getDeptList();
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

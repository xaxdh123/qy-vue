<template>
  <el-container class="">
    <el-aside class="override-aside">
      <Category
        :get-api="MachineAPI.getCategory"
        :delete-api="MachineAPI.deleteCategory"
        :create-api="MachineAPI.saveCategory"
        :update-api="MachineAPI.updateCategory"
        :search-api="MachineAPI.getChildCategory"
        code="cateMachineCode"
        name="cateName"
        :prefix="CODE_ENUM.MACHINE_CATE_CODE"
        @change="handleCategoryChange"
      />
    </el-aside>
    <el-main>
      <div v-compute class="flex items-center justify-between">
        <div class="text-3xl">机器列表</div>
        <div v-hasPermi="['product:machine:template']" class="text-primary">
          <!-- <router-link :to="{ name: 'AttributeTemplate' }">
            <span class="text-base">属性值模板管理</span>
            <el-icon size="12px">
              <ArrowRightBold />
            </el-icon>
          </router-link> -->
        </div>
      </div>
      <div v-compute class="table-controls mt-2">
        <el-form inline class="flex justify-between flex-wrap">
          <div>
            <el-form-item>
              <el-input
                v-model="queryForm.conditions"
                clearable
                placeholder="机器名称"
                @keydown.enter="getMachineList({ page: 1 })"
                @clear="getMachineList({ page: 1 })"
              />
            </el-form-item>
            <el-form-item>
              <el-select
                v-model="queryForm.type"
                clearable
                @change="getMachineList({ page: 1 })"
              >
                <el-option
                  v-for="item in configs"
                  :key="item.globalKey"
                  :label="item.globalValue"
                  :value="item.globalKey"
                />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button @click="getMachineList({ page: 1 })"> 查询 </el-button>
            </el-form-item>
            <el-form-item>
              <el-button @click="upCache" type="primary" v-loading="cacheLoading">
                更新缓存
              </el-button>
            </el-form-item>
          </div>
          <div class="flex flex-wrap">
            <el-button
              class="mb-2"
              v-hasPermi="['product:machine:move']"
              type="warning"
              @click="isMove = true"
              :disabled="selection.length === 0"
            >
              移动分组
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:machine:append']"
              type="primary"
              @click="handleAppendAttribute"
            >
              新增
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:machine:batchDelete']"
              style="margin-left: 8px"
              type="danger"
              :disabled="selection.length === 0"
              @click="deleteList"
            >
              批量删除
            </el-button>
          </div>
        </el-form>
      </div>
      <wrapper>
        <el-table
          ref="tableRef"
          v-compute.target
          v-loading="loading"
          height="100%"
          class="table"
          :data="tableData"
          row-key="workshopMachineNo"
          border
          :show-empty-pic="false"
          @selection-change="handleSelect"
        >
          <cols />
        </el-table>
      </wrapper>
      <div v-compute>
        <Pagination
          v-show="total > 0"
          v-model:page="queryForm.page"
          v-model:limit="queryForm.pageSize"
          :total="total"
          @pagination="getMachineList"
        />
      </div>
    </el-main>
    <moving-packet
      v-if="isMove"
      :open="isMove"
      :get-api="MachineAPI.getCategory"
      :save-api="MachineAPI.moveBatch"
      :default-code="selection.map((item) => item.workshopMachineId)"
      code="cateMachineCode"
      name="cateName"
      :prefix="CODE_ENUM.MACHINE_CATE_CODE"
      @close="isMove = false"
      @successfulMove="
        () => {
          handleCategoryChange();
          selection = [];
          tableRef.clearSelection();
        }
      "
    />
  </el-container>
</template>

<script setup name="Machine" lang="jsx">
import { MachineAPI } from "@api/index";
import { ElMessage, ElMessageBox } from "element-plus";
import Category from "@/components/Category";
import { provide } from "vue";
import { useConfig } from "@/hooks";
import Pagination from "@qiyin/components/Pagination";
import { useHeight, useCol, useAfterSubmit } from "@qiyin/hooks";
import { CODE_ENUM, ROUTE_NAME_ENUM } from "@/utils/enum";
import movingPacket from "@/components/movingPacket";

const updateTabel = function (value) {
  queryForm.category = [];
  getMachineList({ page: 1 });
};
provide("updateTabel", updateTabel);
useAfterSubmit(getMachineList);

const isMove = ref(false);
const tableData = ref([]);
const tableRef = ref(null);
const total = ref(0);
const loading = ref(true);
const cacheLoading = ref(false);
const { mapping, configs, getConfig } = useConfig(10);
// 表格 prop
const { cols } = useCol(
  [
    { type: "setup" },
    { type: "selection", align: "center", label: "选择", width: 35 },
    {
      prop: "workshopMachineNo",
      align: "left",
      label: "编码",
      render: (h, { row }) => {
        return (
          <a
            v-hasPermi={[["product:machine:detail"]]}
            onClick={() => {
              router.push({
                name: ROUTE_NAME_ENUM.MACHINE_DETAIL_ROUTE,
                query: { workshopMachineId: row.workshopMachineId },
              });
            }}
          >
            <span class="text-primary text-blue-600 underline">
              {row.workshopMachineNo}
            </span>
          </a>
        );
      },
    },
    { prop: "workshopMachineName", label: "名称" },
    { prop: "workshopMachineCateName", label: "分类名称", width: 160 },
    {
      prop: "workshopMachineType",
      label: "纸张类型",
      width: 100,
      render: (h, { row }) => <span>{mapping[row.workshopMachineType]}</span>,
    },
    {
      prop: "curStatus",
      label: "状态",
      render: (h, { row }) => <span> {row.curStatus === 0 ? "启用" : "禁用"}</span>,
      width: 70,
    },
    {
      label: "备注",
      prop: "remark",
    },
    {
      prop: "setting",
      label: "操作",
      type: "menu",
      menus: [
        {
          permission: ["product:machine:copy"],
          label: "复制",
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.MACHINE_APPEND_ROUTE,
              query: { workshopMachineId: row.workshopMachineId },
            });
          },
        },
        {
          permission: ["product:machine:edit"],
          label: "编辑",
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.MACHINE_EDIT_ROUTE,
              query: { workshopMachineId: row.workshopMachineId },
            });
          },
        },
        {
          type: "danger",
          permission: ["product:machine:delete"],
          label: "删除",
          function({ row }) {
            deleteAttribute(row);
          },
        },
      ],
    },
    // {
    //   prop: 'setting',
    //   label: '操作',
    //   render: (h, { row }) => {
    //     return (
    //       <div class="table-op space-x-2">
    //         <a
    //           v-hasPermi={[['product:machine:copy']]}
    //           onClick={() => {
    //             router.push({
    //               name: ROUTE_NAME_ENUM.MACHINE_APPEND_ROUTE,
    //               query: { workshopMachineId: row.workshopMachineId }
    //             })
    //           }}
    //         >
    //           <span class="text-primary">复制</span>
    //         </a>
    //         <a
    //           v-hasPermi={[['product:machine:edit']]}
    //           onClick={() => {
    //             router.push({
    //               name: ROUTE_NAME_ENUM.MACHINE_EDIT_ROUTE,
    //               query: { workshopMachineId: row.workshopMachineId }
    //             })
    //           }}
    //         >
    //           <span class="text-primary">编辑</span>
    //         </a>
    //         <span
    //           v-hasPermi={[['product:machine:delete']]}
    //           class="text-red-500"
    //           onClick={() => deleteAttribute(row)}
    //         >
    //           删除
    //         </span>
    //       </div>
    //     )
    //   }
    // }
  ],
  {
    showOverflowTooltip: true,
    id: "foundationMachine",
  }
);

const selection = ref([]);
// 获取工艺列表的参数
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  code: "",
  conditions: "",
  category: [],
  type: "",
});

const router = useRouter();
const { wrapper, vCompute } = useHeight({
  defaultHeight: "210px",
});
function handleAppendAttribute() {
  router.push({
    name: "MachineAppend",
    query: { attrCateCode: queryForm.category[0] },
  });
}
function handleSelect(select) {
  selection.value = select;
}

async function getMachineList(pagination) {
  queryForm.page = pagination?.page || queryForm.page;
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim(),
  };
  const res = await MachineAPI.getList(body);
  tableData.value = res.data.records;
  total.value = res.data.total;
  return res;
}

async function handleCategoryChange(node) {
  queryForm.category = node;
  loading.value = true;
  await getMachineList();
  loading.value = false;
}

async function deleteList() {
  ElMessageBox.confirm("确定批量删除选中的属性吗?", "批量删除", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    loading.value = true;
    const res = await MachineAPI.deleteMachine(
      selection.value.map((i) => i.workshopMachineId)
    );
    if (res.code === 200) {
      ElMessage.success("批量删除成功");
      queryForm.page = 1;
      getMachineList();
      tableRef.value.clearSelection();
    } else ElMessage.error(res.msg);
    loading.value = false;
  });
}

function deleteAttribute({ workshopMachineId }) {
  ElMessageBox({
    title: "删除属性",
    message: "确认要删除该属性吗？",
    type: "warning",
    showCancelButton: true,
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    beforeClose: async (action, instance, done) => {
      if (action === "confirm") {
        instance.confirmButtonLoading = true;
        instance.confirmButtonText = "删除中...";
        const res = await MachineAPI.deleteMachine([workshopMachineId]);
        if (res.code === 200) {
          instance.confirmButtonLoading = false;
          ElMessage.success("删除成功");
          getMachineList();
          done();
        } else {
          ElMessage.error(res.msg);
        }
      } else {
        done();
      }
    },
  });
}

async function init() {
  loading.value = true;
  await getConfig();
  await getMachineList();
  loading.value = false;
}
const upCache = async () => {
  cacheLoading.value = true;
  try {
    const res = await MachineAPI.updateRedisCache(
      selection.value.map((i) => i.workshopMachineId)
    );
    if (res.code == 200) {
      tableRef.value.clearSelection();
      ElMessage.success("更新缓存成功");
    }
    cacheLoading.value = false;
  } catch (e) {
    cacheLoading.value = false;
  }
};
init();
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

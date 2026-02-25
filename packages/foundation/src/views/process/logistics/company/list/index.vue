<template>
  <el-container class="attribute-wrapper">
    <el-aside class="override-aside">
      <Category
        :get-api="LogisticsAPI.getExpressCategory"
        :delete-api="LogisticsAPI.deleteExpressCategory"
        :create-api="LogisticsAPI.saveExpressCategory"
        :update-api="LogisticsAPI.updateExpressCategory"
        :search-api="LogisticsAPI.getExpressChildCategory"
        code="cateExpressCode"
        :prefix="CODE_ENUM.LOGISTICS_COMPANY_CATE_CODE"
        @change="handleCategoryChange"
      />
    </el-aside>
    <el-main>
      <div v-compute class="flex items-center justify-between">
        <div class="text-3xl">物流公司列表</div>
      </div>
      <div v-compute class="table-controls mt-2">
        <el-form inline class="flex justify-between flex-wrap">
          <div>
            <el-form-item>
              <el-input
                v-model="queryForm.conditions"
                clearable
                placeholder="物流公司名称/编码"
                @keydown.enter="getLogsticsCompany({ page: 1 })"
                @clear="getLogsticsCompany({ page: 1 })"
              />
            </el-form-item>
            <el-form-item>
              <el-button @click="getLogsticsCompany({ page: 1 })"> 查询 </el-button>
            </el-form-item>
          </div>
          <div class="flex flex-wrap">
            <el-button
              class="mb-2"
              v-hasPermi="['product:company:move']"
              type="warning"
              @click="isMove = true"
              :disabled="selection.length === 0"
            >
              移动分组
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:company:append']"
              type="primary"
              @click="handleAppendLogsticsCompany"
            >
              新增
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:company:batchDelete']"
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
          :data="tableData"
          height="100%"
          row-key="expressCode"
          border
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <!-- <el-table-column type="selection" reserve-selection width="35" />
          <el-table-column
            prop="expressCode"
            label="编码"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <router-link
                class="text-blue-600 underline"
                :to="getCodePath(row.expressCode, true)"
              >
                {{ row.expressCode }}
              </router-link>
            </template>
          </el-table-column>
          <el-table-column
            prop="expressName"
            label="名称"
            show-overflow-tooltip
          />
          <el-table-column
            prop="expressManager"
            label="负责人"
            show-overflow-tooltip
          />
          <el-table-column
            prop="expressPhone"
            label="联系方式"
            show-overflow-tooltip
          />
          <el-table-column prop="sortNo" label="排序" show-overflow-tooltip />
          <el-table-column prop="curStatus" label="状态" show-overflow-tooltip>
            <template #default="{ row }">
              <div :class="row.curStatus === 0 ? '' : 'text-red-500'">
                {{ row.curStatus === 0 ? '启用' : '禁用' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作" show-overflow-tooltip>
            <template #default="{ row }">
              <div class="table-op">
                <router-link
                  v-hasPermi="['product:company:edit']"
                  :to="{
                    name: ROUTE_NAME_ENUM.LOGISTICS_COMPANY_EDIT_ROUTE,
                    query: { expressCode: row.expressCode }
                  }"
                >
                  <span class="text-primary">编辑</span>
                </router-link>
                <span
                  v-hasPermi="['product:company:delete']"
                  class="text-red-500"
                  @click="deleteCompany(row)"
                  >删除</span
                >
              </div>
            </template>
          </el-table-column> -->
          <cols />
        </el-table>
      </wrapper>
      <div v-compute class="flex justify-end">
        <Pagination
          v-show="total > 0"
          v-model:page="queryForm.page"
          v-model:limit="queryForm.pageSize"
          :total="total"
          @pagination="getLogsticsCompany"
        />
      </div>
    </el-main>
    <moving-packet
      v-if="isMove"
      :open="isMove"
      :get-api="LogisticsAPI.getExpressCategory"
      :save-api="LogisticsAPI.moveExpressBatch"
      :default-code="selection.map((item) => item.expressCode)"
      code="cateExpressCode"
      name="cateName"
      :prefix="CODE_ENUM.LOGISTICS_COMPANY_CATE_CODE"
      @close="isMove = false"
      @successfulMove="
        () => {
          getLogsticsCompany();
          selection = [];
          tableRef.clearSelection();
        }
      "
    />
  </el-container>
</template>

<script setup lang="jsx" name="Attributes">
import { LogisticsAPI } from "@api/index";
import { ElMessage, ElMessageBox } from "element-plus";
import { CODE_ENUM, ROUTE_NAME_ENUM } from "@/utils/enum";
import Category from "@/components/Category";
import Pagination from "@qiyin/components/Pagination";
import { useHeight, useAfterSubmit, useCol } from "@qiyin/hooks";
import { provide } from "vue";
import { getCodePath } from "@/utils";
import { useConfig } from "@/hooks";
import movingPacket from "@/components/movingPacket";
import { RouterLink } from "vue-router";

useAfterSubmit(getLogsticsCompany);
const isMove = ref(false);
const tableData = ref([]);
const tableRef = ref(null);
const total = ref(0);
const loading = ref(false);

const selection = ref([]);
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  code: "",
  conditions: "",
  category: [],
  type: "",
});
const treeNode = ref(null);

const router = useRouter();
const { wrapper, vCompute } = useHeight({
  defaultHeight: "180px",
});
const updateTabel = function (value) {
  queryForm.category = [];
  getLogsticsCompany({ page: 1 });
};
provide("updateTabel", updateTabel);
const { cols } = useCol(
  [
    { type: "setup" },
    { type: "selection", align: "center", label: "选择", width: 35 },
    {
      prop: "expressCode",
      align: "left",
      label: "编码",
      render: (h, { row }) => {
        return (
          <RouterLink
            class="text-primary underline"
            to={getCodePath(row.expressCode, true)}
          >
            {row.expressCode}
          </RouterLink>
        );
      },
    },
    {
      prop: "expressName",
      label: "名称",
    },
    { prop: "expressManager", label: "负责人" },
    { prop: "expressPhone", label: "联系方式" },
    { prop: "sortNo", label: "排序" },
    {
      prop: "curStatus",
      label: "状态",
      render: (h, { row }) => <span> {row.curStatus === 0 ? "启用" : "禁用"}</span>,
    },
    {
      prop: "setting",
      label: "操作",
      type: "menu",
      menus: [
        {
          permission: ["product:company:edit"],
          label: "编辑",
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.LOGISTICS_COMPANY_EDIT_ROUTE,
              query: {
                expressCode: row.expressCode,
              },
            });
          },
        },
        {
          type: "danger",
          permission: ["product:company:delete"],
          label: "删除",
          function({ row }) {
            deleteCompany(row);
          },
        },
      ],
    },
    // {
    //   prop: 'setting',
    //   label: '操作',
    //   render: (h, { row }) => {
    //     return (
    //       <div class="table-op">
    //         <a
    //           v-hasPermi={[['product:specification:detail']]}
    //           onClick={() => {
    //             router.push({
    //               name: ROUTE_NAME_ENUM.SPECIFICATION_DETAIL_ROUTE,
    //               query: {
    //                 factorySpecificationCode: row.factorySpecificationCode
    //               }
    //             })
    //           }}
    //         >
    //           <span class="text-primary">详情</span>
    //         </a>
    //         <a
    //           v-hasPermi={[['product:specification:edit']]}
    //           onClick={() => {
    //             router.push({
    //               name: ROUTE_NAME_ENUM.SPECIFICATION_EDIT_ROUTE,
    //               query: {
    //                 factorySpecificationCode: row.factorySpecificationCode
    //               }
    //             })
    //           }}
    //         >
    //           <span class="text-primary">编辑</span>
    //         </a>
    //         <span
    //           v-hasPermi={[['product:specification:delete']]}
    //           class="text-red-500"
    //           onClick={() => deleteSpec(row)}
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
    id: "foundationLogisticCompany",
  }
);

function handleSelect(select) {
  selection.value = select;
}

function handleAppendLogsticsCompany() {
  router.push({
    name: ROUTE_NAME_ENUM.LOGISTICS_COMPANY_APPEND_ROUTE,
    query: { expressCateCode: queryForm.category[0], copy: false },
  });
}

async function getLogsticsCompany(pagination) {
  queryForm.page = pagination?.page || queryForm.page;
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim(),
  };
  const res = await LogisticsAPI.getExpressList(body);
  tableData.value = res.data.records;
  total.value = res.data.total;
  return res;
}

async function handleCategoryChange(node) {
  queryForm.category = node;
  loading.value = true;
  await getLogsticsCompany();
  loading.value = false;
}

async function deleteList() {
  ElMessageBox.confirm("确定批量删除选中的属性吗?", "批量删除", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    loading.value = true;
    const res = await LogisticsAPI.deleteExpress(
      selection.value.map((i) => i.expressCode)
    );
    if (res.code === 200) {
      ElMessage.success("批量删除成功");
      queryForm.page = 1;
      getLogsticsCompany();
      tableRef.value.clearSelection();
    } else ElMessage.error(res.msg);
    loading.value = false;
  });
}

function deleteCompany({ expressCode }) {
  ElMessageBox({
    title: "删除物流公司",
    message: "确认要删除该物流公司吗？",
    type: "warning",
    showCancelButton: true,
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    beforeClose: async (action, instance, done) => {
      if (action === "confirm") {
        instance.confirmButtonLoading = true;
        instance.confirmButtonText = "删除中...";
        const res = await LogisticsAPI.deleteExpress([expressCode]);
        if (res.code === 200) {
          instance.confirmButtonLoading = false;
          ElMessage.success("删除成功");
          getLogsticsCompany();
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

getLogsticsCompany();
// getAttrValue()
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
<style>
.attribute-wrapper .el-tree-node__label {
  width: 100%;
}

.attribute-wrapper .el-tree-node__content {
  margin-top: 4px;
}
</style>

<template>
  <el-container class="">
    <el-aside class="override-aside">
      <Category
        :get-api="RepositoryAPI.getCategory"
        :delete-api="RepositoryAPI.deleteCategory"
        :create-api="RepositoryAPI.saveCategory"
        :update-api="RepositoryAPI.updateCategory"
        :search-api="RepositoryAPI.getChildCategory"
        code="cateSpecificationCode"
        name="specificationCateName"
        :prefix="CODE_ENUM.SPEC_CATE_CODE"
        @change="handleCategoryChange"
      />
    </el-aside>
    <el-main>
      <div v-compute class="flex items-center justify-between">
        <div class="text-3xl">规格列表</div>
        <div v-hasPermi="['product:attribute:template']" class="text-primary">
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
                placeholder="规格名称"
                @keydown.enter.prevent="getSpecList({ page: 1 })"
                @clear="getSpecList({ page: 1 })"
              />
            </el-form-item>
            <el-form-item>
              <el-button @click="getSpecList({ page: 1 })"> 查询 </el-button>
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
              v-hasPermi="['product:specification:move']"
              type="warning"
              @click="isMove = true"
              :disabled="selection.length === 0"
            >
              移动分组
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:specification:append']"
              type="primary"
              @click="handleAppendAttribute"
            >
              新增
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:specification:batchDelete']"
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
          row-key="craftProcessCode"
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
          @pagination="getSpecList"
        />
      </div>
    </el-main>
    <moving-packet
      v-if="isMove"
      :open="isMove"
      :get-api="RepositoryAPI.getCategory"
      :save-api="RepositoryAPI.moveBatch"
      :default-code="selection.map((item) => item.factorySpecificationCode)"
      code="cateSpecificationCode"
      name="specificationCateName"
      :prefix="CODE_ENUM.SPEC_CATE_CODE"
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
  <Copy
    v-if="dialogFlag"
    :open="dialogFlag"
    @close="dialogFlag = false"
    @save="copySpecificationy"
  ></Copy>
</template>

<script setup name="Specification" lang="jsx">
import { RepositoryAPI, TemplateAPI } from "@api/index";
import { ElMessage, ElMessageBox } from "element-plus";
import Category from "@/components/Category";
import { provide } from "vue";
import { ROUTE_NAME_ENUM, CODE_ENUM } from "@/utils/enum";
import Pagination from "@qiyin/components/Pagination";
import { useHeight, useCol, useAfterSubmit } from "@qiyin/hooks";
import to from "await-to-js";
import movingPacket from "@/components/movingPacket";
import Copy from "../component/copy.vue";
const config = ref([]);
const maaping = ref([]);
const tableData = ref([]);
const tableRef = ref(null);
const total = ref(0);
const loading = ref(false);
const tableItemSelectionRef = ref(null);
const dialogFlag = ref(false);
const editData = ref();
const cacheLoading = ref(false);
const updateTabel = function (value) {
  queryForm.category = [];
  getSpecList({ page: 1 });
};

const isMove = ref(false);

provide("updateTabel", updateTabel);

useAfterSubmit(getSpecList);
// 表格 prop
const { cols } = useCol(
  [
    { type: "setup" },
    { type: "selection", align: "center", label: "选择", width: 35 },
    {
      prop: "factorySpecificationCode",
      align: "left",
      label: "编码",
      render: (h, { row }) => {
        return (
          <a
            v-hasPermi={[["product:attribute:detail"]]}
            class="text-blue-600 underline"
            onClick={() => {
              router.push({
                name: ROUTE_NAME_ENUM.SPECIFICATION_DETAIL_ROUTE,
                query: {
                  factorySpecificationCode: row.factorySpecificationCode,
                },
              });
            }}
          >
            <span class="text-primary">{row.factorySpecificationCode}</span>
          </a>
        );
      },
    },
    {
      prop: "factorySpecificationName",
      label: "名称",
      spanMethod: { rowspan: 3, colspan: 4 },
    },
    { prop: "specLength", label: "长度(mm)" },
    { prop: "specWidth", label: "宽度(mm)" },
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
          permission: ["product:specification:detail"],
          label: "详情",
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.SPECIFICATION_DETAIL_ROUTE,
              query: {
                factorySpecificationCode: row.factorySpecificationCode,
              },
            });
          },
        },
        {
          permission: ["product:specification:edit"],
          label: "编辑",
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.SPECIFICATION_EDIT_ROUTE,
              query: {
                factorySpecificationCode: row.factorySpecificationCode,
              },
            });
          },
        },
        {
          permission: ["product:specification:append"],
          label: "复制",
          async function({ row }) {
            dialogFlag.value = true;
            editData.value = row;
            // const [err, res] = await to(
            //   RepositoryAPI.getRepositoryDetails({
            //     factorySpecificationCode: row.factorySpecificationCode
            //   })
            // )
            // if (!err) {
            //   editData.value = res.data
            // }
          },
        },
        {
          type: "danger",
          permission: ["product:specification:delete"],
          label: "删除",
          function({ row }) {
            deleteSpec(row);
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
    id: "foundationSpecification",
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
    name: ROUTE_NAME_ENUM.SPECIFICATION_APPEND_ROUTE,
    query: { cateCode: queryForm.category[0] },
  });
}

function handleSelect(select) {
  selection.value = select;
  console.log(selection.value);
}

async function getSpecList(pagination) {
  queryForm.page = pagination?.page || queryForm.page;
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim(),
  };
  const res = await RepositoryAPI.getRepositoryList(body);
  tableData.value = res.data.records;
  total.value = res.data.total;
  return res;
}

async function handleCategoryChange(node) {
  queryForm.category = node;
  loading.value = true;
  await getSpecList();
  loading.value = false;
}

async function deleteList() {
  ElMessageBox.confirm("确定批量删除选中的规格吗?", "批量删除", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    const [err, res] = await to(
      RepositoryAPI.deleteRepository(
        selection.value.map((i) => i.factorySpecificationCode)
      )
    );
    if (!err) {
      ElMessage.success("批量删除成功");
      queryForm.page = 1;
      getSpecList();
      tableRef.value.clearSelection();
    } else ElMessage.error(res.msg);
  });
}

function deleteSpec({ factorySpecificationCode }) {
  ElMessageBox({
    title: "删除规格",
    message: "确认要删除该规格吗？",
    type: "warning",
    showCancelButton: true,
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    beforeClose: async (action, instance, done) => {
      if (action === "confirm") {
        instance.confirmButtonLoading = true;
        instance.confirmButtonText = "删除中...";
        const [err, res] = await to(
          RepositoryAPI.deleteRepository([factorySpecificationCode])
        );
        if (!err) {
          instance.confirmButtonLoading = false;
          ElMessage.success("删除成功");
          getSpecList();
        } else {
          ElMessage.error(res.msg);
        }
      }
      done();
    },
  });
}

async function getType() {
  const res = await TemplateAPI.getAllTypeList();
  config.value = res.data;
  for (const item of config.value) {
    maaping[item.arrangeTypeCode] = item.arrangeTypeName;
  }
}

async function init() {
  loading.value = true;
  await getType();
  await getSpecList();
  loading.value = false;
}
const copySpecificationy = async (val) => {
  const body = {
    ...val,
    factorySpecificationCode: "SP-" + val.factorySpecificationCode,
    copyTargetCode: editData.value.factorySpecificationCode,
  };
  const [err, res] = await to(RepositoryAPI.copyRepository(body));
  if (!err) {
    ElMessage.success("复制成功");
    queryForm.page = 1;
    getSpecList();
    tableRef.value.clearSelection();
    dialogFlag.value = false;
  }
};
const upCache = async () => {
  cacheLoading.value = true;
  try {
    const res = await RepositoryAPI.updateRedisCache(
      selection.value.map((i) => i.factorySpecificationCode)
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

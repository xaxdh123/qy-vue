<template>
  <div class="app-container home p-0 typeset-dashboard">
    <div>
      <div class="mb-4">
        <div v-compute>
          <div v-compute class="flex justify-between">
            <el-form size="small" class="flex">
              <el-form-item label="策略名称">
                <el-input
                  v-model="query.conditions"
                  clearable
                  class="mr-1.5"
                  placeholder="请输入编码/名称"
                  @keydown.enter.prevent="search"
                ></el-input>
              </el-form-item>

              <!-- <form-items class="mr-2" @keydown.enter="handleQuery()" /> -->

              <el-form-item>
                <el-button
                  type="primary"
                  class="w-15 ml-4"
                  :loading="isLoading"
                  @click="search"
                >
                  查询
                </el-button></el-form-item
              >
            </el-form>
            <div>
              <el-button
                type="primary"
                @click="
                  () => {
                    router.push({ name: 'AppendRoyaltyStrategy' });
                  }
                "
                v-hasPermi="['erp:royaltyStrategy:append']"
                :loading="syncLoading"
                class=""
                >新增</el-button
              >
              <el-button
                type="danger"
                @click="deleteList"
                :loading="syncLoading"
                :disabled="selection.length === 0"
                v-hasPermi="['erp:royaltyStrategy:delete']"
                class=""
                >批量删除</el-button
              >
            </div>
          </div>
        </div>
        <wrapper>
          <qy-table
            ref="tableRef"
            v-compute.target
            v-loading="isLoading"
            :data="list"
            border
            height="100%"
            tooltip-effect="dark"
            row-key="produceFlowId"
            @selection-change="selectionChange"
            :span-method="
              (row) => {
                return spanMethod(row, ['thirdOrderNo'], list);
              }
            "
          >
            <cols />
          </qy-table>
        </wrapper>
        <Pagination
          v-show="total > 0"
          v-model:page="query.page"
          v-model:limit="query.pageSize"
          v-compute
          :total="total"
          @pagination="getList"
        />
      </div>
    </div>
  </div>
</template>

<script setup name="RoyaltyStrategyList" lang="jsx">
import { useRouter } from "vue-router";
import { CommissionAPI } from "@api/index";
import to from "await-to-js";
import { dayjs, ElMessage, ElMessageBox, ElDialog, ElButton } from "element-plus";
import {
  useCol,
  useFormItem,
  useHeight,
  useAfterSubmit,
  useCreateInstance,
} from "@qiyin/hooks";
import downloadPlugin from "@/plugins/download";
// import Deal from './component/addDeal.vue'

import { spanMethod } from "@qiyin/utils";
useAfterSubmit(getList);
const isLoading = ref(false);
const total = ref(0);
const list = ref([]);
const router = useRouter();
const syncLoading = ref(false);
const tableRef = ref(null);
const { wrapper, vCompute } = useHeight({
  defaultHeight: "170px",
});
const lists = ref([
  { label: "已完成", value: 1 },
  {
    label: "未完成",
    value: 0,
  },
]);
const option = ref([
  { label: "未完成", value: 0 },
  {
    label: "已提交",
    value: 1,
  },
  {
    label: "生产退回",
    value: 2,
  },
  {
    label: "冻结",
    value: 3,
  },
  {
    label: "排单完成",
    value: 4,
  },
  {
    label: "生产中",
    value: 5,
  },
  {
    label: "生产完成",
    value: 6,
  },
]);
const selection = ref([]);
const dialogOpen = ref(false);
const dialogOpen2 = ref(false);
const radio = ref("AI");
const type = ref();
const orderDetail = ref();
const checkedList = ref([]);
const shopList = ref([]);
const createInstance = useCreateInstance();
// const { modelForm, formItems, formItem, reset } = useFormItem(
//   [

//     // {
//     //   type: "select",
//     //   key: "submitStatus",
//     //   label: "提交状态",
//     //   value: "未提交",
//     //   options: option.value,
//     //   props: {
//     //     clearable: true,
//     //   },
//     // },
//   ],
//   { syncQuery: true, compact: true }
// );

const query = reactive({
  page: 1,
  pageSize: 20,
  code: "",
  conditions: "",
  category: [],
  type: "",
  required: "",
  productCodes: [],
  createStartTime: "",
  createEndTime: "",
});

const { cols } = useCol(
  [
    {
      type: "setup",
    },
    {
      type: "selection",
    },
    {
      label: "编码",
      prop: "designCommissionCode",
      render(h, { row }) {
        return (
          <div>
            <span
              plain
              type="primary"
              onClick={() => {
                router.push({
                  name: "DetailRoyaltyStrategy",
                  query: { code: row.designCommissionId },
                });
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.designCommissionCode}
            </span>
          </div>
        );
      },
    },
    {
      label: "名称",
      prop: "designCommissionName",
    },
    {
      label: "排序",

      prop: "sortNo",
      width: 160,
    },
    {
      label: "状态",

      prop: "curStatus",
      width: 160,
      render(h, { row }) {
        return <div>{row.curStatus == 0 ? "启用" : "禁用"}</div>;
      },
    },
    {
      label: "操作",
      type: "menu",
      menus: [
        {
          permission: ["erp:royaltyStrategy:edit"],
          label: "编辑",
          function({ row }) {
            router.push({
              name: "EditRoyaltyStrategy",
              query: { code: row.designCommissionId },
            });
          },
        },
        {
          type: "danger",
          permission: ["erp:royaltyStrategy:delete"],
          label: "删除",
          function({ row }) {
            deleteCraftHandler(row);
          },
        },
      ],
    },
  ],
  {
    formatter(row, col, value) {
      return value === "null" ? "" : value;
    },
    showOverflowTooltip: true,
    id: "royaltyStrategyList",
  }
);
function deleteCraftHandler(row) {
  ElMessageBox({
    title: "删除提成策略",
    message: "确认要删除该提成策略吗？",
    type: "warning",
    showCancelButton: true,
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    beforeClose: async (action, instance, done) => {
      if (action === "confirm") {
        instance.confirmButtonLoading = true;
        instance.confirmButtonText = "删除中...";

        const res = await CommissionAPI.deleteDesignPlan([row.designCommissionId]);
        instance.confirmButtonLoading = false;
        ElMessage.success("删除成功");
        getList();
        done();
      } else {
        done();
      }
    },
  });
}
function deleteList() {
  ElMessageBox({
    title: "删除提成策略",
    message: "确认要删除这些提成策略吗？",
    type: "warning",
    showCancelButton: true,
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    beforeClose: async (action, instance, done) => {
      if (action === "confirm") {
        instance.confirmButtonLoading = true;
        instance.confirmButtonText = "删除中...";

        const res = await CommissionAPI.deleteDesignPlan(
          selection.value.map((i) => i.designCommissionId)
        );
        instance.confirmButtonLoading = false;
        ElMessage.success("删除成功");
        getList();
        done();
      } else {
        done();
      }
    },
  });
}
function getText(row) {
  if (!row) return ElMessage.error("无工单文件数据");
  const { destroy } = createInstance(
    <showText
      open
      title="工单文件详情"
      data={row}
      onClose={() => destroy()}
      onAdd={() => {
        destroy();
      }}
    />
  );
}

function selectionChange(val) {
  selection.value = val;
}
const search = () => {
  query.page = 1;
  getList();
};
async function getList() {
  isLoading.value = true;
  const [err, res] = await to(
    CommissionAPI.getPlanPage({
      ...query,
    })
  );
  if (!err) {
    list.value = res.data.records;
    total.value = res.data.total;
    isLoading.value = false;
  }
}

function handleCheck(value, row) {
  const order = list.value.filter((i) => i.thirdOrderNo === row.thirdOrderNo);
  for (const o of order) {
    tableRef.value.toggleRowSelection(o, value);
  }
  row.__checked = !row.__checked;
  if (row.__checked) {
    checkedList.value.push(row);
  } else {
    checkedList.value.filter((i) => i.thirdOrderNo !== row.thirdOrderNo);
  }
}

const exportFile = async () => {
  syncLoading.value = true;
  await downloadPlugin.nameSave(
    "/design/commissionExport",
    {
      data: {
        ...query,
      },
    },
    `设计提成列表.xlsx`,
    "POST",
    () => {
      loading.value = false;
    },
    () => {
      loading.value = false;
    }
  );
  syncLoading.value = false;
};

getList();
</script>

<style scoped lang="scss">
.home {
  .col-item {
    margin-bottom: 20px;
  }

  .text-big {
    font-family: Avenir, Helvetica Neue, Arial, Helvetica, sans-serif;
    font-size: 24px;
    font-weight: 900;
  }

  ul {
    padding: 0;
    margin: 0;
  }

  font-family: "open sans", "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 13px;
  color: #676a6c;
  overflow-x: hidden;

  ul {
    list-style-type: none;
  }

  h3 {
    font-size: 22px;
    color: #2c73eb;
  }

  p {
    margin-top: 10px;
  }
}
</style>

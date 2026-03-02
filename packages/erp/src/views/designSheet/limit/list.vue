<template>
  <div class="app-container home p-0 typeset-dashboard">
    <div>
      <div class="mb-4">
        <div
          class="flex items-center justify-between space-x-1 text-2xl font-bold mb-2 text-black"
        >
          <span> {{ route.meta.title }} </span>
        </div>
        <div v-compute>
          <div v-compute class="flex justify-between">
            <el-form size="small" class="flex">
              <el-form-item label="名称">
                <el-input
                  v-model="query.conditions"
                  class="mr-1.5"
                  placeholder="请输入名称"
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
                    router.push({ name: 'AppendLimit' });
                  }
                "
                :loading="loading"
                class=""
                v-hasPermi="['erp:strategyLimit:append']"
                >新增</el-button
              >
              <el-button
                type="danger"
                @click="deleteList"
                :loading="loading"
                class=""
                :disabled="selection.length === 0"
                v-hasPermi="['erp:strategyLimit:delete']"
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

<script setup name="LimitList" lang="jsx">
import { useRouter, useRoute } from "vue-router";
import { StrategyAPI } from "@api/index";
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
import SelectStaffByRole from "@qiyin/components/SelectStaffByRole/index.vue";
import { spanMethod } from "@qiyin/utils";

const isLoading = ref(false);
const total = ref(0);
const list = ref([]);
const router = useRouter();
const route = useRoute();
const syncLoading = ref(false);
const tableRef = ref(null);
const loading = ref(false);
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
  systemOrderNo: "",
  posName: "",
  auditOpName: "",
  opThirdNick: "",
  code: "",
  flag: "",
  picUrl: "",
  manuscriptType: "",
  sputitles: "",
  orderCode: "",
  filepath: "",
  title: "",
  buyerNick: "",
  supplierName: "",
  status: "",
  workerName: "",
  workerThirdNick: "",
  createTime: "",
  lockReasonName: "",
  remark: "",
  orderRemark: "",
  fileData: "",
  updateTime: "",
  page: 1,
  pageSize: 20,
  createStartTime: "",
  createEndTime: "",
  productCodes: [],
  flowProduceNo: "",
  designerDeptName: "",
  designStatus: "",
  userIdList: [],
  designFileType: "",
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
      label: "Id",
      prop: "strategyLimitId",
      render(h, { row }) {
        return (
          <div>
            <span
              plain
              type="primary"
              onClick={() => {
                router.push({
                  name: "LimitDetail",
                  query: { code: row.strategyLimitId },
                });
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.strategyLimitId}
            </span>
          </div>
        );
      },
    },
    {
      label: "名称",
      prop: "strategyLimitName",
    },

    {
      label: "限制类型",

      prop: "strategyLimitTypeValue",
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
          permission: ["erp:strategyLimit:edit"],
          label: "编辑",
          function({ row }) {
            router.push({
              name: "EditLimit",
              query: {
                code: row.strategyLimitId,
              },
            });
          },
        },

        {
          type: "danger",
          permission: ["erp:strategyLimit:delete"],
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
    id: "StrategyLimitId",
  }
);

function selectionChange(val) {
  selection.value = val;
}
const search = () => {
  query.page = 1;
  getList();
};

async function getList() {
  isLoading.value = true;

  const body = {
    ...query,

    designerDeptName: query.designerDeptName.trim(),
    systemOrderNo: query.systemOrderNo.trim(),
    code: query.code.trim(),
  };

  const [err, res] = await to(StrategyAPI.getErpDesignStrategyLimitList(body));
  if (!err) {
    list.value = res.data.records;
    total.value = res.data.total;
    isLoading.value = false;
  }
}
function deleteCraftHandler(row) {
  ElMessageBox({
    title: "删除策略限制条件",
    message: "确认要删除该策略限制条件吗？",
    type: "warning",
    showCancelButton: true,
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    beforeClose: async (action, instance, done) => {
      if (action === "confirm") {
        instance.confirmButtonLoading = true;
        instance.confirmButtonText = "删除中...";

        const res = await StrategyAPI.delErpDesignStrategyLimit([row.strategyLimitId]);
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
    title: "删除策略限制条件",
    message: "确认要删除这些策略限制条件吗？",
    type: "warning",
    showCancelButton: true,
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    beforeClose: async (action, instance, done) => {
      if (action === "confirm") {
        instance.confirmButtonLoading = true;
        instance.confirmButtonText = "删除中...";

        const res = await StrategyAPI.delErpDesignStrategyLimit(
          selection.value.map((i) => i.strategyLimitId)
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

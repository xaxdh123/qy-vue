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
                @click="dialogOpen = true"
                :loading="loading"
            
                class=""
                v-hasPermi="['erp:strategy:edit']"
                >批量新增设计师</el-button
              >
              <el-button
                type="primary"
                @click="
                  () => {
                    router.push({ name: 'AppendStrategy' });
                  }
                "
                :loading="loading"
                class=""
                v-hasPermi="['erp:strategy:append']"
                >新增</el-button
              >
            
              <el-button
                type="danger"
                @click="deleteList"
                :loading="loading"
                :disabled="selection.length === 0"
                class=""
                v-hasPermi="['erp:strategy:delete']"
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
            row-key="strategyLimitId"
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
    <UpdateList
    v-if="dialogOpen"
    :open="dialogOpen"
    :data="selection"
    @close="dialogOpen = false"
    @save="saveUser"
    ></UpdateList>
  </div>
</template>

<script setup name="StrategyList" lang="jsx">
import { useRouter, useRoute } from "vue-router";
import { DesignAPI } from "@api/index";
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
import UpdateList from "./components/updateList.vue";
const isLoading = ref(false);
const total = ref(0);
const list = ref([]);
const router = useRouter();
const route = useRoute();
const syncLoading = ref(false);
const tableRef = ref(null);
const loading = ref(false);
const dialogOpen=ref(false)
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
      label: "策略Id",
      prop: "strategyLimitId",
      render(h, { row }) {
        return (
          <div>
            <span
              plain
              type="primary"
              onClick={() => {
                router.push({
                  name: "DetailStrategy",
                  query: { code: row.designStrategyId },
                });
              }}
              class="text-blue-600 underline cursor-pointer"
            >
              {row.designStrategyId}
            </span>
          </div>
        );
      },
    },
    {
      label: "策略名称",
      prop: "designStrategyName",
    },

    {
      label: "最多可设计单数",

      prop: "maxDesignNumScore",
      width: 160,
    },
    {
      label: "最大待设计单数",

      prop: "maxWaitNumScore",
      width: 160,
    },
    {
      label: "业务能力",

      prop: "abilityScore",
      width: 160,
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
          permission: ["erp:strategy:edit"],
          label: "编辑",
          function({ row }) {
            router.push({
              name: "EditStrategy",
              query: {
                code: row.designStrategyId,
              },
            });
          },
        },

        {
          type: "danger",
          permission: ["erp:strategy:delete"],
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
    id: "strategyList",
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
    code: query.code.trim(),
  };

  const [err, res] = await to(DesignAPI.getErpDesignStrategyList(body));
  if (!err) {
    list.value = res.data.records;
    total.value = res.data.total;
    isLoading.value = false;
  }
}
function deleteCraftHandler(row) {
  ElMessageBox({
    title: "删除策略",
    message: "确认要删除该策略吗？",
    type: "warning",
    showCancelButton: true,
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    beforeClose: async (action, instance, done) => {
      if (action === "confirm") {
        instance.confirmButtonLoading = true;
        instance.confirmButtonText = "删除中...";

        const res = await DesignAPI.delErpDesignStrategy([row.designStrategyId]);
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
    title: "删除策略",
    message: "确认要删除这些策略吗？",
    type: "warning",
    showCancelButton: true,
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    beforeClose: async (action, instance, done) => {
      if (action === "confirm") {
        instance.confirmButtonLoading = true;
        instance.confirmButtonText = "删除中...";

        const res = await DesignAPI.delErpDesignStrategy(
          selection.value.map((i) => i.designStrategyId)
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

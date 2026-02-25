<template>
  <el-container class="attribute-wrapper">
    <el-main>
      <div>
        <div class="text-3xl">{{ route.meta.title }}</div>
      </div>
      <div class="table-controls mt-2">
        <el-form inline>
          <!-- <el-form-item>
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
          </el-form-item> -->

          <el-form-item>
            <el-input
              v-model="queryForm.conditions"
              clearable
              placeholder="请输入名称"
              @keydown.enter.prevent="getpolicyType({ page: 1 })"
              @clear="getpolicyType({ page: 1 })"
            />
          </el-form-item>
          <!-- <el-form-item> -->
          <!-- <el-select
              v-model="queryForm.userName"
              placeholder="请输入用户名称"
              style="width: 160px"
              filterable
            >
              <el-option
                v-for="item in options"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select> -->
          <!-- <SelectStaffByRole
              v-model="queryForm.userName"
              @done="getpolicyType({ page: 1 })"
            /> -->
          <!-- </el-form-item> -->

          <el-form-item>
            <el-button @click="getpolicyType({ page: 1 })"> 查询 </el-button>
          </el-form-item>
          <el-form-item style="float: right">
            <el-button
              v-hasPermi="['resource:suggest:append']"
              type="primary"
              @click="
                () => {
                  router.push({
                    name: 'AppendSuggest',
                  });
                }
              "
            >
              新增
            </el-button>
            <el-button
              v-hasPermi="['resource:suggest:delete']"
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
            prop="suggestId"
            label="建议ID"
            show-overflow-tooltip
            align="center"
            ><template #default="{ row }">
              <div
                v-hasPermi="['resource:suggest:detail']"
                class="text-blue-500 underline cursor-pointer"
                @click="
                  () => {
                    router.push({
                      name: 'DetailSuggest',
                      query: {
                        code: row.suggestId,
                      },
                    });
                  }
                "
              >
                {{ row.suggestId }}
              </div>
            </template></el-table-column
          >
          <el-table-column label="标题" prop="title" align="center" />
          <el-table-column label="内容" prop="content" align="center" />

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
  </el-container>
</template>

<script setup name="PolicyType">
import { ElMessage, ElMessageBox } from "element-plus";
import { useRouter, useRoute } from "vue-router";
import { provide } from "vue";
import { useHeight, useCol } from "@qiyin/hooks";
import { YYYYMMDD, YYYYMM, amountFormatter } from "@qiyin/utils";
import SuggestAPI from "@/api/__generated__/Suggest.ts";
import SelectStaffByRole from "@qiyin/components/SelectStaffByRole/index.vue";

// import addRecord from "./components/addRecord.vue";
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
const time = ref([]);
const selection = ref([]);
const userList = ref([]);
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  category: [],
  conditions: "",
  type: "",
  userName: "",
});

const router = useRouter();
const route = useRoute();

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

  const res = await SuggestAPI.getSuggestRecordsByPage(body);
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
const { cols } = useCol(
  [
    {
      label: "操作",
      type: "menu",
      menus: [
        {
          permission: ["resource:suggest:edit"],
          label: "编辑",
          function({ row }) {
            router.push({
              name: "EditSuggest",
              query: {
                code: row.suggestId,
              },
            });
          },
        },

        {
          type: "danger",
          permission: ["resource:suggest:delete"],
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
    const res = await SuggestAPI.deleteSuggestRecord(
      selection.value.map((i) => i.suggestId)
    );
    ElMessage.success("批量删除成功");
    queryForm.page = 1;
    getpolicyType();
    tableRef.value.clearSelection();
    loading.value = false;
  });
}

function deleteCraftHandler({ suggestId }) {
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
        const res = await SuggestAPI.deleteSuggestRecord([suggestId]);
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
const padZero = (num) => {
  return num < 10 ? `0${num}` : `${num}`;
};
getpolicyType();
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

<template>
  <div>
    <ListTable
      :keyCode="'id'"
      :tableApi="BorrowRecordAPI.getRecordPage"
      title="借阅记录"
      :cateFlag="false"
      @delList="deleteList"
      hasPermi="resource:borrowRecord:"
      ref="tableRef"
      :timeFlag="true"
      :returnData="returnData"
      :batchDelete="false"
      :phoneFlag="phoneFlag"
    >
      <template #cols="{ getData }">
        <el-table-column
          prop="id"
          align="center"
          label="id"
          show-overflow-tooltip
          v-if="!phoneFlag"
        />
        <el-table-column
          prop="bookCode"
          align="center"
          label="编码"
          show-overflow-tooltip
          v-if="!phoneFlag"
        />

        <el-table-column prop="bookName" label="书名" show-overflow-tooltip align="center"
          ><template #default="{ row }">
            <div :class="phoneFlag ? 'text-xs' : ''">{{ row.bookName }}</div>
          </template></el-table-column
        >
        <el-table-column
          prop="borrowUserName"
          label="出借人"
          show-overflow-tooltip
          align="center"
          ><template #default="{ row }">
            <div :class="phoneFlag ? 'text-xs' : ''">
              {{ row.borrowUserName }}
            </div>
          </template></el-table-column
        >
        <el-table-column
          prop="borrowTime"
          label="借阅时间"
          show-overflow-tooltip
          align="center"
          v-if="!phoneFlag"
        />
        <el-table-column prop="predictReturnTime" label="预计归还时间" align="center"
          ><template #default="{ row }">
            <div :class="phoneFlag ? 'text-[10px]' : ''">
              {{ changeTime(row.predictReturnTime) }}
            </div>
          </template></el-table-column
        >
        <el-table-column
          prop="actReturnTime"
          label="实际归还时间"
          show-overflow-tooltip
          align="center"
          v-if="!phoneFlag"
        />
        <el-table-column
          prop="borrowStatusValue"
          label="借阅状态"
          show-overflow-tooltip
          align="center"
          ><template #default="{ row }">
            <div :class="phoneFlag ? 'text-xs' : ''">
              {{ row.borrowStatusValue }}
            </div>
          </template></el-table-column
        >

        <cols /> </template
    ></ListTable>

    <BorrowBooks
      v-if="dialogOpen"
      :open="dialogOpen"
      @close="dialogOpen = false"
      :data="editData"
    ></BorrowBooks>
  </div>
</template>

<script setup name="PermissionPolicyList">
import BorrowRecordAPI from "@/api/__generated__/BorrowRecord.ts";
import BookAPI from "@/api/__generated__/Book.ts";
import { ElMessage, ElMessageBox } from "element-plus";
import SelectStaff from "@qiyin/components/SelectStaff";
import { useHeight, useCol } from "@qiyin/hooks";
import Category from "@/components/Category";
import { provide } from "vue";
import BorrowBooks from "./components/BorrowBooks.vue";
import ListTable from "@/components/ListTable";
const updateTabel = function (value) {
  queryForm.category = [];
  getpolicyType({ page: 1 });
};
const { wrapper, vCompute } = useHeight({
  defaultHeight: "240px",
});
provide("updateTabel", updateTabel);
const config = ref([]);
const isEdit = ref(true);
const tableData = ref([]);
const tableRef = ref(null);
const total = ref(0);
const loading = ref(false);
const dialogOpen = ref(false);
const dialogOpen2 = ref(false);
const dialogOpen3 = ref(false);
const time = ref([]);
const editData = ref({});
const dialogEidtOpen = ref(false);
const returnData = ref(false);
const selection = ref([]);
const phoneFlag = ref(false);
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  category: [],
  conditions: "",
});
const mediaQuery = window.matchMedia("(max-width: 600px)");
const router = useRouter();

function handleSelect(select) {
  selection.value = select;
}

async function getpolicyType(pagination) {
  queryForm.page = pagination?.page || queryForm.page;
  const body = {
    ...queryForm,
  };
  if (time.value && time.value.length) {
    body.startTime = time.value[0] + "  00:00:00";
    body.endTime = time.value[1] + "  00:00:00";
  }
  const res = await BorrowRecordAPI.getRecordPage(body);
  tableData.value = res.data.records;

  total.value = res.data.total;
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

async function deleteList(arr, getData) {
  ElMessageBox.confirm("确定批量删除选中的书籍借阅记录吗?", "批量删除", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    loading.value = true;
    const res = await BorrowRecordAPI.delRecord(selection.value.map((i) => i.id));
    ElMessage.success("批量删除成功");

    getData();
    tableRef.value.clearSelection();
    loading.value = false;
  });
}

function deleteCraftHandler({ id, borrowStatusValue }) {
  if (borrowStatusValue === "未到期" || borrowStatusValue === "逾期未归还") return;
  ElMessageBox({
    title: "删除书籍借阅记录",
    message: "确认要删除该书籍借阅记录吗？",
    type: "warning",
    showCancelButton: true,
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    beforeClose: async (action, instance, done) => {
      if (action === "confirm") {
        instance.confirmButtonLoading = true;
        instance.confirmButtonText = "删除中...";
        const res = await BorrowRecordAPI.delRecord([id]);
        instance.confirmButtonLoading = false;
        ElMessage.success("删除成功");
        tableRef.value.init();
        done();
      } else {
        done();
      }
    },
  });
}

function edit(row) {
  router.push({ path: "editProfit", query: { code: row.bookCode } });
}
function handleScreenWidthChange(event) {
  if (event.matches) {
    phoneFlag.value = true;
  } else {
    phoneFlag.value = false;
  }
}
handleScreenWidthChange(mediaQuery);
mediaQuery.addListener(handleScreenWidthChange);
const { cols } = useCol(
  [
    {
      label: "操作",
      type: "menu",
      width: 60,
      fixed: "right",
      menus: [
        {
          permission: ["resource:borrowRecord:return"],
          label: "还书",
          function({ row }) {
            retuBook(row);
          },
        },

        {
          type: "danger",
          permission: ["resource:borrowRecord:delete"],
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
    width: 80,
    id: "foundationMaterials",
  }
);
const details = (row) => {
  router.push({
    path: "detailProfit",
    query: {
      code: row.bookCode,
    },
  });
};
const retuBook = async (row) => {
  if (row.borrowStatusValue === "已归还")
    return ElMessage.error("图书已归还，请勿重复归还");
  const res = await BookAPI.returnBook({ id: row.id });
  if (res.code === 200) {
    ElMessage.success("还书成功");
    returnData.value = res.data;
  }
};
const changeTime = (val) => {
  return val.split(" ")[0];
};

getpolicyType();
// getAttrValue()
</script>
<style scoped lang="scss">
:deep(.el-main) {
  padding: 0;
}
.el-aside {
  background-color: #fff;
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

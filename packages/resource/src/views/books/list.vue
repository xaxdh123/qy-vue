<template>
  <div>
    <ListTable
      :get-api="BookCategoryAPI.getCategoryList"
      :delete-api="BookCategoryAPI.delBookCategory"
      :update-api="BookCategoryAPI.upBookCategory"
      :create-api="BookCategoryAPI.saveBookCategory"
      :keyCode="'bookCode'"
      :keyCateCode="'bookCateCode'"
      :tableApi="BookAPI.getBookPage"
      title="图书列表"
      :buttonFlag="true"
      :prefix="'BC'"
      appendText="录入"
      :cateFlag="!phoneFlag"
      :phoneFlag="phoneFlag"
      :cacheFlag="phoneFlag"
      :category="queryForm.category"
      @borrow="
        () => {
          dialogOpen = true;
          editData = null;
        }
      "
      @append="append"
      @delList="deleteList"
      hasPermi="resource:book:"
      ref="tableRef"
    >
      <template #expand="" v-if="phoneFlag">
        <div class="text-blue-500 text-sm" @click="dialogTableVisible = true">分类</div>
      </template>
      <template #addButton="">
        <el-button
          type="primary"
          @click="
            () => {
              dialogOpen = true;
              editData = null;
            }
          "
          v-hasPermi="['resource:book:borrow']"
          >借书</el-button
        ></template
      ><template #cols="{ getData }">
        <el-table-column
          prop="bookCode"
          align="center"
          label="编码"
          v-if="!phoneFlag"
          show-overflow-tooltip
          ><template #default="{ row }">
            <span
              class="text-blue-600 underline detail cursor-pointer"
              v-hasPermi="['resource:book:detail']"
              @click="details(row)"
            >
              {{ row.bookCode }}
            </span></template
          ></el-table-column
        >

        <el-table-column prop="bookName" label="书名" align="center"
          ><template #default="{ row }">
            <div :class="phoneFlag ? 'text-xs' : ''">{{ row.bookName }}</div>
          </template></el-table-column
        >
        <el-table-column
          prop="bookNum"
          label="数量"
          show-overflow-tooltip
          align="center"
          v-if="!phoneFlag"
        />
        <el-table-column
          prop="bookBorrowedNum"
          label="出借数"
          show-overflow-tooltip
          align="center"
          v-if="!phoneFlag"
        />
        <el-table-column
          prop="remark"
          label="备注"
          show-overflow-tooltip
          align="center"
          v-if="!phoneFlag"
        />

        <cols /> </template
    ></ListTable>
    <BorrowBooks
      v-if="dialogOpen"
      :open="dialogOpen"
      @close="dialogOpen = false"
      :data="editData"
      @submit="submit"
      :phoneFlag="phoneFlag"
    ></BorrowBooks>
  </div>
  <div
    class="w-[94vw] h-[89vh] absolute top-0 z-40 left-0"
    style="background: rgba(0, 0, 0, 0.2)"
    v-if="dialogTableVisible"
    @click.stop="dialogTableVisible = false"
  >
    <div
      class="w-[260px] h-full bg-white"
      style="border-radius: 0 4px 0 4px"
      @click.stop="dialogTableVisible = true"
    >
      <div class="flex justify-end h-4 mb-[10px] pr-1 pt-1"></div>
      <Category
        :get-api="BookCategoryAPI.list"
        :create-api="BookCategoryAPI.save"
        :delete-api="BookCategoryAPI.delete"
        :update-api="BookCategoryAPI.update"
        :search-api="BookCategoryAPI.list"
        code="bookCateCode"
        :prefix="'BC'"
        @change="handleCategoryChange"
      />
    </div>
  </div>
</template>

<script setup name="BooksList">
import BookAPI from "@/api/__generated__/Book.ts";
import BookCategoryAPI from "@/api/__generated__/BookCategory.ts";
import { ElMessage, ElMessageBox } from "element-plus";
import SelectStaff from "@qiyin/components/SelectStaff";
import { useHeight, useCol } from "@qiyin/hooks";
import Category from "@/components/Category";
import { provide } from "vue";
import BorrowBooks from "./components/BorrowBooks.vue";
import { Close } from "@element-plus/icons-vue";
import ListTable from "@/components/ListTable";
const updateTabel = function (value) {
  queryForm.category = [];
  getpolicyType({ page: 1 });
};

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
const phoneFlag = ref(false);
const editData = ref({});
const dialogEidtOpen = ref(false);
const dialogTableVisible = ref(false);
const selection = ref([]);
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  category: [],
  conditions: "",
});

const router = useRouter();
const mediaQuery = window.matchMedia("(max-width: 600px)");
function handleSelect(select) {
  selection.value = select;
}

async function getpolicyType(pagination) {
  queryForm.page = pagination?.page || queryForm.page;
  const body = {
    ...queryForm,
  };
  const res = await BookAPI.getBookPage(body);
  tableData.value = res.data.records;

  total.value = res.data.total;
}

async function handleCategoryChange(node) {
  queryForm.category = node;
  //   loading.value = true
  //   await getpolicyType()
  //   loading.value = false
}

// async function getAttrValue() {
//   const { data: configRes } = await GlobalAPI.getConfig(1)
//   config.value = configRes
// }
function handleScreenWidthChange(event) {
  if (event.matches) {
    phoneFlag.value = true;
  } else {
    phoneFlag.value = false;
  }
}
handleScreenWidthChange(mediaQuery);
mediaQuery.addListener(handleScreenWidthChange);
const { wrapper, vCompute } = useHeight({
  defaultHeight: phoneFlag.value ? "300px" : "240px",
});
async function deleteList(arr, getData) {
  ElMessageBox.confirm("确定批量删除选中的图书吗?", "批量删除", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    loading.value = true;
    const res = await BookAPI.delBook(arr.map((i) => i.bookCode));
    ElMessage.success("批量删除成功");
    queryForm.page = 1;
    getData();

    loading.value = false;
  });
}

function deleteCraftHandler({ bookCode }) {
  ElMessageBox({
    title: "删除图书",
    message: "确认要删除该图书吗？",
    type: "warning",
    showCancelButton: true,
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    beforeClose: async (action, instance, done) => {
      if (action === "confirm") {
        instance.confirmButtonLoading = true;
        instance.confirmButtonText = "删除中...";
        const res = await BookAPI.delBook([bookCode]);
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
  router.push({ path: "editBook", query: { code: row.bookCode } });
}

const { cols } = useCol(
  [
    {
      label: "操作",
      type: "menu",
      width: 60,
      menus: [
        {
          permission: ["resource:book:borrow"],
          label: "借出",
          function({ row }) {
            editData.value = row;
            dialogOpen.value = true;
          },
        },
        {
          permission: ["resource:book:edit"],
          label: "编辑",
          function({ row }) {
            router.push({
              name: "EditBook",
              query: {
                code: row.bookCode,
              },
            });
          },
        },

        {
          type: "danger",
          permission: ["resource:book:delete"],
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
    type: "setup",
  }
);
const details = (row) => {
  router.push({
    path: "detailBook",
    query: {
      code: row.bookCode,
    },
  });
};
const submit = async (val) => {
  dialogOpen.value = false;
  const res = await BookAPI.borrowBook(val);
  if (res.code === 200) {
    ElMessage.success("借阅成功");
    getpolicyType();
  }
};
const append = () => {
  if (tableRef.value.form.category.length) {
    router.push({
      path: "appendBook",
      query: {
        category: tableRef.value.form.category[0],
      },
    });
  } else {
    router.push({ path: "appendBook" });
  }
};
// getAttrValue()
</script>
<style scoped>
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

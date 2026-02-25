<template>
  <ListTable
    :keyCode="'inputParamGroupCode'"
    :tableApi="ExpansionAPI.expansionPage"
    title="展开方式"
    :buttonFlag="false"
    :prefix="'GC'"
    :cateFlag="false"
    :recycle="true"
    :isDel="true"
    @delList="deleteList"
    @restoreList="restoreList"
    hasPermi="quotation:recycleExpansionMode:"
    ref="listTable"
    ><template #cols="{ getData }">
      <el-table-column prop="expansionCode" label="编码" show-overflow-tooltip />
      <el-table-column prop="expansionName" label="名称" show-overflow-tooltip />
      <el-table-column prop="cateName" label="分类名称" show-overflow-tooltip />
      <el-table-column prop="expansionDescription" label="说明" show-overflow-tooltip />
      <cols /> </template
  ></ListTable>
</template>

<script setup name="RecycleExpansionMode">
import { ExpansionAPI, RecoveryAPI } from "@api/index";
import { ElMessage, ElMessageBox } from "element-plus";
import ListTable from "@/components/ListTable";
import { useHeight, useCol } from "@qiyin/hooks";
// import associatedRole from './associatedRole'

const loading = ref(false);
const listTable = ref();
const { cols } = useCol(
  [
    {
      label: "操作",
      type: "menu",
      menus: [
        {
          permission: ["quotation:recycleExpansionFormula:restore"],
          label: "还原",
          function({ row }) {
            restore(row);
          },
        },

        {
          type: "danger",
          permission: ["quotation:recycleExpansionMode:delete"],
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
async function deleteList(arr, getData) {
  ElMessageBox.confirm("确定批量删除选中的展开方式吗?", "批量删除", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    loading.value = true;
    const res = await RecoveryAPI.delete({
      dataType: 9,
      dataCodes: arr.map((i) => i.expansionCode),
    });
    ElMessage.success("批量删除成功");
    getData();
    loading.value = false;
  });
}

function deleteCraftHandler(row, getData) {
  ElMessageBox({
    title: "删除展开方式",
    message: "确认要删除该展开方式吗？",
    type: "warning",
    showCancelButton: true,
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    beforeClose: async (action, instance, done) => {
      if (action === "confirm") {
        instance.confirmButtonLoading = true;
        instance.confirmButtonText = "删除中...";

        const res = await RecoveryAPI.delete({
          dataType: 9,
          dataCodes: [row.expansionCode],
        });
        instance.confirmButtonLoading = false;
        ElMessage.success("删除成功");
        listTable.value.init();
        done();
      } else {
        done();
      }
    },
  });
}
const restoreList = (arr, getData) => {
  ElMessageBox({
    title: "批量还原展开方式",
    message: "确认要批量还原展开方式吗？",
    type: "warning",
    showCancelButton: true,
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    beforeClose: async (action, instance, done) => {
      if (action === "confirm") {
        instance.confirmButtonLoading = true;
        instance.confirmButtonText = "还原中...";

        const res = await RecoveryAPI.restore({
          dataType: 9,
          dataCodes: arr.map((i) => i.expansionCode),
        });
        instance.confirmButtonLoading = false;
        ElMessage.success("还原成功");
        getData();
        done();
      } else {
        done();
      }
    },
  });
};
const restore = (row, getData) => {
  ElMessageBox({
    title: "还原展开方式",
    message: "确认要还原该展开方式吗？",
    type: "warning",
    showCancelButton: true,
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    beforeClose: async (action, instance, done) => {
      if (action === "confirm") {
        instance.confirmButtonLoading = true;
        instance.confirmButtonText = "还原中...";

        const res = await RecoveryAPI.restore({
          dataType: 9,
          dataCodes: [row.expansionCode],
        });
        instance.confirmButtonLoading = false;
        ElMessage.success("还原成功");
        listTable.value.init();
        done();
      } else {
        done();
      }
    },
  });
};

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
.detail {
  cursor: pointer;
}
.cate {
  width: 200px;
  margin-bottom: 30px;
  margin-left: 24px;
}
</style>

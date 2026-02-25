<template>
  <div class="mt-10">
    <div class="mb-2 items-center">
      <div v-if="!isDetail" class="text-right">
        <el-button size="small" type="primary" @click="handleOpen"> 选择网点 </el-button>
        <el-button size="small" type="danger" @click="deleteList"> 批量删除 </el-button>
      </div>
    </div>
    <el-table
      ref="tableRef"
      :data="tableData"
      row-key="logisticsDotCode"
      border
      style="width: 100%"
    >
      <el-table-column type="selection" reserve-selection width="35" />
      <el-table-column
        prop="logisticsDotCode"
        width="200"
        label="编码"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        prop="logisticsDotName"
        width="200"
        label="物流网点名称"
        show-overflow-tooltip
      />
      <el-table-column prop="costStrategy" label="物流策略" show-overflow-tooltip>
        <template #default="{ row }">
          <div>
            <el-tag class="!mr-1" v-for="item in row.costStrategyRelList">
              {{ item.costStrategyName }}
            </el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="操作" v-if="!isDetail" :width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <div>
            <el-button type="primary" text @click="setSelectStrategy(row)">
              选择物流策略
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <select-logistics-dot
      v-if="selectStrategyDot"
      :open="selectStrategyDot"
      :default-codes="tableData.map((i) => i.logisticsDotCode)"
      @close="selectStrategyDot = false"
      @add="handleSelectDot"
    />
    <select-logistics-strategy
      v-if="selectStrategy"
      :open="selectStrategy"
      selection="multi"
      :default-codes="dotRow.costStrategyRelList"
      @close="selectStrategy = false"
      @add="handleSelectStrategy"
    />
  </div>
</template>
<script setup>
import { useRoute } from "vue-router";
import selectLogisticsDot from "@/components/SelectLogisticsDot";
import selectLogisticsStrategy from "@/components/SelectLogisticsStrategy";

const { isEdit, isDetail, detail } = inject("pageState");
const tableData = ref(detail.value ? detail.value.networkDotVoList : []);
const selectStrategyDot = ref(false);
const selectStrategy = ref(false);
const dotRow = ref({ costStrategy: { costStrategyCode: "" } });
const tableRef = ref(null);
defineExpose({
  getData() {
    return tableData.value;
  },
});

function handleOpen() {
  selectStrategyDot.value = true;
}
function deleteList() {
  const selection = tableRef.value.getSelectionRows().map((i) => i.logisticsDotCode);
  tableData.value = tableData.value.filter(
    (i) => !selection.includes(i.logisticsDotCode)
  );
}

function setSelectStrategy(row) {
  dotRow.value = row;
  selectStrategy.value = true;
}

function handleSelectDot(val) {
  tableData.value = val;
  selectStrategyDot.value = false;
}

function handleSelectStrategy([val]) {
  dotRow.value.costStrategy = val;
  selectStrategy.value = false;
}
</script>
<style lang=""></style>

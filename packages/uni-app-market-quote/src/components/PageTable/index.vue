<template>
  <el-table
    ref="multipleTableRef"
    :data="tableData"
    style="width: 100%"
    height="640px"
    @selection-change="handleSelectionChange"
    border
  >
    <el-table-column align="center" type="selection" width="55" />
    <el-table-column
      align="center"
      label="编码"
      :property="tableHeader[0]"
      show-overflow-tooltip
      ><template #default="{ row }">
        <span class="text-blue-600 underline detail" @click="particulars(row)">
          {{ row.formulaCode }}
        </span></template
      ></el-table-column
    >
    <el-table-column
      align="center"
      label="名称"
      :property="tableHeader[1]"
      show-overflow-tooltip
    />

    <el-table-column
      align="center"
      label="是否启用"
      property="curStatus"
      :formatter="filte"
    />
    <el-table-column
      align="center"
      label="详细说明"
      :property="tableHeader[2]"
      show-overflow-tooltip
    />

    <el-table-column align="center" label="操作" show-overflow-tooltip>
      <template #default="scope">
        <div class="table-op">
          <span class="text-primary" @click="copy(scope.row)">复制</span
          ><span @click="compile(scope.row)" class="text-primary">编辑</span
          ><span class="text-primary" v-if="flag" @click="price(scope.row)"
            >测价</span
          ><span @click="del(scope.row)" class="text-red-500">删除</span>
        </div>
      </template>
    </el-table-column>
  </el-table>
</template>
<script setup>
import {
  ref,
  reactive,
  onMounted,
  defineProps,
  provide,
  defineExpose
} from 'vue'

const props = defineProps({
  tableHeader: {
    type: Array,
    default: []
  },
  tableData: {
    type: Array,
    default: []
  },
  handleSelectionChange: {
    type: Function,
    default: () => {}
  }
})
</script>
<style scoped lang="scss"></style>

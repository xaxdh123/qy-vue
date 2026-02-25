<template>
  <div>
    <div class="title">函数列表</div>
    <el-table
      :data="[item]"
      style="width: 96%; margin: 0 auto"
      :border="true"
      row-key="id"
      v-for="item in tableData"
    >
      <el-table-column type="expand" v-if="item.detail.formula"
        ><template #default="scope">
          <FormulaExpand
            v-if="scope.row.detail.formula"
            :row="scope.row.detail.formula"
          ></FormulaExpand> </template
      ></el-table-column>
      <el-table-column label="函数名称"
        ><template #default="{ row }">
          <span v-if="row.itemName">{{ row.itemName }}</span>
          <span v-else>{{ row.formName }}</span>
        </template></el-table-column
      >
      <el-table-column
        v-for="(i, index) in item.detail?.actualParamDetails"
        :key="index"
        :label="i.inputParamTypeValue + '-' + i.inputParamName"
        ><template #default="{ row }"
          ><span>{{ i.resultValue }}</span></template
        ></el-table-column
      >
      <el-table-column prop="detail.funcResultPrice" label="结果" />
    </el-table>
  </div>
</template>
<script setup>
import { ref, defineProps } from 'vue'
import FormulaExpand from './FormulaExpand.vue'

const props = defineProps({
  row: {
    type: Array,
    default: []
  }
})
const tableData = ref(props.row)
</script>
<style scoped>
.el-tag {
  margin-right: 5px;
}
.title {
  padding-left: 2%;
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 8px;
  margin-top: 4px;
}
</style>

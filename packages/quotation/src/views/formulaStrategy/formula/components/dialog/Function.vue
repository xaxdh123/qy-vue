<template>
  <div>
    <div class="title">函数列表</div>
    <el-table
      :data="[item]"
      style="width: 96%; margin: 0 auto"
      :border="true"
      v-for="item in props.row"
      :key="item.func"
    >
      <el-table-column type="expand" v-if="item.formula"
        ><template #default="scope">
          <Formula
            v-if="scope.row.formula.length"
            :row="scope.row.formula"
          ></Formula> </template
      ></el-table-column>
      <el-table-column label="函数名称" prop="funcName" />
      <el-table-column
        v-for="(i, index) in item.actualParamDetails"
        :key="index"
        :label="i.inputParamTypeValue + '-' + i.inputParamName"
        ><template #default="{ row }"
          ><span>{{ i.resultValue }}</span></template
        ></el-table-column
      >
      <el-table-column prop="funcResultPrice" label="结果" />
    </el-table>
  </div>
</template>
<script setup>
import { ref, defineProps, watch } from 'vue'
import Formula from './formula.vue'

const props = defineProps({
  row: {
    type: Array,
    default: []
  },
  keyIndex: {
    type: Number,
    default: 10
  }
})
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

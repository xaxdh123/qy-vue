<template>
  <div>
    <div class="title">模型列表</div>
    <el-table
      :data="[item]"
      style="width: 96%; margin: 0 auto"
      :border="true"
      v-for="item in row"
      :key="item.formModelCode"
    >
      <el-table-column type="expand"
        ><template #default="scope">
          <Form
            v-if="scope.row.formResultVO"
            :row="[scope.row.formResultVO]"
          ></Form> </template
      ></el-table-column>
      <el-table-column label="模型名称"
        ><template #default="{ row }">
          <span>{{ row.formModelName }}</span>
        </template></el-table-column
      >
      <el-table-column prop="modelKeyValue" label="模型类型" />

      <el-table-column
        prop="resultActualParamDetail.inputParamName"
        label="入参项"
      />
      <el-table-column
        prop="resultActualParamDetail.resultValue"
        label="入参值"
      />
      <el-table-column prop="formResultVO.formName" label="选中表单"
        ><template #default="{ row }"
          ><span>{{ row.formResultVO.formName }}</span></template
        ></el-table-column
      >
    </el-table>
  </div>
</template>
<script setup>
import { ref, defineProps, watch } from 'vue'

import Form from './Form.vue'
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
const tableData = ref([])
const index = ref(10)
const keys = ref([])
// const unwatch = watch(
//   () => props.keyIndex,
//   () => {
//     tableData.value = props.row.filter((i) => i.index <= props.keyIndex)

//     if (tableData.length == props.row.length) {
//       unwatch()
//     }
//   },
//   { immediate: true }
// )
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

<template>
  <div>
    <div class="title">模型列表</div>
    <el-table
      :data="[item]"
      style="width: 96%; margin: 0 auto"
      :border="true"
      row-key="id"
      v-for="item in tableData"
    >
      <el-table-column type="expand"
        ><template #default="scope">
          <Form
            v-if="scope.row.detail.formResultVO"
            :row="[scope.row.detail.formResultVO]"
          ></Form> </template
      ></el-table-column>
      <el-table-column label="模型名称"
        ><template #default="{ row }">
          <span>{{ row.detail.formModelName }}</span>
        </template></el-table-column
      >
      <el-table-column prop="detail.modelKeyValue" label="模型类型" />

      <el-table-column
        prop="detail.resultActualParamDetail.inputParamName"
        label="入参项"
      />
      <el-table-column
        prop="detail.resultActualParamDetail.resultValue"
        label="入参值"
      />
      <el-table-column prop="detail.formResultVO.formName" label="选中表单"
        ><template #default="{ row }"
          ><span>{{ row.detail.formResultVO.formName }}</span></template
        ></el-table-column
      >
    </el-table>
  </div>
</template>
<script setup>
import { ref, defineProps } from 'vue'
import Form from './form.vue'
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

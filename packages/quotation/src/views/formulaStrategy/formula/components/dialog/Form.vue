<template>
  <div>
    <div class="title">表单列表</div>
    <el-table
      :data="[item]"
      style="width: 96%; margin: 0 auto"
      :border="true"
      v-for="item in row"
      :key="item.formCode"
    >
      <el-table-column type="expand" v-if="item.formula"
        ><template #default="scope">
          <Formula
            v-if="scope.row.formula"
            :row="scope.row.formula"
          ></Formula> </template
      ></el-table-column>
      <el-table-column label="表单名称"
        ><template #default="{ row }">
          <span>{{ row.formName }}</span>
        </template></el-table-column
      >

      <el-table-column prop="formResultTypeValue" label="表单类型" />
      <el-table-column
        v-if="item.resultActualParamDetail"
        prop="resultActualParamDetail.resultValue"
        :label="
          item.resultActualParamDetail.inputParamTypeValue +
          '-' +
          item.resultActualParamDetail.inputParamName
        "
      />
      <el-table-column prop="formResultMatchItem" label="匹配项" />
      <el-table-column label="选中行" width="600px">
        <template #default="{ row }">
          <el-tag
            v-for="i in item.formResultChooseItemAttrList"
            :key="i.basicAttrCode"
            >{{ i.basicAttrName + '：' + i.basicAttrValue }}</el-tag
          >
        </template>
      </el-table-column>
      <el-table-column label="结果"
        ><template #default="{ row }">
          <el-tag>{{
            row.formResultItem?.basicAttrName +
            '：' +
            row.formResultItem?.basicAttrValue
          }}</el-tag>
        </template></el-table-column
      >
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
// const tableData = ref([])
// const showData = ref([])
// const index = ref()
// const init = () => {
//   tableData.value = props.row
//   tableData.value.map((item) => {
//     if (item.resultActualParamDetail.inputParamType == 'GC_FP_FORMULA') {
//       item.formula = [item.resultActualParamDetail.inputParamValue]
//       delete item.resultActualParamDetail.inputParamValue
//     }
//   })
// }
// init()

// const unwatch = watch(
//   () => props.keyIndex,
//   () => {
//     showData.value = tableData.value.filter((i) => i.index <= props.keyIndex)

//     if (tableData.length == showData.value.length) {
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

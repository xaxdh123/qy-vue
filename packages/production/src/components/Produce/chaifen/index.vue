<template>
  <qyDialog
    :model-value="props.open"
    title="拆分"
    @cancel="emit('close')"
    @confirm="submit"
  >
    <div>
      <!-- <div class="flex justify-between mb-3 items-center">
        <div>总拆分数量{{ props.data.productMain.productRealNum }}</div>
        <el-button type="primary" @click="addRow">新增拆分</el-button>
      </div> -->
      <!-- <el-form >
        <el-form-item label="拆分数量">
          <el-input v-model="num" placeholder="请输入拆分数量" />
        </el-form-item>
      </el-form> -->
      <el-table :data="tableData" style="width: 100%" border>
        <el-table-column prop="systemOrderNo" label="三方订单号" />
        <el-table-column prop="flowProduceNo" label="生产大单号" />
        <el-table-column prop="productMain.flowProductName" label="货品名称" width="160" />
        <el-table-column prop="productMain.flowProductCate" label="货品种类" width="160" />
        <el-table-column prop="productMain.productRealNum" label="订单数量" />
  
        <el-table-column prop="num" label="拆分数量">
          <template #default="{ row, $index }">
            <div v-if="!row.flag" class="flex items-center justify-between">
              <span>{{ row.num }}</span>
              <el-icon
                class="cursor-pointer"
                @click="editProcessNum(row, $index)"
                ><Edit
              /></el-icon>
            </div>
            <div v-else class="flex items-center">
              <el-input
                ref="inputRef"
                v-model="row.num"
                placeholder="请输入数量"
                @blur="
                  () => {
                    row.flag = false
                  }
                "
              ></el-input>
            </div>
          </template>
        </el-table-column>
        <!-- <el-table-column label="操作" width="100">
          <template #default="{ row, $index }">
            <el-button type="danger" text @click="deleteRow(row, $index)"
              >删除</el-button
            >
          </template>
        </el-table-column> -->
      </el-table>
    </div>
  </qyDialog>
</template>
<script setup lang="jsx">
import qyDialog from '@qiyin/components/qyDialog'
import { ElMessage } from 'element-plus'
import {ProduceAPI} from '@/api/__generated__'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  data: {
    type: Object,
    default: null
  }
})
const emit = defineEmits(['close', 'confirm'])
const tableData = ref([

])
const inputRef = ref(null)
const index = ref(1)
const num = ref('')
const editProcessNum = (row, index) => {
  row.flag = true
  setTimeout(() => {
    inputRef.value.focus()
  }, 100)
}
const deleteRow = (row, index) => {
  tableData.value.splice(index, 1)
}
const addRow = () => {
  tableData.value.push({
    num: 0,
    flag: false,
    name: '拆分' + index.value
  })
  index.value++
}
const submit = async() => {
    const res=await ProduceAPI.splitProductionOrder({
        produceFlowNo:tableData.value[0].productMain.produceFlowNo,
        splitNum:tableData.value[0].num
    })
    
    if(res.code===200){
        ElMessage.success('拆分成功')
    }

  emit('confirm')
}
const init = () => {
  tableData.value = [
    {
      ...props.data,
      num: 0,
      flag:false
    }
  ]
}
init()
</script>

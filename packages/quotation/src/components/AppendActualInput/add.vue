<template>
  <el-dialog
    v-model="props.open"
    :title="'新增参数'"
    @close="handleClosed"
    width="30%"
    z-index="2000"
  >
    <div class="ml-20">
      <div class="mb-2">
        <span>选择参数：</span>
        <el-tag v-if="selectDate.length" class="mr-1">{{
          selectDate[0].inputParamName
        }}</el-tag>
        <el-button v-if="selectDate.length" type="primary" @click="addDate"
          >修改</el-button
        >
        <el-button v-else type="primary" @click="addDate">添加</el-button>
      </div>
      <!-- <div>
        <span>排序：</span>
        <el-input style="display: inline" v-model="sortNo"></el-input>
      </div> -->
    </div>

    <el-row justify="end">
      <el-button type="primary" @click="submit">确定</el-button>
    </el-row>
    <addCom
      v-if="dialogDate"
      :open="dialogDate"
      @close="dialogDate = false"
      :defaultCodes="selectDate.length ? selectDate : []"
      @add-actualVlaue="receiveDate"
    ></addCom>
  </el-dialog>
</template>
<script setup>
import { ref, reactive } from 'vue'
import addCom from './Formula.vue'
import { ElMessage } from 'element-plus'

// type PropsType = {
//   open: boolean
//   /**
//    * 默认选中的车间编码
//    */
//   seleceted: string[]
// }
// const props = withDefaults(defineProps<PropsType>(), {
//   open: false,
//   seleceted: () => []
// })

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  seleceted: {
    type: Object,
    default: null
  }
})
// const sortNo = ref(
//   props.seleceted?.inputParamCode ? props.seleceted?.sortNo : 1
// )
const selectRow = ref(null)
const selectDate = ref(
  props.seleceted?.inputParamCode
    ? [
        {
          inputParamCode: props.seleceted?.inputParamCode,
          inputParamName: props.seleceted?.inputParamName
        }
      ]
    : []
)
const typeValue = ref(
  props.seleceted?.inputParamCode ? props.seleceted?.inputParamType : null
)
const dialogDate = ref(false)

const emit = defineEmits(['close', 'sendDate'])

function addDate(row) {
  dialogDate.value = true
  selectRow.value = row
}

function receiveDate(data) {
  selectDate.value = data.selection
  typeValue.value = data.category
  dialogDate.value = false
}

function submit() {
  emit('sendDate', {
    ...selectDate.value,
    // sortNo: sortNo.value,
    typeValue: typeValue.value
  })
}
function handleClosed() {
  emit('close')
}
</script>

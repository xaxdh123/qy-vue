<template>
  <el-dialog
    v-model="props.open"
    title="加载保存内容"
    width="300px"
    draggable
    @closed="emit('close')"
    z-index="2000"
  >
    <span>是否加载上次保存的内容</span>
    <template #footer>
      <span class="dialog-footer">
        <el-button type="danger" @click="removeSetup()">舍弃</el-button>
        <el-button type="primary" @click="loadSetup()"> 加载 </el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script setup>
import { defineEmits, defineProps, ref } from 'vue'
import { ElMessage } from 'element-plus'
const props = defineProps({
  open: {
    typr: Boolean,
    default: false
  },

  name: {
    type: String,
    default: ''
  }
})
const emit = defineEmits()
const loadSetup = () => {
  let setup
  try {
    setup = JSON.parse(localStorage.getItem(props.name))
  } catch (e) {
    removeSetup()
    ElMessage.error('读取保存失败')
    emit('close')
  }
  emit('getData', setup)
}
const removeSetup = () => {
  localStorage.removeItem(props.name)
  emit('close')
}
</script>

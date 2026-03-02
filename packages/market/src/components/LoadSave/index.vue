<template>
  <el-dialog
    v-model="props.open"
    title="加载保存内容"
    draggable
    width="300px"
  >
    <span>是否加载上次保存的内容</span>
    <template #footer>
      <span class="dialog-footer">
        <el-button
          type="danger"
          @click="() => {
            removeSetup()
          }"
        >舍弃</el-button>
        <el-button
          type="primary"
          @click="() => {
            loadSetup()
          }"
        >
          加载
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script setup>
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  setupKey: {
    type: String,
    default: undefined
  }
})

const emit = defineEmits(['change', 'close'])
function loadSetup () {
  let setup
  try {
    setup = JSON.parse(localStorage.getItem(props.setupKey))
  } catch (e) {
    removeSetup()
    ElMessage.error('读取保存失败')
    emit('close')
  }
  emit('change', setup)
  emit('close')
}

function removeSetup () {
  localStorage.removeItem(props.setupKey)
  emit('close')
}
</script>

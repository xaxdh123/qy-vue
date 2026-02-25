<template>
  <qy-dialog
    v-model="props.open"
    title="加载保存内容"
    draggable
    :show-fullscreen="false"
    :layout="false"
    @cancel="emit('close')"
    @confirm="loadSetup"
    width="300px"
  >
    <span>是否加载上次保存的内容</span>
    <template #footer="{ layouts }">
      <span class="dialog-footer">
        <component @click="emit('close')" :is="layouts.CancelButton" />
        <el-button type="danger" @click="removeSetup">舍弃</el-button>
        <component @click="loadSetup" :is="layouts.ConfirmButton" />
      </span>
    </template>
  </qy-dialog>
</template>
<script setup>
import qyDialog from '@qiyin/components/qyDialog/index.vue'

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
function loadSetup() {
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

function removeSetup() {
  localStorage.removeItem(props.setupKey)
  emit('close')
}
</script>

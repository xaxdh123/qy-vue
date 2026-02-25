<template>
  <qyDialog
    :model-value="props.open"
    width="1400px"
    top="59px"
    destroy-on-close
    :layout="false"
    draggable
    @cancel="handleClosed"
  >
    <showTextContent :data="props.data" />
  </qyDialog>
</template>

<script setup name="User" lang="jsx">
import { reactive, ref, computed } from 'vue'
import qyDialog from '@qiyin/components/qyDialog/index.vue'
import showTextContent from './showTextContent'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  data: {
    type: Array,
    default: []
  }
})

const emit = defineEmits(['add', 'close'])

function handleClosed() {
  emit('close')
}
</script>

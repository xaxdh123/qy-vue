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
    <div class="tool">
      <!-- <QuillEditor
        id="editorId"
        ref="quillEditor"
        v-model:content="content"
        theme="snow"
        readOnly
        toolbar="full"
        contentType="html"
        style="min-height: 200px"
      /> -->
      <div v-html="props.data"></div>
    </div>
  </qyDialog>
</template>

<script setup name="User" lang="jsx">
import to from 'await-to-js'
import { reactive, ref, computed } from 'vue'
import qyDialog from '@qiyin/components/qyDialog/index.vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  data: {
    type: String,
    default: null
  }
})

const quillEditor = ref(null)
const content = ref(props.data.replace(/<br \/>/g, '\n'))
const emit = defineEmits(['add', 'close'])

function handleClosed() {
  emit('close')
}
</script>
<style lang="scss">
.tool {
  .ql-toolbar {
    display: none !important;
  }
  .ql-toolbar.ql-snow + .ql-container.ql-snow {
    border-top: 1px!important;
  }
}
</style>

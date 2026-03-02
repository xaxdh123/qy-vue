<template>
  <ImageEditor :config="{

    }" ref="editor" />
  <el-button @click="i" class="fixed bottom-0 left-0 z-50">1233</el-button>
</template>

<script setup>
// import ImageEditor from '@qiyin/components/imageEditor/index.vue'

const editor = ref()

function i() {
  console.log(editor.value.getEditorInstance().getCurrentImgData())
}
</script>

<template>
    <div class="flex gap-2 flex-wrap">
      <el-tag
        v-for="tag in dynamicTags"
        :key="tag"
        closable
        :disable-transitions="false"
        @close="handleClose(tag)"
      >
        {{ tag }}
      </el-tag>
      <el-input
        v-if="inputVisible"
        ref="InputRef"
        v-model="inputValue"
        class="w-20"
        @keyup.enter="handleInputConfirm"
        @blur="handleInputConfirm"
      />
      <el-button v-else size="small" class="button-new-tag" @click="showInput">
        + 增加标签
      </el-button>
    </div>
  </template>
  
  <script lang="ts" setup>
  import { nextTick, ref } from 'vue'
  
  import type { InputInstance } from 'element-plus'
  const props = defineProps({
    tagsText: {
        type: String,
        default: ''
    }
  })

  const inputValue = ref('')
  const dynamicTags = ref(props.tagsText?props.tagsText?.split(','):[])
  const inputVisible = ref(false)
  const InputRef = ref<InputInstance>()
  
  const handleClose = (tag: string) => {
    dynamicTags.value.splice(dynamicTags.value.indexOf(tag), 1)
  }
  
  const showInput = () => {
    inputVisible.value = true
    nextTick(() => {
      InputRef.value!.input!.focus()
    })
  }
  
  const handleInputConfirm = () => {
    if (inputValue.value) {
      dynamicTags.value.push(inputValue.value)
    }
    inputVisible.value = false
    inputValue.value = ''
  }
  
defineExpose({
  getData:() => dynamicTags.value 
})
  </script>
  


<template>
  <div class="relative text-sm text-white font-mono text-center py-2">
    <span>@Copyright {{ props.copyrightText }} 版权所有 </span>
    <a href="https://beian.miit.gov.cn/#/Integrated/index" target="_blank">
      备案号：{{ props.recordNumber }}
    </a>
  </div>
</template>

<script setup>
const props = defineProps({
  copyrightText: {
    type: String,
    default: ''
  },
  recordNumber: {
    type: String,
    default: ''
  }
})
</script>

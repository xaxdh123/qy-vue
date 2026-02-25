<template>
    <div class="px-1 pb-1 rounded-sm bg-[#2289ff16] shadow">
      <form-detail ref="formRef" :detail="getData" />
    </div>
</template>

<script setup lang="jsx">
import formDetail from './form'
const props = defineProps({
  form: {
    type: Object,
    default: () => ({})
  },
  getData:{
    type: Object,
    default: () => ({})
  }
})

const formRef = ref(null)
defineExpose({
  formRef: () => formRef.value,
  getData: () => props.getData
})
</script>

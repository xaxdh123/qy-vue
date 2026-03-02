<template>
  <qyDialog
    width="94vw"
    :modelValue="props.open"
    allowCreate
    title="新增"
    @opened="init"
    @cancel="emit('close')"
    @confirm="submit"
  >
    <div class="h-[70vh]">
      <appendComponent ref="appendRef" :data="data" />
    </div>
  </qyDialog>
</template>

<script setup lang="jsx">
import appendComponent from './components/index.vue'
import qyDialog from '@lib/ludan/components/qyDialog'
import { RelationAPI, FlowAPI } from '@api/index'
import to from 'await-to-js'
import { ElMessage } from 'element-plus'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  code: {
    type: String,
    default: ''
  }
})
const data = ref(null)
const appendRef = ref(null)
const emit = defineEmits(['close', 'submit'])
const init = async () => {
  const res = await FlowAPI.getDetailsByNo({ no: props.code })
  if (res.code === 200) {
    data.value = res.data
  }
}
const submit = async () => {
  const data = await appendRef.value.getData()
  const [err, res] = await to(RelationAPI.addRelation(data))
  if (!err) {
    ElMessage.success('新增成功')
    emit('close')
  }
}

</script>
<style scoped>
</style>

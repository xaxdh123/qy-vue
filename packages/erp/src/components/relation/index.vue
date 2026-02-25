<template>
  <qyDialog
    width="1600px"
    :modelValue="props.open"
    allowCreate
    show-fullscreen
    title="新增"
    @opened="init"
    @cancel="emit('close')"
    @confirm="submit"
    :confirmProps="{ loading: submitLoading }"
  >
    <appendComponent ref="appendRef" :data="data" />
  </qyDialog>
</template>

<script setup lang="jsx">
import appendComponent from './components/index.vue'
import qyDialog from '@qiyin/components/qyDialog'
import { RelationAPI, FlowAPI, S3API } from '@api/index'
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
const submitLoading = ref(false)
const emit = defineEmits(['close', 'submit'])
const init = async () => {
  const res = await FlowAPI.getDetailsByNo({ no: props.code })
  if (res.code === 200) {
    data.value = res.data
  }
}
const submit = async () => {
  submitLoading.value = true

  const data = await appendRef.value.getData()
  const [err, res] = await to(RelationAPI.addRelation(data))
  if (!err) {
    ElMessage.success('新增成功')
    emit('submit')
  }
  submitLoading.value = false
}
</script>
<style scoped></style>

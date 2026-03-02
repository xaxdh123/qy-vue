<template>
  <Button></Button>
</template>
<script setup lang="jsx">
import { ElMessage } from 'element-plus'
import { useCol, useCreateInstance } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import { ArrangeAPI, ProduceAPI } from '@/api/__generated__'
import to from 'await-to-js'

const props = defineProps(['getData', 'callback'])
const createInstance = useCreateInstance()
const loading = ref(false)

const Button = () => {
  return (
    <ElButton
      type="primary"
      loading={loading.value}
      onClick={() => {
        const data = props.getData()
        handleConfirm(data)
      }}
    >
      一键开单
    </ElButton>
  )
}

async function handleConfirm(data) {
  loading.value = true
  const selection = data
  const [err, res] = await to(
    ArrangeAPI.saveDyNormal(selection.map((i) => i.flowProduceNo))
  )
  if (!err) {
    ElMessage.success('操作成功')
  }
  loading.value = false
}
</script>

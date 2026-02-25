<template>
  <Button></Button>
</template>
<script setup lang="jsx">
import { ElMessage } from 'element-plus'
import { useCreateInstance } from '@qiyin/hooks'
import DoneOrder from '@/components/DoneOrder'

const props = defineProps(['getData', 'callback'])
const createInstance = useCreateInstance()

const Button = () => {
  return (
    <ElButton
      type="primary"
      onClick={() => {
        const data = props.getData()
        if (!data.length) return ElMessage.warning('请选择数据')
        batchCreateOrder(data)
      }}
    >
      一键制版
    </ElButton>
  )
}

async function batchCreateOrder(data) {
  if (!data.length) return ElMessage.warning('请选择数据')
  const { destroy: d } = createInstance(
    <DoneOrder
      data={data}
      onClose={() => d()}
      onDone={async () => {
        d()
        props.callback?.()
      }}
    />
  )
}
</script>

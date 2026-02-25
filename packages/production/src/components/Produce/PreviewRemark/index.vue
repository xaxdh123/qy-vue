<template>
  <Button></Button>
</template>
<script setup lang="jsx">
import { ElButton, ElMessage } from 'element-plus'
import { useCol, useCreateInstance } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import { ProduceAPI } from '@/api/__generated__'
import to from 'await-to-js'
import Table from './remarkContent.vue'

const props = defineProps(['getData', 'callback'])

const printRef = ref()
const createInstance = useCreateInstance()

const Button = () => {
  return (
    <ElButton
      onClick={() => {
        const data = props.getData()
        preview(data)
      }}
      type="primary"
      plain
    >
      备注预览
    </ElButton>
  )
}

async function preview(data) {
  if (!data.length) return ElMessage.warning('请选择数据')
  const { destroy: d } = createInstance(
    <qyDialog
      showFullscreen
      title="部件属性备注信息"
      modelValue={true}
      width="1516px"
      onCancel={() => {
        d()
        props.callback()
      }}
    >
      {{
        default: () => {
          return (
            <Table
              ref={(el) => (printRef.value = el)}
              ids={data.map((i) => i.flowProduceNo)}
            />
          )
        },
        footer({ layoutsNode }) {
          return h('div', [...layoutsNode])
        }
      }}
    </qyDialog>
  )
}
</script>

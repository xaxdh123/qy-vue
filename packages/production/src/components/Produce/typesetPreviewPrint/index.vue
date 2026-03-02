<template>
  <Button></Button>
</template>
<script setup lang="jsx">
import { ElButton, ElMessage } from 'element-plus'
import { useCol, useCreateInstance } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import { ProduceAPI } from '@/api/__generated__'
import to from 'await-to-js'
import TablePrint from '@/views/orders/list/print/index.vue'

const props = defineProps(['getData', 'callback'])

const printRef = ref()
const printLoading = ref(false)
const createInstance = useCreateInstance()

const Button = () => {
  return (
    <ElButton
      size='small'
      link
      onClick={() => {
        const data = props.getData()
        preview(data)
      }}
    >
      打印
    </ElButton>
  )
}

async function preview(data) {
  if (!data.length) return ElMessage.warning('请选择数据')
  const { destroy: d } = createInstance(
    <qyDialog
      fullscreen
      showFullscreen
      modelValue={true}
      confirmProps={computed(() => ({
        title: '打 印',
        loading: printLoading.value
      }))}
      onConfirm={() => {
        printRef.value.print((val) => (printLoading.value = val))
      }}
      onCancel={() => {
        d()
        props.callback()
      }}
    >
      {{
        default: () => {
          return (
            <div class="border border-solid border-gray-50">
              <TablePrint
                ref={(el) => (printRef.value = el)}
                normalArrangeNo={data}
              />
            </div>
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

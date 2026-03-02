<template>
  <Button></Button>
</template>
<script setup lang="jsx">
import { ElButton, ElMessage } from 'element-plus'
import { useCol, useCreateInstance } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import { ProduceAPI } from '@/api/__generated__'
import to from 'await-to-js'
import TablePrint from '@/views/produce/list/tablePrintLand2.vue'

const props = defineProps(['getData', 'callback'])

const printRef = ref()
const printLoading = ref(false)
const createInstance = useCreateInstance()

const Button = () => {
  return (
    <ElButton
      onClick={() => {
        const data = props.getData()
        preview(data)
      }}
    >
      旧订单预览/打印
    </ElButton>
  )
}

async function preview(data) {
  if (!data.length) return ElMessage.warning('请选择数据')
  const value = ref(true)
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
                ids={data.map((i) => i.flowProduceNo)}
                showCraftAttr={value.value}
              />
            </div>
          )
        },
        footer({ layoutsNode }) {
          return h('div', [
            <div class="inline-block mr-1">
              <span class="text-sm">递归工艺</span>
              <el-switch
                v-model={value.value}
                style="margin-left: 4px"
                inline-prompt
              />
            </div>,
            ...layoutsNode
          ])
        }
      }}
    </qyDialog>
  )

  async function handleConfirm(data) {
    let err, res
    ;[err, res] = await to(
      ProduceAPI.completePurchase(data.map((order) => order.flowProduceNo))
    )
    if (!err) {
      ElMessage.success('批量采购完成')
      d()
      props.callback?.()
    }
  }
}
</script>

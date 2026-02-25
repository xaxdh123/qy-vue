<template>
  <Button></Button>
</template>
<script setup lang="jsx">
import { ElMessage } from 'element-plus'
import { useCol, useCreateInstance } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import { ProduceAPI } from '@/api/__generated__'
import to from 'await-to-js'

const props = defineProps(['getData', 'callback'])
const createInstance = useCreateInstance()
const loading = ref(false)

const Button = () => {
  return (
    <ElButton
      type="primary"
      onClick={() => {
        const data = props.getData()
        batchCreateProduceOrder(data)
      }}
    >
      一键完成
    </ElButton>
  )
}

async function batchCreateProduceOrder(data) {
  if (!data.length) return ElMessage.warning('请选择数据')
  const { cols: completeCols } = useCol([
    {
      label: '三方订单号',
      prop: 'systemOrderNo',
      copy: true
    },
    {
      label: '设计图',
      width: 80,
      type: 'image',
      image: {
        formatter(data) {
          return data.map((i) => i.designImage)
        },
        size: 64,
        compressor: {
          w: 64,
          h: 64
        }
      },
      prop: 'designList'
    },
    {
      label: '货品名称[详情]',
      prop: 'productMain.flowProductName',
      render(h, { row }) {
        return (
          <ElButton
            link
            type="primary"
            onClick={() => handleProductDetail(row)}
          >
            {row.productMain.flowProductName}
          </ElButton>
        )
      }
    },
    {
      label: '大版号',
      prop: 'orderExtra.typesettingNo',
      width: 260
    },
    {
      label: '物流单号',
      prop: 'flowLogisticsNo',
      width: 260,
      type: 'edit-input'
    }
  ])
  const { destroy: d } = createInstance(
    <qyDialog
      modelValue={true}
      onConfirm={() => handleConfirm(data, d)}
      onCancel={() => d()}
      title="批量生产"
      confirmProps={computed(() => {
        return {
          title: '确认完成',
          loading: loading.value
        }
      })}
      width="1250px"
    >
      <ElTable data={data} border>
        <completeCols />
      </ElTable>
    </qyDialog>
  )

  async function handleConfirm(data, destroy) {
    loading.value = true
    let err, res
    ;[err, res] = await to(
      ProduceAPI.completeProduce(
        data.map((order) => ({
          produceFlowNo: order.flowProduceNo,
          flowLogisticsNo: order.flowLogisticsNo
        }))
      )
    )
    if (!err) {
      ElMessage.success('批量生产完成')
      d()
      props.callback?.()
    }
    loading.value = false
  }
}
</script>

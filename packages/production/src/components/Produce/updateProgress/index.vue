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
const custom = ref('')
const loading = ref(false)
const Button = () => {
  return (
    <ElButton
      type="primary"
      onClick={() => {
        const data = props.getData()
        updateProgress(data)
      }}
    >
      更新进度
    </ElButton>
  )
}

async function updateProgress(data) {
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
      width: 135,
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
      label: '工艺',
      prop: 'productMain.productSimpleCraft',
      width: 600,
      render(h, { row }) {
        return (
          <ElRadioGroup v-model={row.__selectCraft}>
            {row.productMain?.productSimpleCraft?.split(',').map((craft) => {
              return (
                <ElRadio border class="mr-1 mb-1" label={craft}>
                  {craft}
                </ElRadio>
              )
            })}
            <ElRadio border class="mr-1 mb-1" label="_custom">
              <ElInput
                placeholder="自定义进度"
                v-model={custom.value}
                size="small"
              />
            </ElRadio>
          </ElRadioGroup>
        )
      }
    },
    {
      label: '方式',
      prop: 'productMain.productSimpleCraft',
      width: 200,
      render(h, { row }) {
        return (
          <div>
            <ElRadioGroup v-model={row.__selectMethod}>
              {['自产', '外发'].map((method) => {
                return (
                  <ElRadio border class="mr-1 mb-1" label={method}>
                    {method}
                  </ElRadio>
                )
              })}
            </ElRadioGroup>
          </div>
        )
      }
    }
  ])
  data.forEach((i) => (i.__selectMethod = '自产'))
  const { destroy: d } = createInstance(
    <qyDialog
      modelValue={true}
      onConfirm={() => handleConfirm(data, d)}
      onCancel={() => d()}
      confirmProps={computed(() => {
        return {
          loading: loading.value
        }
      })}
      title="更新进度"
      width="1250px"
    >
      <ElTable data={data} border>
        <completeCols />
      </ElTable>
    </qyDialog>
  )

  async function handleConfirm(data, destroy) {
    loading.value = true
    const [err, res] = await to(
      ProduceAPI.updateFlowToErp(
        data.map((i) => {
          return {
            produceFlowNo: i.flowProduceNo,
            flowLastestProgressInfo:
              (i.__selectCraft === '_custom' ? custom.value : i.__selectCraft) +
              '-' +
              i.__selectMethod
          }
        })
      )
    )
    if (!err) {
      ElMessage.success('更新进度成功')
      d()
      props.callback?.()
    }
    loading.value = false
  }
}
</script>

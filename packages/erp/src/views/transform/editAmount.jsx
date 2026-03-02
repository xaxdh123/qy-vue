import { FlowAPI } from '@api/index'
import { useCol, useCreateInstance } from '@qiyin/hooks'
import to from 'await-to-js'
import {
  ElForm,
  ElFormItem,
  ElInput,
  ElMessage,
  ElMessageBox
} from 'element-plus'
// import { useRoute, useRouter } from 'vue-router'
// import QyDialog from '@lib/ludan/components/qyDialog'
import { amountFormatter } from '@qiyin/utils'
import uploadImage from '@qiyin/components/imageUpload/index.vue'

export function editPay(list, totalPay, createInstance) {
  let editPayData = ref()

  const { cols: colEdit } = useCol([
    {
      label: '生产大单号',
      prop: 'flowProduceNo'
    },
    {
      label: '货品名称',
      prop: 'flowProductName'
    },
    {
      label: '金额',
      prop: 'totalPay',
      width: 130,
      render(h, { row }) {
        return amountFormatter(editPayData.value)
      }
    },
    {
      label: '成本',
      prop: 'costCostAmount',
      type: 'edit-input',
      width: 130,
      formatter: (r, c, v) => amountFormatter(v)
    },
    {
      label: '附图',
      prop: 'amountImg',
      render(h, { row }) {
        return (
          <uploadImage
            class="ml-2 !w-[128px] !h-[128px]"
            modelValue={row?.amountImg}
            onSuccessUpload={(data) => {
              row.amountImg = data[0]?.url ? data[0]?.url : ''
            }}
          />
        )
      }
    }
  ])
  editPayData.value = amountFormatter(totalPay / 100)

  const { destroy } = createInstance(
    <QyDialog
      width="1000px"
      modelValue={true}
      show-fullscreen={false}
      title="修改金额"
      onCancel={() => destroy()}
      onConfirm={handleConfirm}
    >
      <div>
        <div class={'p-2 text-lg font-normal '}>
          三方订单号:{list[0]?.systemOrderNoInfo}
        </div>
        <div class={'flex w-full mb-2'}>
          <div class={'p-2 text-lg font-normal w-[150px]'}>修改总收款金额:</div>
          <div
            class={
              'text-gray px-2 w-[160px] h-[40px] leading-[40px]  bg-gray-100 border bottom-1'
            }
          >
            {totalPay ? amountFormatter(totalPay / 100) : null}
          </div>
          <el-input
            modelValue={editPayData.value}
            class="ml-2 w-[260px]"
            onUpdate:modelValue={(val) => {
              editPayData.value = val
            }}
          />
        </div>
        <el-table data={list} border height="400">
          <colEdit />
        </el-table>
      </div>
    </QyDialog>
  )

  async function handleConfirm() {
    if (!totalPay && editPayData.value === '0.00') {
      return ElMessage.warning('总金额不能为空')
    }
    let tag = list.some((val) => !val.amountImg || !val.costCostAmount)
    if (tag) {
      return ElMessage.warning('成本金额 | 附图不能为空')
    }
    const [err1, res1] = await to(
      FlowAPI.addCustomCostAmount(
        list.map((val) => ({
          amountImg: val.amountImg,
          costCostAmount: val.costCostAmount * 100,
          flowProduceNo: val.flowProduceNo,
          flowProductName: val.flowProductName,
          totalPay: editPayData.value * 100
        }))
      )
    )
    if (!err1) {
      ElMessage.success('修改成功')
      destroy()
    }
  }
}

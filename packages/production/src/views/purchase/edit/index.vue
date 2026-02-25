<template>
  <div v-loading="initLoading">
    <el-form label-width="100px">
      <div class="grid grid-cols-2 sm:grid-cols-1 gap-x-4 items-start">
        <form-items />
      </div>
    </el-form>
    <div>
      <el-table
        row-key="sourceName"
        class="[&_.el-table\_\_expanded-cell]:bg-gray-100"
        :data="detail.orderSubList"
        height="100%"
        border
      >
        <cols />
      </el-table>
    </div>
  </div>
</template>
<script setup lang="jsx" name="PurchaseOrderEdit">
import { ArrangeAPI } from '@/api/__generated__'
import { QiyinAPI } from '@/api/system'
import { useConfig } from '@/hooks'
import { useCol, useFormItem, useReload } from '@qiyin/hooks'
import { timeFormat, YYYYMMDD, amountFormatter } from '@qiyin/utils'
import to from 'await-to-js'
import { ElImage, ElMessage, ElButton } from 'element-plus'
import { render } from 'vue'
import { useBottomBar, useCreateInstance } from '@/hooks'
import QyDialog from '@qiyin/components/qyDialog'
import CompeletePurchase from '../compelete'
import afterSubmit from '@/hooks/afterSubmit'
import InputDetail from '@/views/flows/createPurchaseOrder/inputDetail.vue'
import { cloneDeep } from 'lodash-es'

const createInstance = useCreateInstance()
const detail = ref({})
const initLoading = ref(false)
const img = ref()
const updateLoading = ref(false)
const useSubmit = afterSubmit()
useBottomBar(
  (h) => {
    return (
      <div>
        <ElButton
          type="primary"
          loading={updateLoading.value}
          onClick={async () => {
            updateLoading.value = true
            const [err, res] = await to(
              ArrangeAPI.updatePurchase({
                producePurchaseNo: route.query.producePurchaseNo,
                ...modelForm,
                totalPlanAmount: modelForm.totalPlanAmount * 100,
                totalRealAmount: modelForm.totalRealAmount * 100,
                expressFee: modelForm.expressFee * 100,
                orderSubList: detail.value.orderSubList.map((i) => {
                  return {
                    ...i,
                    expressFee: i.expressFee * 100
                  }
                })
              })
            )
            if (!err) {
              ElMessage.success('操作成功')
              useSubmit({ to: 'Index' })
            }
            updateLoading.value = false
          }}
        >
          提交
        </ElButton>
      </div>
    )
  },
  { id: 'PurchaseOrderEdit' }
)

const props = defineProps({
  purchaseNo: String
})

const route = useRoute()

const { mapping, configs, getConfig } = useConfig(27)
const { formItems, modelForm } = useFormItem(
  computed(() => {
    return [
      {
        label: '采购单号',
        key: 'producePurchaseNo',
        props: {
          disabled: true
        }
      },
      {
        label: '创建人',
        key: 'createUserName',
        props: {
          disabled: true
        }
      },
      {
        label: '创建时间',
        key: 'createTime',
        props: {
          disabled: true
        }
      },
      {
        label: '预估交货时间',
        key: 'lastestPlanTime',
        type: 'date',
        props: {
          type: 'datetime'
        }
      },
      {
        label: '预估采购金额',
        key: 'totalPlanAmount'
      },
      {
        label: '实际采购金额',
        key: 'totalRealAmount'
      },
      {
        label: '采购人',
        key: 'purchaseUserName'
      },
      {
        label: '采购商',
        key: 'purchaseMerchantName'
      },
      {
        label: '文件',
        key: 'purchaseImage',
        render(h, { modelForm, Component }) {
          return (
            <div class={'flex w-full '}>
              {modelForm?.purchaseImage?.split(',').map((val) => (
                <div class="flex relative w-[80px]  h-[80px] flex-wrap mr-2">
                  <ElImage
                    class="w-full h-full"
                    src={val ? val : null}
                  ></ElImage>
                  <div class="flex absolute w-full h-full group">
                    <div
                      onClick={() => {
                        printDesign(val)
                      }}
                      class="bg-gray-800/40 cursor-pointer opacity-0 group-hover:opacity-80 hover:opacity-100 transition-all flex text-white text-base w-full items-center justify-center"
                    >
                      查看
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        }
      },
      {
        label: '备注',
        key: 'remark'
      }
    ]
  })
)

const { cols } = useCol(
  [
    {
      label: '材料名',
      prop: 'sourceName'
    },
    {
      label: '规格',
      prop: 'sourceSpec'
    },
    {
      label: '补料数量',
      prop: 'sourceInputNum'
    },
    {
      label: '预估费用',
      prop: 'planAmount',
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '单价',
      prop: 'sourceInputEachFee',
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '实际费用',
      prop: 'realAmount'
    },
    {
      label: '运费',
      prop: 'expressFee'
    },
    {
      label: '税点',
      prop: 'ratePoint'
    },
    {
      label: '到货时间',
      prop: 'planTime',
      formatter: timeFormat
    },
    {
      label: '操作',
      type: 'menu-horizontal',
      menus: [
        {
          label: '填写',
          function({ row }) {
            const cloned = cloneDeep({
              ...row,
              planAmount: row.planAmount / 100,
              sourceRealCount: row.sourceInputNum,
              sourceInputEachFee: row.sourceInputEachFee / 100
            })
            createInstance((destroy) => {
              return (
                <InputDetail
                  row={cloned}
                  open={true}
                  onConfirm={(modelForm) => {
                    for (let p in modelForm) {
                      row[p] = modelForm[p]
                    }
                    row.sourceInputNum = modelForm.sourceRealCount
                    row.planAmount = modelForm.planAmount * 100
                    row.sourceInputEachFee = modelForm.sourceInputEachFee * 100
                    updatePlanAmount()
                  }}
                />
              )
            })
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true
  }
)

function updatePlanAmount() {
  modelForm.totalPlanAmount = detail.value.orderSubList.reduce((acc, curr) => {
    return acc + +(curr.planAmount ?? 0) / 100 + +(curr.expressFee ?? 0) / 100
  }, 0)
}

async function uploadImage(opts) {
  const res = await QiyinAPI.upload(opts.file)
  img.value = res.urls
}

async function init() {
  initLoading.value = true
  await getConfig()
  const [err, res] = await to(
    ArrangeAPI.getPurchaseDetails({
      producePurchaseNo: route.query.producePurchaseNo
    })
  )
  if (!err) {
    res.data.orderSubList.forEach((item) => {
      item.expressFee = item.expressFee / 100
    })
    detail.value = res.data
    for (const key in modelForm) {
      modelForm[key] = ['lastestPlanTime', 'createTime'].includes(key)
        ? YYYYMMDD(res.data[key])
        : res.data[key]
    }
    modelForm.totalPlanAmount = res.data.totalPlanAmount / 100
    modelForm.totalRealAmount = res.data.totalRealAmount / 100
  }
  initLoading.value = false
}

function printDesign(i) {
  console.log(i)

  const { destroy } = createInstance(
    <QyDialog
      title="点击查看细节"
      show-fullscreen
      width="80vw"
      confirmProps={{ title: '打印' }}
      onConfirm={() => handlePrint()}
    >
      <img
        onClick={() => {
          const img = new Image()
          img.src = i
          const newWin = window.open('', '_blank')
          newWin.document.height = '100%'
          newWin.document.widget = '100%'
          newWin.document.body.append(img)
          newWin.document.close()
        }}
        class={`img-${i.designCode}-print max-h-[1080px] cursor-pointer`}
        src={i}
      />
    </QyDialog>
  )

  function handlePrint() {
    let de = document.querySelector(`.img-${i.designCode}-print`)

    const config = {
      imageTimeout: 60000,
      useCORS: true,
      width: de.offsetWidth,
      height: de.offsetHeight,
      scrollX: 0,
      scrollY: 0,
      x: 0,
      y: 0
    }
    html2canvas(de, config).then((canvas) => {
      let dataURL = canvas.toDataURL('image/png')
      printJs({
        printable: dataURL,
        style: '@page {size: A4; margin: 0.3cm;};',
        type: 'image'
      })
    })
  }
}

init()
useReload('producePurchaseNo', init)
</script>

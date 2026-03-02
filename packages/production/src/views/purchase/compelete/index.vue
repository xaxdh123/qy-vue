<template>
  <div v-loading="initLoading">
    <div class="text-center">
      <h3>上传采购图片</h3>
      <copy-img-upload
       ref="copyImg"
       :modelValue="img"
      ></copy-img-upload>
    </div>
    <div class="mt-4 purchaseOrderComplete">
      <el-table
        row-key="sourceName"
        class="[&_.el-table\_\_expanded-cell]:bg-gray-100"
        :data="detail.orderSubList"
        height="100%"
        default-expand-all
        border
      >
        <cols />
      </el-table>
    </div>
    <el-form label-width="100px" class="mt-4">
      <div class="grid grid-cols-2 gap-x-4 sm:grid-cols-1 items-start">
        <form-items />
      </div>
    </el-form>
  </div>
</template>
<script setup lang="jsx" name="PurchaseOrderCompelete">
import copyImgUpload from '@qiyin/components/CopyImgUpload'
import { ArrangeAPI } from '@/api/__generated__'
import { QiyinAPI } from '@/api/system'
import { useConfig } from '@/hooks'
import { SuccessFilled, WarningFilled } from '@element-plus/icons-vue'
import { useCol, useFormItem } from '@qiyin/hooks'
import { timeFormat, YYYYMMDD } from '@qiyin/utils'
import to from 'await-to-js'
import { ElIcon, ElMessage, ElSwitch } from 'element-plus'
import { toRefs } from 'vue'

const detail = ref({})
const initLoading = ref(false)
const img = ref([])
const copyImg = ref(null)
const props = defineProps({
  purchaseNo: String
})
defineExpose({
  submit() {
    return new Promise(async (resolve, reject) => {
      const list = detail.value.orderSubList.filter(
        (i) => i.ruku && !i.recvTime
      )
      if (!copyImg.value.fullPathList.length) {
        reject('必须上传采购图片')
        return
      }
      if (!list.length) {
        reject('至少入库一条数据')
        return
      }
      if (!detail.value.orderSubList.every((i) => i.realAmount)) {
        reject('金额不能为空')
        return
      }
      const [err, res] = await to(
        ArrangeAPI.completePurchase({
          producePurchaseNo: modelForm.producePurchaseNo,
          totalRealAmount: Math.round(modelForm.totalRealAmount * 100),
          orderSubList: list.map((i) => {
            return {
              ...i,
              realAmount: Math.round(i.realAmount * 100)
            }
          }),
          purchaseImage: copyImg.value.fullPathList.join(',')
        })
      )
      if (err) reject(err)
      else {
        resolve(res)
      }
    })
  }
})

const { mapping, configs, getConfig } = useConfig(27)
const emit = defineEmits(['load'])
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
        label: '采购单状态',
        key: 'curStatus',
        props: {
          disabled: true
        }
      },
      {
        label: '预估采购金额',
        key: 'totalPlanAmount',
        props: {
          disabled: true
        },
        render(h, { Component }) {
          return <Component formatter={(val) => (val / 100).toFixed(2)} />
        }
      },
      {
        label: '实际采购金额',
        key: 'totalRealAmount'
      },
      {
        label: '采购人',
        key: 'purchaseUserName',
        props: {
          disabled: true
        }
      },
      {
        label: '备注',
        key: 'remark',
        props: {
          type: 'textarea',
          rows: 4
        }
      }
    ]
  })
)

const { cols } = useCol(
  [
    {
      type: 'expand',
      render(h, { row }) {
        return (
          <div class="bg-white py-2 flex items-center pl-4">
            <div class="space-x-2 mr-4 h-[32px] flex items-center ">
              {row.ruku ? (
                <>
                  <ElIcon size={24} class="text-green-500">
                    <SuccessFilled />
                  </ElIcon>
                  <span class=" text-sm text-gray-400">到货信息: 已送达</span>
                </>
              ) : (
                <>
                  <ElIcon size={24} class="text-yellow-600">
                    <WarningFilled />
                  </ElIcon>
                  <span class=" text-sm text-gray-400">到货信息: 未送达</span>
                </>
              )}
            </div>
            {!row.ruku ? (
              <ElButton
                type="primary"
                disabled={row.recvTime}
                plain
                class=""
                onClick={() => (row.ruku = true)}
              >
                确认送达
              </ElButton>
            ) : (
              <ElButton
                disabled={row.recvTime}
                type="warning"
                plain
                class=""
                onClick={() => (row.ruku = false)}
              >
                取消送达
              </ElButton>
            )}
          </div>
        )
      }
    },
    {
      label: '材料名',
      prop: 'sourceName'
    },
    {
      label: '规格(mm)',
      prop: 'sourceSpec',
      type: 'edit-input',
      controlProps({ row }) {
        return {
          disabled: row.ruku
        }
      },
    },
    {
      label: '数量',
      width: 60,
      prop: 'sourceInputNum',
      type:'edit-input',
      controlProps({ row }) {
        return {
          disabled: row.ruku
        }
      },
    },
    {
      label: '实际费用',
      prop: 'realAmount',
      controlProps({ row }) {
        return {
          disabled: row.ruku
        }
      },
      type: 'edit-input',
      onInput({ row }) {
        modelForm.totalRealAmount = detail.value.orderSubList.reduce(
          (acc, cur) => {
            return acc + (+cur.realAmount ?? 0)
          },
          0
        )
      }
    }
  ],
  { align: 'center' }
)

async function uploadImage(opts) {
  const res = await QiyinAPI.upload(opts.file)
  img.value.push({
    name: res.fileNames,
    url: res.urls
  })
}

async function init() {
  initLoading.value = true
  await getConfig()
  const [err, res] = await to(
    ArrangeAPI.getPurchaseDetails({
      producePurchaseNo: props.purchaseNo
    })
  )
  if (!err) {
    res.data.orderSubList.forEach((i) => {
      i.realAmount = (i.planAmount / 100).toFixed(2)
      i.ruku = !!i.recvTime
    })
    detail.value = res.data
    emit('load', res.data)
    const mapping = {
      0: '未完成',
      1: '部分完成',
      2: '全部完成'
    }
    for (const key in modelForm) {
      modelForm[key] = ['lastestPlanTime', 'createTime'].includes(key)
        ? YYYYMMDD(res.data[key])
        : key === 'curStatus'
          ? mapping[res.data['curStatus']]
          : res.data[key]
    }
    modelForm.totalRealAmount = (res.data.totalPlanAmount / 100).toFixed(2)
  }
  initLoading.value = false
}

init()
</script>
<style lang="scss">
.purchaseOrderComplete {
  .el-table__cell {
    padding-left: 0 !important;
    padding-right: 0 !important;
    color: black !important;
    font-size: 12px !important;
    .cell {
      padding: 2px !important;
    }
  }
  .el-table .el-table__header-wrapper th,
  .el-table .el-table__fixed-header-wrapper th {
    height: auto !important;
    color: black !important;
  }
}
</style>

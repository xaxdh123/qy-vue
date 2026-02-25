<template>
    <div>
      <el-form
        ref="formRef"
        label-width="160px"
        v-bind="getFormProps()"
        class=""
      >
        <div class="grid grid-cols-3 xl:!grid-cols-2 sm:!grid-cols-1 gap-x-4 gap-y-1 items-start">
          <form-item v-for="(item, key) in modelForm" :key="key" :prop="key" />
        </div>
      </el-form>
      <div class="mt-10">
        <qy-table
            ref="tableRef"
            :data="prop.extraObj.logisticList"
            border
            tooltip-effect="dark"
            >
            <cols />
            </qy-table>
            
        </div>
        <div v-if="prop.extraObj.deliveryRequirement" class="mt-10">
            <div v-if="prop.extraObj.deliveryRequirement.deliveryPdfUrl">
                配送清单Pdf链接: {{ prop.extraObj.deliveryRequirement.deliveryPdfUrl }}
            </div>
            <div v-if="prop.extraObj.deliveryRequirement.receiveDesc">
                发货要求描述: {{ prop.extraObj.deliveryRequirement.receiveDesc }}
            </div>
        </div>
    </div>
  </template>
  
  <script setup lang="jsx">
import { amountFormatter } from '@qiyin/utils'
  import { deliveryDoorType, outPlatform, outWaybillType } from './subConfig.js'
  import to from 'await-to-js'
  import dayjs from 'dayjs'
  import { timeFormat } from '@qiyin/utils'
  import { useFormItem, useCreateInstance, useCol } from '@/hooks'
  const formRef = ref(null)
  const createInstance = useCreateInstance()
  const prop = defineProps({
    extraObj: {
      type: Object,
      default: () => ({})
    }
  })
  const { cols } = useCol(
  [
    {
      label: '物流名称',
      prop: 'logisticName'
    },
    {
      label: '物流编码',
      prop: 'logisticCode'
    },
    {
      label: '物流单号',
      prop: 'logisticNo'
    },
    ]
)
  const formList = ref([
    {
      label: '达人名称/官方主播名称',
      key: 'authorName',
      type: 'string',
      props: {
        disabled: true
      },
      value: prop.extraObj.authorName,
    },
    {
      label: '消费者交易单号',
      key: 'tcOrderId',
      type: 'string',
      props: {
        disabled: true
      },
      value: prop.extraObj.tcOrderId,
    },
    {
      label: '代发商家编码',
      key: 'dsUserCode',
      type: 'string',
      props: {
        disabled: true
      },
      value: prop.extraObj.tcOrderId,
    },
    {
      label: '代发商家名称',
      key: 'dsUserName',
      type: 'string',
      props: {
        disabled: true
      },
      value: prop.extraObj.dsUserName,
    },
    {
      label: '送货上门服务类型',
      key: 'deliveryDoorType', 
      type: 'select',
      props: {
        disabled: true
      },
      value: prop.extraObj.deliveryDoorType,
        options: computed(() => {
        return deliveryDoorType
        }),
    },
    {
      label: '分销平台',
      key: 'outPlatform',
      type: 'select',
      props: {
        disabled: true
      },
      value: prop.extraObj.outPlatform,
        options: computed(() => {
        return outPlatform
        }),
      value: prop.extraObj.outPlatform,
    },
    {
      label: '分销面单平台',
      key: 'outWaybillType',
      type: 'select',
      props: {
        disabled: true
      },
      value: prop.extraObj.outWaybillType,
        options: computed(() => {
        return outWaybillType
        }),
      value: prop.extraObj.outWaybillType,
    },
  
    {
      label: '支付方式',
      key: 'payType',
      type: 'string',
      props: {
        disabled: true
      },
      value: prop.extraObj.payType,
    },
    {
      label: '物流服务标签',
      key: 'logisticsServiceMsg',
      type: 'string',
      props: {
        disabled: true
      },
      value: prop.extraObj.logisticsServiceMsg,
    },
    {
      label: '物流服务属性',
      key: 'logisticsServicePros',
      type: 'string',
      props: {
        disabled: true
      },
      value: prop.extraObj.logisticsServicePros,
    },
    {
      label: '使用政府补贴',
      key: 'useGovSubsidy',
      type: 'string',
      props: {
        disabled: true
      },
      value: prop.extraObj.useGovSubsidy,
      render(h, { row }) {
        return (
          <div>
            {
                prop.extraObj.useGovSubsidy == 1 ? '是':'否'
            }
          </div>
        )
      }
    },
    {
      label: '政府补贴金额',
      key: 'govSubsidyAmount',
      type: 'string',
      formatter: (r, c, v) => amountFormatter(v / 100),
      props: {
        disabled: true
      },
      value: prop.extraObj.govSubsidyAmount,
    },
    {
      label: '是否需要绑定SN码',
      key: 'needBindSnCode',
      type: 'string',
      props: {
        disabled: true
      },
      value: prop.extraObj.needBindSnCode,
      render(h, { row }) {
        return (
          <div>
            {
                prop.extraObj.needBindSnCode == 1 ? '是':'否'
            }
          </div>
        )
      }
    },
    {
      label: '是否需要上传SN码',
      key: 'needUploadSnCode',
      type: 'string',
      props: {
        disabled: true
      },
      value: prop.extraObj.needUploadSnCode,
      render(h, { row }) {
        return (
          <div>
            {
                prop.extraObj.needUploadSnCode == 1 ? '是':'否'
            }
          </div>
        )
      }
    },
    {
      label: '预计审核时间（目前仅拼多多）',
      key: 'estReviewTime',
      type: 'string',
      props: {
        disabled: true
      },
      value: prop.extraObj.estReviewTime,
      value: prop.extraObj.estReviewTime? dayjs(new Date(prop.extraObj.estReviewTime)).format('YYYY-MM-DD HH:mm:ss'):'',
    },
    {
      label: '贺卡落款（目前仅微信小店）',
      key: 'giverName',
      type: 'string',
      props: {
        disabled: true
      },
      value: prop.extraObj.tcOrderId,
    },
    {
      label: '贺卡称谓（目前仅微信小店）',
      key: 'receiverName',
      type: 'string',
      props: {
        disabled: true
      },
      value: prop.extraObj.tcOrderId,
    },
    {
      label: '贺卡内容',
      key: 'greetingMessage',
      type: 'string',
      props: {
        disabled: true
      },
      value: prop.extraObj.tcOrderId,
    },
  ])
  const { modelForm, formItems, formItem, getFormProps } = useFormItem(
    formList.value
  )
  defineExpose({
    modelForm: async () => {
      let x = await formRef.value?.validate()
      return modelForm
    }
  })
  </script>
  
  <style scoped></style>
  
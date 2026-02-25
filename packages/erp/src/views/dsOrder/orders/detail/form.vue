<template>
  <el-form ref="formRef" label-width="110px" v-bind="getFormProps()">
    <div class="text-right">
      <ElButton class="w-3/12 ml-auto mb-2" type="primary" @click="smartParse">
        智能识别地址
      </ElButton>
    </div>
    <div
      class="grid grid-cols-3 lg:grid-cols-2 sm:grid-cols-1 gap-x-10 lg:gap-x-0 gap-y-2 sm:gap-y-0 items-start"
    >
      <form-item
        v-for="(item, key) in modelForm"
        :key="key"
        :prop="key"
        :class="
          key === 'productSimpleCraft' || key === 'flowRecvArea'
            ? 'row-span-2'
            : key === 'flowProductRemark'
              ? 'col-span-2 sm:col-span-1 row-span-2'
              : ''
        "
      />
    </div>
  </el-form>
</template>

<script setup lang="jsx">
import { GlobalAPI } from '@api/index'
import to from 'await-to-js'
import { useFormItem, useCreateInstance } from '@/hooks'
import dayjs from 'dayjs'
import qyDialog from '@qiyin/components/qyDialog'
import { emitter } from './mitt'
import materialremark from '@qiyin/components/remarkImage/index.vue'
import {
  ElAutocomplete,
  ElButton,
  ElInput,
  ElAlert,
  ElSelect,
  ElOption,
  ElMessage
} from 'element-plus'
import { addressParse } from '@qiyin/utils'
import { parseRemarkText } from '@qiyin/components/remarkImage'

const flagsFixed = ref([])
const flagsType = ref([])
const props = defineProps({
  data: {
    type: Object,
    default: () => ({})
  }
})
const createInstance = useCreateInstance()
const { isEdit, isDetail } = inject('pageState')

const order = ref()
const prod = ref()

const formRef = ref(null)
const formList = ref([
  {
    label: '订单编号',
    key: 'systemOrderNoInfo',
    type: 'string',
    props: {
      disabled: true
    },
    value: props.data.systemOrderNoInfo,
    rules: [
      {
        required: true,
        message: '请输入订单编号',
        trigger: 'change'
      }
    ]
  },
  {
    label: '大货类型',
    key: 'flowMarkList',
    type: 'select',
    value: props.data.flowMarkList,
    // value: props.data.flowMarkList,
    // options: computed(() => {
    //   return flagsFixed.value.map((i) => ({
    //     label: i.globalValue,
    //     value: i.globalKey
    //   }))
    // }),
    render(h, { row }) {
      return (
        <div class="flex">
          <ElSelect
            class="mr-2"
            modelValue={prod.value}
            placeholder="打样/大货"
            disabled={isDetail.value}
            onUpdate:modelValue={(val) => {
              prod.value = val
              getMark()
            }}
          >
            {flagsFixed.value.map((i) => (
              <ElOption
                key={i.globalKey}
                label={i.globalValue}
                value={i.globalKey}
              ></ElOption>
            ))}
          </ElSelect>
          <ElSelect
            modelValue={order.value}
            placeholder="新单/返单/..."
            disabled={isDetail.value}
            onUpdate:modelValue={(val) => {
              order.value = val
              getMark()
            }}
          >
            {flagsType.value.map((i) => (
              <ElOption
                key={i.globalKey}
                label={i.globalValue}
                value={i.globalKey}
              ></ElOption>
            ))}
          </ElSelect>
        </div>
      )
    },
    rules: [
      {
        asyncValidator: (rule, value) => {
          return new Promise((resolve, reject) => {
            if (!prod.value || !order.value) {
              reject('选择必选标志') // reject with error message
            } else {
              resolve()
            }
          })
        },
        required: true,
        message: '请选择大货类型',
        trigger: 'change'
      }
    ]
  },
  {
    label: '收件人姓名',
    value: props.data.flowRecvName,
    key: 'flowRecvName',
    type: 'string',
    props: {
      disabled: isDetail.value
    }
  },
  {
    label: '物流信息',
    value: props.data.flowLogisticsInfo,
    key: 'flowLogisticsInfo',
    type: 'string',
    props: {
      disabled: isDetail.value
    }
  },
  {
    label: '店铺名称',
    key: 'flowStoreName',
    type: 'string',
    value: props.data.flowStoreName,
    rules: [
      {
        required: true,
        message: '请输入店铺名称',
        trigger: 'change'
      }
    ],
    props: {
      disabled: isDetail.value
    }
  },
  {
    label: '收件人电话',
    value: props.data.flowRecvPhone,
    key: 'flowRecvPhone',
    type: 'string',
    props: {
      disabled: isDetail.value
    }
  },
  {
    label: '物流单号',
    value: props.data.flowLogisticsNo,
    key: 'flowLogisticsNo',
    type: 'string',
    props: {
      disabled: isDetail.value
    }
  },
  {
    label: '客户旺旺',
    value: props.data.flowTbName,
    key: 'flowTbName',
    type: 'string',
    props: {
      disabled: isDetail.value
    }
  },
  {
    label: '收货省市区',
    value: props.data.flowRecvAddress,
    key: 'flowRecvAddress',
    type: 'string',
    props: {
      disabled: isDetail.value
    }
  },
  {
    label: '预估发货时间',
    key: 'orderPlanCompleteTime',
    type: 'date',
    value: props.data.orderPlanCompleteTime,
    props: {
      type: 'datetime'
    },
    props: {
      disabled: isDetail.value
    }
  },
  {
    label: '跟单员',
    value: props.data.thirdUserNick,
    key: 'thirdUserNick',
    type: 'string',
    props: {
      disabled: isDetail.value
    }
  },
  {
    label: '收货详细地址',
    value: props.data.flowRecvArea,
    key: 'flowRecvArea',
    type: 'string',
    props: {
      disabled: isDetail.value,
      type: 'textarea',
      rows: 4
    }
  },
  {
    label: '创建用户',
    key: 'flowCreateUserName',
    value: props.data.flowCreateUserName,
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '创建时间',
    key: 'createTime',
    value: dayjs(new Date(props.data.createTime)).format('YYYY-MM-DD HH:mm:ss'),
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '货品编号',
    key: 'flowProductCode',
    value: props.data.flowProductCode,
    type: 'string',
    props: {
      disabled: isDetail.value
    }
  },

  {
    label: '货品分类',
    key: 'flowProductCate',
    value: props.data.flowProductCate,
    type: 'string',
    props: {
      disabled: isDetail.value
    }
  },

  {
    label: '货品名称',
    key: 'flowProductName',
    value: props.data.flowProductName,
    type: 'string',
    props: {
      disabled: isDetail.value
    }
  },

  {
    label: '货品数量',
    key: 'productRealNum',
    value: props.data.productRealNum,
    type: 'string',
    props: {
      disabled: isDetail.value
    }
  },
  {
    label: '货品基础信息',
    key: 'productSimpleInfo',
    value: props.data.productSimpleInfo,
    type: 'string',
    props: {
      disabled: isDetail.value
    }
  },

  {
    label: '货品材质信息',
    key: 'productSimpleMaterial',
    value: props.data.productSimpleMaterial,
    type: 'string',
    props: {
      disabled: isDetail.value
    }
  },

  {
    label: '货品工艺信息',
    key: 'productSimpleCraft',
    value: props.data.productSimpleCraft,
    type: 'string',
    props: {
      disabled: isDetail.value,
      type: 'textarea',
      rows: 4
    }
  },

  {
    label: '货品备注',
    key: 'flowProductRemark',
    value: props.data.flowProductRemark,
    type: 'imageInput',
    props: {
      disabled: isDetail.value,
      type: 'textarea',
      rows: 4
    }
  },
  {
    label: '样品信息',
    key: 'flowSampleInfo',
    type: 'imageInput',
    value: props.data.flowSampleInfo,
    rules: [
      {
        required: true,
        message: '请输入样品信息',
        trigger: 'change'
      }
    ],
    props: {
      disabled: isDetail.value,
      type: 'textarea',
      rows: 3
    }
  },
  {
    label: '快递信息',
    key: 'isPostage',
    type: 'imageInput',
    value: props.data.isPostage,
    rules: [
      {
        required: true,
        message: '请输入快递信息',
        trigger: 'change'
      }
    ],
    props: {
      disabled: isDetail.value,
      type: 'textarea',
      rows: 3
    }
  },
  {
    label: '付款方式',
    key: 'payType',
    type: 'string',
    value: props.data.payType,
    rules: [
      {
        required: true,
        message: '请输入付款方式',
        trigger: 'change'
      }
    ],
    props: {
      disabled: isDetail.value,
      type: 'textarea',
      rows: 3
    }
  }
])

const { modelForm, formItems, formItem, getFormProps } = useFormItem(
  formList.value
)

function getMark() {
  modelForm.flowMarkList = prod.value + ',' + order.value
}

emitter.on('change-basic', (data) => {
  for (const key in data) {
    if (data[key] !== undefined) {
      modelForm[key] = data[key]
    }
  }
})

function smartParse() {
  const address = ref('')
  const btnLoading = ref(false)
  const { destroy } = createInstance(
    <qyDialog
      width={600}
      modelValue={true}
      show-fullscreen={false}
      title="地址智能识别"
      confirmProps={computed(() => ({
        loading: btnLoading.value
      }))}
      onCancel={() => destroy()}
      onConfirm={async () => {
        btnLoading.value = true
        await handleConfirm()
        btnLoading.value = false
      }}
    >
      <div class="rounded bg-gray-100 text-gray-400 text-xs px-4 py-3 text-center">
        地址、姓名、电话、邮编用空格分开
      </div>
      <ElInput
        class="mt-2"
        type="textarea"
        rows={6}
        v-model={address.value}
      ></ElInput>
    </qyDialog>
  )

  async function handleConfirm() {
    const [
      err,
      {
        data: { express_extract: val }
      }
    ] = await to(addressParse(address.value))
    if (err) {
      return ElMessage.error('地址解析错误')
    }
    modelForm.flowRecvAddress = `${val.prov ?? ''}${val.city ?? ''}${val.district ?? ''}${val.town ?? ''}`
    modelForm.flowRecvArea = `${val.addr_info ?? ''}`
    modelForm.flowRecvName = `${val.per ?? ''}`
    modelForm.flowRecvPhone = `${val.tel ?? ''}`
    destroy()
  }
}
async function init() {
  let [err, res] = await to(GlobalAPI.getConfig({ num: 4 }))
  let [err2, res2] = await to(GlobalAPI.getConfig({ num: 29 }))
  flagsFixed.value = res.data
  flagsType.value = res2.data

  prod.value = props.data.flowMarkList.split(',')[0]
  order.value = props.data.flowMarkList.split(',')[1]
}

init()

defineExpose({
  valid: () => formRef.value.validate(),
  getForm: () => modelForm,
  getLabel: () => formList.value
})
</script>

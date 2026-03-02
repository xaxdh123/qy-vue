<template>
  <qyDialog
    :model-value="props.open"
    width="600"
    :title="props.data ? '编辑' : '新增'"
    destroy-on-close
    draggable
    @confirm="confirmData"
    @cancel="emit('close')"
  >
    <el-form ref="formRef" label-width="80px" v-bind="getFormProps()">
      <formItems />
    </el-form>
  </qyDialog>
</template>
<script setup lang="jsx">
import qyDialog from '@qiyin/components/qyDialog'
import { useFormItem } from '@qiyin/hooks'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  data: {
    type: Object,
    default: null
  },
  storeList: {
    type: Array,
    default: []
  }
})
const formData = ref({})
const formRef = ref(null)
const emit = defineEmits(['close', 'save'])
const confirmData = async() => {

    let valid = await formRef.value.validate()
    console.log(valid)
  if (!valid) {
    return
  }
  emit('save', modelForm)
}
const init = () => {
  if (props.data) {
    Object.assign(modelForm, props.data)
    modelForm.regularExpenses = modelForm.regularExpenses / 100
    modelForm.promotionFee = modelForm.promotionFee / 100
    modelForm.dingtalkReimbursement = modelForm.dingtalkReimbursement / 100
    modelForm.employeeSalary = modelForm.employeeSalary / 100
    modelForm.operationSalary = modelForm.operationSalary / 100
    modelForm.expressFee = modelForm.expressFee / 100
    modelForm.sharedCosts = modelForm.sharedCosts / 100
  }
}

const { formItems, modelForm, getFormProps, formItem } = useFormItem([
  {
    label: '店铺',
    key: 'shopId',
    type: 'select',
    render(h, { row }) {
      return (
        <el-select
          v-model={modelForm.shopId}
          placeholder="请选择店铺"
   
          clearable
          filterable
    
          style="width: 100%"
        >
          {props.storeList .map((item) => (
            <el-option
              key={item.id}
              label={item.shopName}
              value={item.id}
            />
          ))}
        </el-select>
      )
    },
    rules: [
      {
        required: true,
        message: '请选择店铺',
        trigger: 'change'
      }
    ]
  },

  {
    label: '常规费用',
    type: 'number',
    key: 'regularExpenses',
    rules: [
      {
        required: true,
        message: '请输入常规费用',
        trigger: 'blur'
      }
    ]
  },
  {
    label: '推广费用',
    type: 'number',
    key: 'promotionFee',
    rules: [
      {
        required: true,
        message: '请输入推广费用',
        trigger: 'blur'
      }
    ]
  },
  {
    label: '钉钉报销',
    type: 'number',
    key: 'dingtalkReimbursement',
    rules: [
      {
        required: true,
        message: '请输入常规费用',
        trigger: 'blur'
      }
    ]
  },
  {
    label: '员工工资',
    type: 'number',
    key: 'employeeSalary',
    rules: [
      {
        required: true,
        message: '请输入员工工资',
        trigger: 'blur'
      }
    ]
  },
  {
    label: '运营费用',
    type: 'number',
    key: 'operationSalary',
    rules: [
      {
        required: true,
        message: '请输入运营费用',
        trigger: 'blur'
      }
    ]
  },

  {
    label: '快递费',
    type: 'number',
    key: 'expressFee',
    rules: [
      {
        required: true,
        message: '请输入快递费',
        trigger: 'blur'
      }
    ]
  },
  {
    label: '分摊成本',
    type: 'number',
    key: 'sharedCosts',
    rules: [
      {
        required: true,
        message: '请输入分摊成本',
        trigger: 'blur'
      }
    ]
  },
  {
    label: '记录日期',

    key: 'recordDate',

    render(h, { row }) {
      return (
        <div class="w-full">
          <elDatePicker
            v-model={modelForm.recordDate}
            type="date"
            placeholder="请选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </div>
      )
    },
    rules: [
      {
        required: true,
        message: '请选择日期',
        trigger: 'change'
      }
    ]
  }
])
init()
</script>

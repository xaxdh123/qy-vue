<template>
  <div>
    <el-form
      v-bind="getFormProps()"
      ref="formRef"
      class="[&_.el-form-item\_\_label]:!mb-0"
      label-position="top"
    >
      <div class="w-full">
        <div class="h-[84vh] w-[640px] mx-auto flex flex-col justify-between">
          <div>
            <div class="text-center text-[20px]">添加发票</div>
            <div class="grid gap-x-1 grid-cols-2 mt-2 border-container p-2">
              <formItems></formItems>
            </div>
          </div>
          <div class="w-full flex justify-end">
            <el-button plain @click="resetHandle">清空</el-button>
            <el-button type="primary" @click="submitHandle">提交</el-button>
          </div>
        </div>
      </div>
    </el-form>
  </div>
</template>

<script setup name="AddInvoice" lang="jsx">
import { useRouter } from 'vue-router'
import { ShopAPI } from '@api/index'
import to from 'await-to-js'
import { useFormItem, useSyncQueryParams } from '@qiyin/hooks'
import { computed, ref } from 'vue'
import { InvoiceAPI } from '@api/index'
import { getToken, setToken } from '@qiyin/frame/utils/auth'
import { parseTime } from '@/utils/ruoyi'
import { Message } from '@element-plus/icons-vue'


const queryParams = reactive({
  orderNo: ''
})
useSyncQueryParams(queryParams)
const formRef = ref()
const Token = ref(getToken() ? true : false)
const { modelForm, formItems, formItem, getFormProps, reset } = useFormItem(
  [
    {
      label: '订单编号',
      key: 'orderNo',
      type: 'string',
      rules: [
        {
        //   asyncValidator: (rule, value) => {
        //     return new Promise((resolve, reject) => {
        //       if (!value) {
        //         reject('请输入订单编号') // reject with error message
        //       } else {
        //         resolve()
        //       }
        //     })
        //   },
          required: true,
          message: '请输入订单编号',
          trigger: 'change'
        }
      ]
    },
    {
      label: '店铺名称',
      key: 'shopName',
      type: 'string',
      rules: [
        {
      
          required: true,
          message: '请输入店铺名称',
          trigger: 'change'
        }
      ]
    },
    {
      label: '昵称',
      key: 'nickName',
      type: 'string',
      props: {},
      rules: [
        {
      
          required: true,
          message: '请输入昵称',
          trigger: 'change'
        }
      ]
    },
    {
      label: '发票类型',
      key: 'invoiceType',
      type: 'string',
      props: {},
      rules: [
        {
      
          required: true,
          message: '请输入发票类型',
          trigger: 'change'
        }
      ]
    },
    {
      label: '购买方名称',
      key: 'buyerName',
      type: 'string',
      props: {},
      rules: [
        {
      
          required: true,
          message: '请输入购买方名称',
          trigger: 'change'
        }
      ]
    },
    {
      label: '购买方纳税人识别号',
      key: 'buyerTaxNo',
      type: 'string',
      props: {},
      rules: [
        {
      
          required: true,
          message: '请输入购买方纳税人识别号',
          trigger: 'change'
        }
      ]
    },
    {
      label: '购买方地址',
      key: 'buyerAddress',
      type: 'string',
      props: {},
      rules: [
        {
      
          required: true,
          message: '请输入购买方地址',
          trigger: 'change'
        }
      ]
    },
    {
      label: '购买方电话',
      key: 'buyerPhone',
      type: 'string',
      props: {},
      rules: [
        {
      
          required: true,
          message: '请输入购买方电话',
          trigger: 'change'
        }
      ]
    },
    {
      label: '购买方开户银行',
      key: 'buyerBankName',
      type: 'string',
      props: {},
      rules: [
        {
      
          required: true,
          message: '请输入购买方开户银行',
          trigger: 'change'
        }
      ]
    },
    {
      label: '购买方邮箱',
      key: 'buyerEmail',
      type: 'string',
      props: {},
      rules: [
        {
      
          required: true,
          message: '请输入购买方邮箱',
          trigger: 'change'
        }
      ]
    },
    {
      label: '品名',
      key: 'itemName',
      type: 'string',
      props: {},
      rules: [
        {
      
          required: true,
          message: '请输入品名',
          trigger: 'change'
        }
      ]
    },
    {
      label: '数量',
      key: 'quantity',
      type: 'string',
      props: {},
      rules: [
        {
      
          required: true,
          message: '请输入数量',
          trigger: 'change'
        }
      ]
    },
    {
      label: '金额',
      key: 'amount',
      type: 'string',
      props: {},
      rules: [
        {
      
          required: true,
          message: '请输入金额',
          trigger: 'change'
        }
      ]
    },
    {
      label: '开票税盘信息',
      key: 'taxDiskInfo',
      type: 'string',
      props: {},
      rules: [
        {
      
          required: true,
          message: '请输入开票税盘信息',
          trigger: 'change'
        }
      ]
    },
    {
      label: '开票日期',
      key: 'invoiceDate',
      type: 'date',
      props: {},
      rules: [
        {
      
          required: true,
          message: '请选择开票日期',
          trigger: 'change'
        }
      ]
    },
    {
      label: '开票编号',
      key: 'invoiceNo',
      type: 'string',
      props: {},
      rules: [
        {
      
          required: true,
          message: '请输入开票编号',
          trigger: 'change'
        }
      ]
    },
    {
      label: '备注',
      key: 'remark',
      type: 'string',
      props: {
        type: 'textarea'
      }
    }
  ]
)
async function submitHandle() {
  await formRef.value.validate()
  const [err, res] = await to(InvoiceAPI.saveData({ dataList: [{
    ...modelForm,
    invoiceDate: parseTime(modelForm.invoiceDate, '{y}-{m}-{d}')
  }] }))
  if(!err) {
    ElMessage.success('新增成功')
  }
}
async function init() {
  if (queryParams.orderNo) {
    modelForm.orderNo = queryParams.orderNo
  }
}
function resetHandle() {
  formRef.value.resetFields()
  if (queryParams.orderNo) {
    modelForm.orderNo = queryParams.orderNo
  }
}
init()
</script>
<style scoped>
.border-container {
  border: 2px solid #f5f5f5;
  border-radius: 10px;
  background: #fff;
}
</style>

<template>
  <div>
    <div class="w-full">
      <div class="h-[84vh] mx-auto">
        <div class="ml-4 md:!ml-0">
          <el-descriptions
            class="mt-2"
            title="订单信息:"
            :column="3"
            :size="'default'"
            border
          />
          <el-form
            class="grid grid-cols-3 md:grid-cols-2 gap-x-1 mx-1 [&_.el-form-item\_\_content]:!items-start"
            label-width="78px"
            v-bind="getFormProps()"
          >
            <formItem prop="refOid" />
            <formItem prop="posName" />
            <formItem prop="openBuyerNick" />
            <formItem prop="createTime" />
            <formItem prop="address" class="col-span-2" />
          </el-form>
          <el-descriptions
            title="收款信息:"
            :column="3"
            :size="'default'"
            direction="vertical"
            border
          />

          <el-form
            class="grid grid-cols-3 md:grid-cols-2 gap-x-1 mx-1 [&_.el-form-item\_\_content]:!items-start"
            label-width="78px"
            v-bind="getFormProps()"
          >
            <formItem prop="account" />
            <formItem prop="payType" />
            <formItem prop="typeDesc" />
            <formItem prop="otherReason" />
            <formItem prop="accountImg" class="col-span-2" />
          </el-form>
          <el-descriptions
            title="金额信息:"
            :column="3"
            :size="'default'"
            direction="vertical"
            border
          />
          <el-form
            class="grid grid-cols-3 md:grid-cols-2 gap-x-1 mx-1 [&_.el-form-item\_\_content]:!items-start"
            label-width="78px"
            v-bind="getFormProps()"
          >
            <formItem prop="total" />
            <formItem prop="erpOrderTotalPay" />
            <formItem prop="erpOrderNotPay" />
            <formItem prop="erpOrderPayTax" />
            <formItem prop="erpOrderOtherFee" />
            <formItem prop="erpOrderRushFee" />
          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup name="AddFinancial" lang="jsx">
import { useRouter } from 'vue-router'
import to from 'await-to-js'
import { useFormItem, useSyncQueryParams, useBottomBar } from '@qiyin/hooks'
import { computed, ref } from 'vue'
import { InvoiceAPI, FlowAPI, S3API } from '@api/index'
import { getToken, setToken } from '@qiyin/frame/utils/auth'
import { parseTime } from '@/utils/ruoyi'
import CopyImgUpload from '@qiyin/components/CopyImgUpload'
import { Message } from '@element-plus/icons-vue'

const queryParams = reactive({
  orderNo: ''
})
useSyncQueryParams(queryParams)
const imgs = ref([])
const patImgRef = ref(null)
const Token = ref(getToken() ? true : false)
const formRef = ref()
const orderInfo = ref({})
useBottomBar(
  (h) => {
    return (
      <div>
        <ElButton type="primary" plain onClick={restHandle}>
          重置
        </ElButton>
        <ElButton type="primary" onClick={submitHandle}>
          提交
        </ElButton>
      </div>
    )
  },
)
const { modelForm, formItems, formItem, getFormProps, reset } = useFormItem([
  {
    label: '订单号',
    key: 'refOid',
    type: 'string',
    render(h, { modelForm }) {
        return (
        <el-input
          v-model={modelForm.refOid}
          placeholder="请输入订单号"
          class="w-full"
        >
          {{
            append: () => (
              <el-button type="primary" onClick={() => {
                // 支持后续扩展：如拉单、校验等
                // 此处可替换为 props.onSearch?.() 或 emit
              }}>
                查询
              </el-button>
            )
          }}
        </el-input>
        )
      },
  },
  {
    label: '店铺',
    key: 'posName',
    type: 'string',
    props: {
      // disabled: true,
      type: 'textarea',
      class: '[&_.el-textarea\_\_inner]: !text-[12px]'
    }
  },
  {
    label: '客户旺旺',
    key: 'openBuyerNick',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '地址',
    key: 'address',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '创建时间',
    key: 'createTime',
    type: 'string',
    props: {
      disabled: true
    }
  },

  {
    label: '收款账号',
    key: 'account',
    type: 'string',
    rules: [
      {
        required: true,
        message: '请输入订单编号',
        trigger: 'change'
      }
    ]
  },
  {
    label: '付款类型',
    key: 'payType',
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
    label: '类型描述',
    key: 'typeDesc',
    type: 'string',
    props: {},
    rules: [
      {
        required: true,
        message: '请输入类型描述',
        trigger: 'change'
      }
    ]
  },
  {
    label: '收款凭证',
    key: 'accountImg',
    type: 'string',
    render() {
      return (
        <div>
          <CopyImgUpload
            size="80px"
            multiple={false}
            modelValue={imgs.value}
            ref={(el) => {
              patImgRef.value = el
            }}
          />
        </div>
      )
    }
  },
  {
    label: '其他原因',
    key: 'otherReason',
    type: 'string',
    props: {},
    rules: [
      {
        required: true,
        message: '请输入其他原因',
        trigger: 'change'
      }
    ]
  },
  {
    label: '总额',
    key: 'total',
    type: 'string'
  },
  {
    label: '实收',
    key: 'erpOrderTotalPay',
    type: 'string',
    rules: [
      {
        required: true,
        message: '请输入实收',
        trigger: 'change'
      }
    ]
  },
  {
    label: '未收',
    key: 'erpOrderNotPay',
    type: 'string',
    props: {},
    rules: [
      {
        required: true,
        message: '请输入未收',
        trigger: 'change'
      }
    ]
  },
  {
    label: '税费',
    key: 'erpOrderPayTax',
    type: 'string',
    rules: [
      {
        required: true,
        message: '请输入税费',
        trigger: 'change'
      }
    ]
  },
  {
    label: '其他金额',
    key: 'erpOrderOtherFee',
    type: 'string',
    rules: [
      {
        required: true,
        message: '请输入其他金额',
        trigger: 'change'
      }
    ]
  },
  {
    label: '加急金额',
    key: 'erpOrderRushFee',
    type: 'string',
    props: {},
    rules: [
      {
        required: true,
        message: '请输入加急金额',
        trigger: 'change'
      }
    ]
  }
])
async function getOrderDetail() {
  const [err, res] = await to(
    S3API.getS3OrderList({
      page: 1,
      pageSize: 20,
      refOid: modelForm.orderNo
    })
  )
  if (!err) {
    let detail = res.data.records?.[0]
    console.log({ detail })
    orderInfo.value = detail
    modelForm.refOid = detail.refOid
    modelForm.posName = detail.posName
    modelForm.openBuyerNick = detail.openBuyerNick
    modelForm.createTime = parseTime(detail.createTime, '{y}-{m}-{d}')
    modelForm.address = `${detail.receiverState ?? ''}${
      detail.receiverCity ?? ''
    }${detail.receiverDistrict ?? ''}`
  }
}
async function restHandle(params) {
  
}
async function submitHandle() {
  console.log('进行 数据 提交')
  return
  await formRef.value.validate()
  const [err, res] = await to(
    InvoiceAPI.saveData({
      dataList: [
        {
          ...modelForm,
          invoiceDate: parseTime(modelForm.invoiceDate, '{y}-{m}-{d}')
        }
      ]
    })
  )
  if (!err) {
    ElMessage.success('新增成功')
  }
}
async function init() {
  if (queryParams.orderNo) {
    modelForm.orderNo = queryParams.orderNo
    await getOrderDetail()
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
.el-selec {
  box-sizing: border-box !important;
}
</style>

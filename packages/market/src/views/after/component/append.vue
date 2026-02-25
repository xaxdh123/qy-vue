<template>
  <el-dialog
    :model-value="props.open"
    :title="props.title"
    draggable
    width="650px"
    @closed="emit('close')"
    align-center
  >
    <el-form
      ref="formRef"
      :rules="rules"
      :label-width="105"
      :model="form"
      label-position="left"
    >
      <el-form-item label="订单号" prop="systemOrderNo"
        >{{ form.systemOrderNo }}
      </el-form-item>
      <el-form-item label="订单总价" prop="totalPrice">
        &yen;{{ form.order.orderActualPayAmount }}
      </el-form-item>
      <el-form-item label="售后商品" prop="afterSaleOrderNo">
        <div class="w-full p-2 grid grid-cols-2 gap-x-4">
          <el-card
            :body-style="{ padding: '0px' }"
            v-for="ites in form.orderWareIdList"
            class="w-[180px] h-[200px] ml-6 mb-2 text-center"
          >
            <img :src="ites.sellingWareImage" class="w-[120px] h-[120px]" />
            <div class="truncate">
              {{ ites.sellingWareName }}
            </div>
          </el-card>
        </div>
      </el-form-item>
      <el-form-item
        v-if="props.title !== '创建退货单'"
        label="售后申请价格:"
        prop="attrCode"
        >&yen;{{ form.order.orderActualPayAmount }}
      </el-form-item>
      <el-form-item
        v-if="props.title !== '创建退货单'"
        :label="props.title === '创建退款单' ? '退款金额:' : '补款金额:'"
        prop="dealPrice"
        class="w-full flex"
      >
        <div class="w-full flex">
          <el-input v-model="form.dealPrice" class="mr-4"> </el-input>
          <el-button type="success" class="w-[120px]" @click="onSubmit"
            >提交</el-button
          >
        </div>
      </el-form-item>
      <div class="flex" v-if="props.title === '创建退货单'">
        <el-form-item
          label="选择地址"
          prop="addressData.factoryAddressName"
          class="w-full"
        >
          <el-input
            v-model="addressData.factoryAddressName"
            placeholder="请选择退货地址"
            disabled
          />
        </el-form-item>
        <el-button type="primary" class="ml-2" @click="dialogOpen = true"
          >选择地址</el-button
        >
        <el-button type="success" class="w-[120px]" @click="onSubmit"
          >提交</el-button
        >
      </div>

      <el-form-item
        :label="
          props.title === '创建退货单'
            ? '退货描述模板'
            : props.title === '创建补款单'
              ? '补款描述模板'
              : '退款描述模板'
        "
        prop="attrCode"
      >
        <div class="w-full static min-h-[150px]">
          <el-input
            class=""
            v-model="form.remark"
            :rows="6"
            type="textarea"
            placeholder="点击提交后自动填充，请仔细审核模板信息"
          >
          </el-input>
          <el-tooltip
            class="box-item"
            effect="light"
            content="点击复制"
            placement="bottom"
          >
            <el-link
              @click="copyTextFun"
              :underline="false"
              class="absolute inline-block right-1 top-1"
              style="position: absolute !important"
              icon="DocumentCopy"
            />
          </el-tooltip>
        </div>
      </el-form-item>
      <div class="w-full text-center">
        <el-button class="w-[200px]" type="primary" @click="submitForm"
          >确定</el-button
        >
      </div>
    </el-form>
  </el-dialog>
  <Select-address
    :open="dialogOpen"
    single
    @close="dialogOpen = false"
    @select-address="handleAdd"
  />
</template>
<script setup>
import { ElButton, ElMessage } from 'element-plus'
import { useRoute } from 'vue-router'
import { AdminAPI } from '@api/index'
import SelectAddress from './SelectAddress.vue'
import { useClipboard } from '@vueuse/core'
import { onMounted } from 'vue'

const { text, copy, copied, isSupported } = useClipboard()

const route = useRoute()
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  data: {
    type: Object,
    default: () => {}
  }
})

const dialogOpen = ref(false)
const addressData = ref({
  factoryAddressName: ''
})
const remarkCreate = ref()
const emit = defineEmits(['close', 'submit'])
const form = reactive({
  remarkCreate: '',
  addressData: {
    factoryAddressName: '',
    factoryAddressId: null
  }
})
const formRef = ref()
const rules = reactive({
  dealPrice: [
    {
      required: true,
      message: '缺少金额',
      trigger: 'change'
    },
    {
      pattern: /^(0|[1-9]\d*)(\.\d{1,2})?$/,
      message: '请输入正确的金额格式（最多两位小数）',
      trigger: 'change'
    },
    {
      validator: (rule, value, callback) => {
        if (value < 0.01) {
          callback(new Error('金额不能低于0.01'))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ],
  'addressData.factoryAddressName': [
    { required: true, message: '请选择地址', trigger: 'change' }
  ]
})

function copyTextFun() {
  copy(form.remark)
  ElMessage.success('复制成功')
}

async function onSubmit() {
  const valid = await formRef.value.validate()
  if (!valid) return
  let body = {
    afterSaleOrderNo: form.afterSaleOrderNo
  }
  // console.log(addressData.value, props.title)
  // if (!addressData?.value?.factoryAddressName && props.title === '创建退货单') {
  //   return ElMessage.warning('请选择地址')
  // }
  body.dealExpress = null
  body.dealRefund = null
  body.dealMore = null
  if (props.title === '创建退货单') {
    body.dealExpress = {
      expressId: 0,
      systemOrderNo: form.systemOrderNo,
      orderAmount: Math.round(form.order.orderActualPayAmount * 100),
      createTime: form.order.createTime,
      createUser: form.order.afterSaleList.filter(
        (value) => value.afterSaleOrderNo === form.order.systemOrderNo
      ).createSysUser,
      factoryAddressId: addressData.value.factoryAddressId,
      expressNo: '',
      expressFee: Math.round(form.order.logisticsCostAmount * 100),
      repoChecked: 0,
      dealId: 0
    }
  } else if (props.title === '创建退款单') {
    body.dealRefund = {
      refundId: 0,
      systemOrderNo: form.systemOrderNo,
      orderAmount: Math.round(form.order.orderActualPayAmount * 100),
      dealAmount: Math.round(form.dealPrice * 100) ?? 0,
      createTime: form.order.createTime,
      createUser: form.order.afterSaleList.filter(
        (value) => value.afterSaleOrderNo === form.order.systemOrderNo
      ).createSysUser,
      orderSettlementNo: '',
      outRefundNo: '',
      refundReason: form.afterSaleReason,
      requestJson: '',
      responseJson: '',
      thirdRefundNo: '',
      refundFee: '',
      returnCode: '',
      returnMsg: '',
      dealId: 0
    }
  } else {
    body.dealMore = {
      moreId: 0,
      systemOrderNo: form.systemOrderNo,
      orderAmount: Math.round(form.order.orderActualPayAmount * 100),
      dealAmount: Math.round(form.dealPrice * 100) ?? 0,
      createTime: form.order.createTime,
      createUser: form.order.afterSaleList.filter(
        (value) => value.afterSaleOrderNo === form.order.systemOrderNo
      ).createSysUser,
      moreSettlementNo: '',
      dealId: 0
    }
  }
  const res = await AdminAPI.getDealTemplate(body)
  remarkCreate.value = res.data
  if (form.remark !== '') {
    form.remark += '\n' + res.data
  } else {
    form.remark = res.data
  }
}

async function submitForm(params) {
  const valid = await formRef.value.validate()
  if (!valid) return
  let body = {}
  if (props.title === '创建退货单') {
    body.dealExpress = {
      expressId: 0,
      systemOrderNo: form.systemOrderNo,
      orderAmount: Math.round(form.order.orderActualPayAmount * 100),
      createTime: form.order.createTime,
      createUser: form.order.afterSaleList.filter(
        (value) => value.afterSaleOrderNo === form.order.systemOrderNo
      ).createSysUser,
      factoryAddressId: addressData.value.factoryAddressId,
      expressNo: '',
      expressFee: Math.round(form.order.logisticsCostAmount * 100),
      repoChecked: 0,
      dealId: 0
    }
  } else if (props.title === '创建退款单') {
    body.dealRefund = {
      refundId: 0,
      systemOrderNo: form.systemOrderNo,
      orderAmount: Math.round(form.order.orderActualPayAmount * 100),
      dealAmount: Math.round(form.dealPrice * 100) ?? 0,
      createTime: form.order.createTime,
      createUser: form.order.afterSaleList.filter(
        (value) => value.afterSaleOrderNo === form.order.systemOrderNo
      ).createSysUser,
      orderSettlementNo: '',
      outRefundNo: '',
      refundReason: form.afterSaleReason,
      requestJson: '',
      responseJson: '',
      thirdRefundNo: '',
      refundFee: '',
      returnCode: '',
      returnMsg: '',
      dealId: 0
    }
  } else {
    body.dealMore = {
      moreId: 0,
      systemOrderNo: form.systemOrderNo,
      orderAmount: Math.round(form.order.orderActualPayAmount * 100),
      dealAmount: Math.round(form.dealPrice * 100) ?? 0,
      createTime: form.order.createTime,
      createUser: form.order.afterSaleList.filter(
        (value) => value.afterSaleOrderNo === form.order.systemOrderNo
      ).createSysUser,
      moreSettlementNo: '',
      dealId: 0
    }
  }
  emit('submit', {
    form,
    body,
    addressData: addressData.value,
    remark: form.remark
  })
}

function handleAdd(data) {
  if (data) {
    addressData.value = data
    form.addressData = data
  }
  dialogOpen.value = false
}

/** 复制代码成功 */
function copyTextSuccess() {
  ElMessage.success('复制成功')
}
onMounted(() => {
  Object.assign(form, props.data)
  console.log('详情单', props.data, form)
  form.dealPrice = 0
  form.remark = ''
})
</script>
<style lang="scss" scoped>
:deep(.el-form-item__label) {
  font-weight: 700;
}
.append-header {
  display: flex;
  align-items: center;

  .el-icon {
    font-size: 1.3rem;
    margin-right: 8px;
    cursor: pointer;
  }
}

.attribute-type-container {
  border: 1px solid #cccccc;
  padding: 14px 40px;
}

.table-wrapper {
  width: 100%;
}
:deep(.el-icon svg) {
  height: 25px !important;
  width: 25px !important;
}
:deep(.el-icon) {
  height: 25px !important;
  width: 25px !important;
}
:deep(.el-link__inner) {
  height: 25px !important;
  width: 25px !important;
}
:deep(.el-textarea__inner) {
  padding-right: 30px;
}
</style>

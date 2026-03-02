<template>
  <qy-dialog
    :model-value="props.open"
    :title="title"
    @close="handleClosed"
    width="620px"
    @opened="init"
    draggable
    @confirm="add"
    @cancel="handleClosed"
  >
    <!-- <el-row justify="end" style="margin-bottom: 10px">
      <el-checkbox
        v-model="form.isDefault"
        label="设为默认"
        v-if="defaultFlag"
      />
    </el-row> -->
    <el-form
      label-width="110px"
      :model="form"
      :rules="rules"
      ref="formRef"
      status-icon
    >
      <el-form-item label="订单号：" prop="systemOrderNo"
        >{{ orderList.order.systemOrderNo }}
      </el-form-item>
      <el-form-item label="订单总价：" prop="totalPrice">
        ￥{{ orderList.order.orderAdvancePayAmount }}
      </el-form-item>
      <el-form-item
        label="售后商品："
        prop="afterSaleOrderNo"
        class="flex flex-wrap"
      >
        <div
          v-for="ites in orderList.order.orderWareList"
          class="w-[120px] h-[120px] text-center border-[1px] border-solid border-gray-200 rounded p-2 mr-2"
        >
          <img :src="ites.sellingWareImage" class="w-3/4 h-3/4" />
          <div>
            <span>{{ ites.sellingWareName }}</span>
          </div>
        </div>
      </el-form-item>
      <el-form-item label="收件人姓名：" prop="recvName">
        <el-input v-model="form.recvName" placeholder="请输入收货人姓名" />
      </el-form-item>
      <el-form-item label="收货人电话：" prop="recvPhone">
        <el-input
          v-model="form.recvPhone"
          placeholder="请收入收货人手机号"
          @input="filte"
        />
      </el-form-item>
      <el-form-item label="所在地区：" prop="recvAddressId">
        <el-cascader
          v-model="form.recvAddressId"
          class="w-full"
          :options="regionData"
          placeholder="选择地区"
        />
      </el-form-item>
      <el-form-item label="详细地址：" prop="recvArea">
        <el-input
          v-model="form.recvArea"
          placeholder="请输入详细地址，小区楼栋/乡村名称"
        />
      </el-form-item>
    </el-form>
    <!-- <el-row justify="end">
      <el-button type="primary" @click="add">确定</el-button>
      <el-button @click="handleClosed">取消</el-button>
    </el-row> -->
  </qy-dialog>
</template>
<script setup>
import { ref, reactive, defineProps, defineEmits } from 'vue'
import { regionData, CodeToText, TextToCode } from 'element-china-area-data'
import { AdminAPI } from '@api/index'
import qyDialog from '@qiyin/components/qyDialog'

import { ElMessage } from 'element-plus'
import { amountFormatRatio } from '@qiyin/utils'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  row: {
    type: Object,
    default: null
  },
  title: {
    type: String,
    default: '修改收货地址'
  },
  defaultFlag: {
    type: Boolean,
    default: true
  }
})
const emit = defineEmits(['close'])
const orderList = reactive({
  order: {}
})
const form = reactive({
  recvAddressId: [],
  recvName: '',
  recvPhone: '',
  recvArea: '',
  isDefault: false,
  recvAddress: '',
  order: {}
})
const rules = reactive({
  recvName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  recvPhone: [
    {
      required: true,
      message: '缺少手机号',
      trigger: 'blur'
    }
  ],
  recvAddressId: [
    {
      required: true,
      message: '缺少所在地区',
      trigger: 'blur'
    }
  ],
  recvArea: [
    {
      required: true,
      message: '缺少详细地址',
      trigger: 'blur'
    }
  ]
})

const formRef = ref(null)
const handleClosed = () => {
  emit('close')
}
const init = async () => {
  if (props.row) {
    const data = await AdminAPI.getOrderMainDetails({
      systemOrderNo: props.row.systemOrderNo
    })
    Object.assign(orderList.order, data.data)
    Object.assign(form, props.row)
    console.log(orderList.order, 90)
    orderList.order.orderAdvancePayAmount = amountFormatRatio(
      orderList.order.orderAdvancePayAmount / 100
    )
    if (form.isDefault == 0) {
      form.isDefault = true
    } else {
      form.isDefault = false
    }
    let dep = TextToCode
    let arr = props.row.recvAddress.split(',')

    form.recvAddressId = arr.map((i) => {
      dep = dep[i]
      return dep?.code
    })
  }
}
const filte = () => {
  const integerPattern = /^-?\d+$/
  form.recvPhone = form.recvPhone.replace(/[^0-9]/g, '')
}
const add = async () => {
  const valid = await formRef.value.validate()
  if (!valid) return
  const phoneNumberPattern = /^1[3456789]\d{9}$/

  if (phoneNumberPattern.test(form.recvPhone)) {
    const body = {
      ...form,
      recvAddress: form.recvAddressId.map((c) => CodeToText[c]).join(','),
      recvAddressId: form.recvAddressId[2],
      recvPhone: `${form.recvPhone}`
    }
    if (props.defaultFlag) {
      body.isDefault = form.isDefault ? 0 : -1
    } else {
      delete body.isDefault
    }
    emit('save', body)
  } else {
    ElMessage.error('请输入正确的手机号')
  }
}
</script>
<style scoped>
:deep(.el-input-number .el-input-number__decrease) {
  display: none;
}
:deep(.el-form-item__label) {
  font-weight: 700;
}
</style>

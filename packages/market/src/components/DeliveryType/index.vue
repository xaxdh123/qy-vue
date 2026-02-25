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
      <el-form-item label="配送方式：">
        <el-select
          :clearable="false"
          v-model="form.deliveryType"
          placeholder="请选择配送方式"
        >
          <el-option
            v-for="item in deliveryTypeList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>

      <!-- 自提 -->
      <!-- <div v-if="form.deliveryType == 1">
        <el-form-item label="选择仓库">
          <el-select
            v-model="form.warehouse"
            placeholder="选择仓库"
            clearable
            style="width: 240px"
            @change="handleChangeWarehouse"
          >
            <el-option
              v-for="ware in wareHouseList"
              :key="ware.id"
              :label="ware.warehouseName"
              :value="ware.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="仓库负责人" prop="managerName">
          <el-input v-model="form.managerName" :disabled="true" />
        </el-form-item>
        <el-form-item label="负责人手机号" prop="managerPhone">
          <el-input v-model="form.managerPhone" :disabled="true" />
        </el-form-item>
        <el-form-item label="自提柜地址" prop="warehouseAddr">
          <el-input
            v-model="form.warehouseAddr"
            :disabled="true"
            type="textarea"
            rows="4"
          />
        </el-form-item>
      </div> -->

      <!-- 快递、派送 -->
      <div v-if="form.deliveryType !== 1">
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
      </div>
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
import { AdminAPI, WarehouseAPI } from '@api/index'
import qyDialog from '@qiyin/components/qyDialog'
import to from 'await-to-js'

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

const wareHouseList = ref([])
const emit = defineEmits(['close'])
const orderList = reactive({
  order: {}
})
const form = reactive({
  // 派送、快递字段
  recvAddressId: [],
  recvName: '',
  recvPhone: '',
  recvArea: '',
  isDefault: false,
  recvAddress: '',
  order: {},
  deliveryType: 1,
  // 自提字段
  warehouse: null, // 选中的仓库对象（用于el-select）
  managerName: '',
  managerPhone: '',
  warehouseAddr: ''
})
const rules = reactive({
  // 快递、派送规则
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
    },
    {
      pattern: /^((\d{3,4}-)?\d{7,8})$|^(1[3-9]\d{9})$/,
      message: '请输入合法手机号或座机号',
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
  ],

  // 自提规则
  managerName: [
    {
      required: true,
      message: '缺少联系人',
      trigger: 'blur'
    }
  ],
  managerPhone: [
    {
      required: true,
      message: '缺少手机号',
      trigger: 'blur'
    }
  ],
  warehouseAddr: [
    {
      required: true,
      message: '缺少自提柜地址',
      trigger: 'blur'
    }
  ]
})

const deliveryTypeList = ref([
  {
    value: 0,
    label: '快递'
  },
  {
    value: 1,
    label: '自提'
  },
  {
    value: 2,
    label: '派送'
  }
])
const formRef = ref(null)
const handleClosed = () => {
  emit('close')
}

// const handleChangeWarehouse = (val) => {
//   const warehouse = wareHouseList.value.find((w) => w.id === val)
//   if (warehouse) {
//     form.managerName = warehouse.managerName
//     form.managerPhone = warehouse.managerPhone
//     form.warehouseAddr = warehouse.warehouseAddr
//   } else {
//     form.managerName = ''
//     form.managerPhone = ''
//     form.warehouseAddr = ''
//   }
// }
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

    // const [err1, res1] = await to(
    //   WarehouseAPI.getWarehouseList({
    //     page: 0,
    //     pageSize: 50,
    //     code: '',
    //     conditions: '',
    //     category: [],
    //     type: '',
    //     required: '',
    //     startTime: '',
    //     endTime: ''
    //   })
    // )

    // if (!err1) {
    //   wareHouseList.value = res1.data.records
    //   // // 回显：匹配传入仓库 ID 并填充 form
    //   // if (props.data?.warehouseId) {
    //   //   const selected = wareHouseList.value.find(
    //   //     (w) => w.id === props.data.warehouseId
    //   //   )
    //   //   if (selected) {
    //   //     form.warehouse = selected
    //   //     handleChangeWarehouse(selected)
    //   //   }
    //   // }
    // }
  }
}
const filte = () => {
  const integerPattern = /^-?\d+$/
  form.recvPhone = form.recvPhone.replace(/[^0-9]/g, '')
}
const add = async () => {
  const valid = await formRef.value.validate()
  if (!valid) return

  // 组织数据
  let body = {
    systemOrderStatus: form.systemOrderStatus,
    systemOrderNo: form.systemOrderNo,
    deliveryType: form.deliveryType,
    remark: '',
    updateVersion: form.deliveryType,
    recvName: null,
    recvPhone: null,
    recvArea: null,
    recvAddressId: null,
    recvAddress: null
  }

  if (form.deliveryType !== 1) {
    body.recvName = form.recvName
    body.recvPhone = form.recvPhone
    body.recvArea = form.recvArea
    body.recvAddressId = form.recvAddressId[2]
    body.recvAddress = form.recvAddressId.map((c) => CodeToText[c]).join(',')
  }

  const [err, res] = await to(AdminAPI.updateOrderDeliveryType(body))
  if (!err) {
    ElMessage.success('修改成功')
    emit('save')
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

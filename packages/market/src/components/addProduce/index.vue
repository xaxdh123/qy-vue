<template>
  <qy-dialog
    :model-value="props.open"
    title="提交生产"
    width="960px"
    draggable
    @opened="init"
    @confirm="addSubmit"
    @cancel="handleClosed"
  >
    <el-form
      label-width="140px"
      :model="form"
      :rules="rules"
      ref="formRef"
      class="w-full"
      status-icon
    >
      <el-row>
        <el-col>
          <el-form-item label="主订单号:" prop="systemOrderNo">
            <div class="w-full" style="border-bottom: 1px solid gray">
              {{ form.systemOrderNo }}
            </div>
          </el-form-item>
          <el-form-item label="物流费用:" prop="logisticsCostAmount">
            <el-input v-model="form.logisticsCostAmount" />
          </el-form-item>
          <el-form-item label="订单将付价格:" prop="orderAdvancePayAmount">
            <el-input v-model="form.orderAdvancePayAmount" />
          </el-form-item>
          <el-form-item label="订单预估价格:" prop="orderEstimatePayAmount">
            <el-input v-model="form.orderEstimatePayAmount" />
          </el-form-item>
          <!-- <el-form-item label="收货信息:" v-if="props.row.deliveryType !== 1">
            <div class="flex w-full">
              <div
                class="p-2 border border-solid border-gray-300 min-h-[250px] w-full overflow-auto"
              >
                <el-form-item
                  label="收货人姓名:"
                  prop="recvName"
                  class="w-full mt-2"
                >
                  <el-input
                    v-model="form.recvName"
                    disabled
                    placeholder="请输入收货人姓名"
                  />
                </el-form-item>
                <el-form-item
                  label="收货人手机:"
                  prop="recvPhone"
                  class="w-full mt-2"
                >
                  <el-input
                    v-model="form.recvPhone"
                    disabled
                    placeholder="请输入收货人姓名"
                  />
                </el-form-item>
                <el-form-item label="收货地址:" prop="recvAddressId">
                  <el-cascader
                    class="w-full mt-2"
                    v-model="form.recvAddressId"
                    :options="regionData"
                    disabled
                    placeholder="选择地区"
                  />
                </el-form-item>
                <el-form-item label="详细地址:" prop="recvArea">
                  <el-input
                    v-model="form.recvArea"
                    type="textarea"
                    class="w-full mt-2"
                    disabled
                    placeholder="请输入详细地址，小区楼栋/乡村名称"
                  />
                </el-form-item>
              </div>
              <el-button type="success" class="ml-2" @click="open"
                >修改</el-button
              >
            </div>
          </el-form-item> -->
        </el-col>
      </el-row>
    </el-form>
    <!-- <el-row justify="end">
      <el-button type="primary" @click="addSubmit">确定</el-button>
      <el-button @click="handleClosed">取消</el-button>
    </el-row> -->
    <Append
      v-if="editAddress"
      :open="editAddress"
      @close="editAddress = false"
      :row="row"
      @save="save"
      :title="title"
    ></Append>
    <selectComp
      v-if="editComp"
      :open="editComp"
      @close="editComp = false"
      :row="row"
      @save="saveComp"
    ></selectComp>
  </qy-dialog>
</template>
<script setup>
import { ref, reactive, defineProps, defineEmits } from 'vue'
import { regionData, CodeToText, TextToCode } from 'element-china-area-data'
import Append from '@/components/Adress'
import { ElMessage, ElMessageBox } from 'element-plus'
import { AdminAPI, AppAPI } from '@/api/__generated__'
import selectComp from '@/components/selectComp'
import { amountFormatRatio } from '@qiyin/utils'
import qyDialog from '@qiyin/components/qyDialog'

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

const row = ref()
const editAddress = ref(false)
const editComp = ref(false)
const imgList = ref([])
const emit = defineEmits('save')
// const form = reactive({
//   recvAddressId: [],
//   recvName: '',
//   systemOrderNo: '',
//   recvArea: '',
//   isDefault: false,
//   recvAddress: ''
// })
const form = reactive({
  isDefault: false,
  createTime: '',
  expressCode: '',
  expressCompany: '',
  expressName: '',
  expressOrderNo: '',
  logisticsOrderNo: '',
  packageNum: '',
  recvAddress: '',
  recvAddressId: [],
  recvArea: '',
  recvName: '',
  recvPhone: '',
  systemOrderNo: ''
})

const logisticsOrder = reactive({
  createTime: '',
  expressCode: '',
  expressCompany: '',
  expressName: '',
  expressOrderNo: '',
  logisticsOrderNo: '',
  packageNum: '',
  recvAddress: '',
  recvAddressId: '',
  recvArea: '',
  recvName: '',
  recvPhone: '',
  systemOrderNo: ''
})
const rules = reactive({
  recvName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  systemOrderNo: [
    {
      required: true,
      message: '缺少主订单号',
      trigger: 'blur'
    }
  ],
  orderEstimatePayAmount: [
    {
      required: true,
      message: '缺少订单预估价格',
      trigger: 'blur'
    }
  ],
  orderAdvancePayAmount: [
    {
      required: true,
      message: '缺少订单将付价格',
      trigger: 'blur'
    }
  ],
  logisticsCostAmount: [
    {
      required: true,
      message: '缺少物流费用',
      trigger: 'blur'
    }
  ]
})

const formRef = ref(null)
const handleClosed = () => {
  emit('close')
}
const afterSaleStatus = ref([])
const expressName = ref([])
const init = async () => {
  if (props.row) {
    let arr = []
    Object.assign(form, props.row)
    let dep = TextToCode
    // 有物流地址  自提不用地址
    if (props.row?.logisticsOrder?.recvAddress) {
      Object.assign(form, { ...props.row.logisticsOrder })
      arr = props.row?.logisticsOrder?.recvAddress.split(',')
    }
    // else {
    //   arr = props.row?.recvAddress.split(',')
    // }
    form.recvAddressId = arr.map((i) => {
      dep = dep[i]
      return dep?.code
    })
  }
  Object.assign(logisticsOrder, form.logisticsOrder)
  form.expressOrderNo = logisticsOrder.expressOrderNo
  form.orderEstimatePayAmount = amountFormatRatio(
    form.orderEstimatePayAmount / 100
  )
  form.orderAdvancePayAmount = amountFormatRatio(
    form.orderAdvancePayAmount / 100
  )
  form.logisticsCostAmount = amountFormatRatio(form.logisticsCostAmount / 100)
  afterSaleStatus.value = await AppAPI.getMarketConfig({ num: 5 })
  expressName.value = await AppAPI.getMarketConfig({ num: 3 })
}

async function addSubmit() {
  const body = {
    ...form,
    expressCode: logisticsOrder.expressCode,
    expressName: logisticsOrder.expressName,
    recvAddressId:
      typeof form.recvAddressId === 'object'
        ? form.recvAddressId[2]
        : form.recvAddressId,
    orderEstimatePayAmount: Math.round(form.orderEstimatePayAmount * 100),
    orderAdvancePayAmount: Math.round(form.orderAdvancePayAmount * 100),
    logisticsCostAmount: Math.round(form.logisticsCostAmount * 100)
  }

  const res = await AdminAPI.submitProduction(body)
  if (res.code === 200) {
    ElMessage.success('提交生产成功')
    emit('save')
  }
}

const open = () => {
  ElMessageBox.confirm('确定修改收获地址吗', '修改收获地址', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    editAddress.value = true
    row.value = form
  })
}

function save(body) {
  form.recvName = body.recvName
  form.recvArea = body.recvArea
  form.recvAddressId = body.recvAddressId
  form.recvPhone = body.recvPhone
  form.recvAddress = body.recvAddress
  editAddress.value = false
}

function saveComp(data) {
  form.expressCode = data[0].expressCode
  form.expressName = data[0].expressName
  logisticsOrder.expressName = data[0].expressName
  logisticsOrder.expressCode = data[0].expressCode
  editComp.value = false
}
</script>

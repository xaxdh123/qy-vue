<template>
  <qy-dialog
    :model-value="props.open"
    :title="props.add ? '添加包裹' : '提交发货'"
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
          <el-form-item
            v-if="form.deliveryType !== 2"
            label="物流唯一编码:"
            prop="logisticsOrderNo"
          >
            <div class="w-full" style="border-bottom: 1px solid gray">
              {{ logisticsOrder.logisticsOrderNo }}
            </div>
          </el-form-item>
          <el-form-item label="主订单号:" prop="systemOrderNo">
            <div class="w-full" style="border-bottom: 1px solid gray">
              {{ form.systemOrderNo }}
            </div>
          </el-form-item>

          <el-form-item
            v-if="form.deliveryType !== 2"
            label="物流/快递面单号:"
            prop="expressOrderNo"
            class="w-full"
          >
            <el-input
              class="w-full"
              v-model="form.expressOrderNo"
              placeholder="请输入物流/快递面单号"
            />
          </el-form-item>
          <el-form-item label="快递公司:" v-if="form.deliveryType !== 2">
            <div class="flex w-full">
              <div
                class="w-full"
                style="border-bottom: 1px solid rgb(124, 120, 120)"
              >
                {{
                  logisticsOrder.expressName + '——' + logisticsOrder.expressCode
                }}
              </div>
              <el-button type="success" class="ml-2" @click="openComp"
                >修改</el-button
              >
            </div>
          </el-form-item>
          <el-form-item label="收货信息:">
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
                    placeholder="请输入收货人手机"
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
          </el-form-item>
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
  },
  add: {
    type: Boolean,
    default: true
  }
})
const row = ref()
const editAddress = ref(false)
const editComp = ref(false)
const imgList = ref([])
const emit = defineEmits(['save', 'close'])
const form = reactive({
  recvAddressId: [],
  recvName: '',
  systemOrderNo: '',
  recvArea: '',
  isDefault: false,
  recvAddress: '',
  deliveryType: 2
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
  expressOrderNo: [
    {
      required: true,
      message: '缺少快递面单号',
      trigger: 'blur'
    }
  ],
  expressName: [
    {
      required: true,
      message: '缺少售后原因',
      trigger: 'blur'
    }
  ],
  afterSaleStatus: [
    {
      required: true,
      message: '缺少售后状态',
      trigger: 'blur'
    }
  ],
  afterSaleDesc: [
    {
      required: false,
      message: '缺少售后描述',
      trigger: 'blur',
      asyncValidator: (rule, value) => {
        return new Promise((resolve, reject) => {
          if (form.expressName === 'GC-REASON-QT') {
            reject('缺少售后描述') // reject with error message
          } else {
            resolve()
          }
        })
      }
    }
  ]
})

const goodsList = ref([])
const formRef = ref(null)
const handleClosed = () => {
  emit('close')
}
const afterSaleStatus = ref([])
const expressName = ref([])
const init = async () => {
  if (props.row) {
    Object.assign(form, props.row)
    // let dep = TextToCode
    // // let arr = props.row.recvAddress.split(',')

    // form.recvAddressId = arr.map((i) => {
    //   dep = dep[i]
    //   return dep?.code
    // })

    Object.assign(logisticsOrder, form.logisticsOrder)
    form.expressOrderNo = logisticsOrder.expressOrderNo
    if (form.deliveryType !== 2) {
      const res = await AdminAPI.getLogisticsOrderByNo({
        systemOrderNo: props.row.systemOrderNo
      })
      if (props.add) {
        Object.assign(form, res.data)
        form.expressOrderNo = null
      }
    }
    afterSaleStatus.value = await AppAPI.getMarketConfig({ num: 5 })
    expressName.value = await AppAPI.getMarketConfig({ num: 3 })
  }
}

async function addSubmit() {
  const valid = await formRef.value.validate()
  if (!valid) return

  // 如果是“添加包裹”模式，先判断 expressCode 是否已存在
  if (props.add) {
    let exists = form.subOrderList.some(
      (item) => item.expressOrderNo === form.expressOrderNo
    )

    if (form.expressOrderNo === logisticsOrder.expressOrderNo) {
      exists = true
    }

    if (exists) {
      ElMessage.warning('该包裹已存在，不能重复添加')
      return
    }
  }

  const body = {
    ...form,
    recvAddressId:
      typeof form.recvAddressId === 'object'
        ? form.recvAddressId[2]
        : form.recvAddressId,
    expressCode: logisticsOrder.expressCode,
    expressName: logisticsOrder.expressName
  }

  const run = props.add ? AdminAPI.addLogisticsSub : AdminAPI.submitShipment
  const res = await run(body)
  if (res.code === 200) {
    props.add ? ElMessage.success('添加成功') : ElMessage.success('提交成功')
    emit('save')
  }
}

const open = () => {
  ElMessageBox.confirm('确定修改收货信息吗', '修改收货信息', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    editAddress.value = true
    row.value = form
  })
}

const openComp = () => {
  ElMessageBox.confirm('确定修改快递公司吗', '修改快递公司', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    editComp.value = true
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
<style scoped lang="scss">
.text {
  height: 128px;
}

:deep(.el-textarea__inner) {
  height: 128px;
}
</style>

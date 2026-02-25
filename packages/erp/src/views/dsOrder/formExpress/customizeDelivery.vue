<template>
  <div class="customize-delivery-form">
    <!-- 顶部信息 -->
    <div class="mb-4 flex items-center gap-4">
      <el-form-item label="选择店铺" class="mb-0" required>
        <div class="flex gap-1">
          <el-input v-model="form.posCode" readonly></el-input>
          <el-button @click="handleSelectStore" type="primary">
            选择
          </el-button>
        </div>
      </el-form-item>
      <el-form-item label="订单编号" class="mb-0" required>
        <el-input v-model="form.refOid"></el-input>
      </el-form-item>
      <el-form-item label="出库原因" class="mb-0" required>
        <el-select
          v-model="form.outboundReason"
          placeholder="请选择"
          class="w-48"
          clearable
        >
          <el-option
            v-for="reason in outboundReasonOptions"
            :key="reason.value"
            :label="reason.label"
            :value="reason.value"
          />
        </el-select>
      </el-form-item>
    </div>

    <el-divider />

    <!-- 收件人信息 -->
    <div class="mb-4">
      <h3 class="text-base font-semibold mb-3">收件人信息</h3>
      <div class="mb-4 flex items-center gap-4">
        <span>一键粘贴：</span>
        <el-radio-group v-model="pasteMode" size="small">
          <el-radio-button label="single">单包</el-radio-button>
          <el-radio-button label="multiple">多包</el-radio-button>
        </el-radio-group>
        <el-button type="primary" @click="smartParse"> 智能识别地址 </el-button>
      </div>

      <el-form
        ref="receiverFormRef"
        :model="receiverForm"
        :rules="receiverRules"
        label-position="top"
        class="grid grid-cols-3 gap-4"
      >
        <el-form-item label="收件人姓名" prop="name" required>
          <el-input
            v-model="receiverForm.name"
            placeholder="请填写"
            clearable
          />
        </el-form-item>
        <el-form-item label="收件人手机号" prop="mobile" required>
          <el-input
            v-model="receiverForm.mobile"
            placeholder="请填写"
            clearable
          />
        </el-form-item>
        <el-form-item label="收件人固话" prop="phone">
          <el-input
            v-model="receiverForm.phone"
            placeholder="请填写"
            clearable
          />
        </el-form-item>
        <el-form-item label="地址" prop="address" required>
          <el-input
            v-model="receiverForm.address"
            placeholder="请输入省市区"
            clearable
          />
        </el-form-item>
        <el-form-item label="详细地址" prop="detailAddress" class="col-span-2">
          <el-input
            v-model="receiverForm.detailAddress"
            placeholder="请输入详细地址"
            clearable
          />
        </el-form-item>
      </el-form>
    </div>

    <el-divider />

    <!-- 包裹货品信息 -->
    <div class="mb-4">
      <h3 class="text-base font-semibold mb-3">包裹货品信息</h3>
      <el-form
        ref="packageFormRef"
        :model="packageForm"
        :rules="packageRules"
        label-position="top"
        class="grid grid-cols-3 gap-4 mb-4"
      >
        <!-- <el-form-item label="仓库" prop="warehouse" required>
          <el-select
            v-model="packageForm.warehouse"
            placeholder="请选择仓库"
            class="w-full"
            clearable
          >
            <el-option
              v-for="warehouse in warehouseOptions"
              :key="warehouse.value"
              :label="warehouse.label"
              :value="warehouse.value"
            />
          </el-select>
        </el-form-item> -->
        <el-form-item label="物流" prop="logistics" required>
          <el-select
            v-model="packageForm.logistics"
            placeholder="请选择物流"
            class="w-full"
            clearable
          >
            <el-option
              v-for="logistics in logisticsOptions"
              :key="logistics.code"
              :label="logistics.name"
              :value="logistics.code"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark" class="col-span-1">
          <el-input
            v-model="packageForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
            clearable
          />
        </el-form-item>
      </el-form>

      <!-- 商品表格 -->
      <div class="border border-gray-200 rounded">
        <el-table :data="productList" border>
          <cols />
        </el-table>
      </div>
    </div>

    <!-- 底部按钮 -->
    <div class="flex justify-end gap-2 mt-4">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
        提交
      </el-button>
    </div>
  </div>
</template>

<script setup lang="jsx" name="CustomizeDelivery">
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElForm, ElIcon } from 'element-plus'
import { Plus, Setting } from '@element-plus/icons-vue'
import { addressParse } from '@qiyin/utils'
import qyDialog from '@qiyin/components/qyDialog'
import { DeliveryAPI } from '@/api/__generated__'
import to from 'await-to-js'
import { useCol, useCreateInstance } from '@qiyin/hooks'
import SelectShop from '@/components/selectShops'

const emit = defineEmits(['success', 'cancel'])
const createInstance = useCreateInstance()
// 表单数据
const form = reactive({
  posCode: '',
  outboundReason: '',
  refOid: ''
})

const pasteMode = ref('single')
const pasteText = ref('')

const receiverForm = reactive({
  district: '',
  city: '',
  province: '',
  town: '',
  name: '',
  mobile: '',
  phone: '',
  address: [],
  detailAddress: ''
})

const packageForm = reactive({
  warehouse: '',
  logistics: '',
  remark: ''
})

const productList = ref([
  {
    sku: '',
    skuId: '',
    quantity: 1,
    weight: 0
  }
])

// 表单引用
const receiverFormRef = ref()
const packageFormRef = ref()

// 加载状态
const submitLoading = ref(false)

const outboundReasonOptions = ref([
  { label: '卖出', value: '卖出' },
  { label: '样品', value: '样品' }
])

const warehouseOptions = ref([])
const logisticsOptions = ref([])

// 表单验证规则
const receiverRules = {
  name: [{ required: true, message: '请输入收件人姓名', trigger: 'blur' }],
  mobile: [
    { required: true, message: '请输入收件人手机号', trigger: 'blur' },
    {
      pattern: /^1[3-9]\d{9}$/,
      message: '请输入正确的手机号',
      trigger: 'blur'
    }
  ],
  address: [{ required: true, message: '请选择省市区', trigger: 'change' }]
}

const packageRules = {
  warehouse: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  logistics: [{ required: true, message: '请选择物流', trigger: 'change' }]
}

const { cols } = useCol([
  {
    type: 'index'
  },
  {
    label: '货品名称',
    prop: 'name',
    type: 'edit-input'
  },
  {
    label: '数量',
    prop: 'num',
    type: 'edit-input'
  },
  {
    type: 'menu-horizontal',
    width: 120,
    renderHeader(h) {
      return (
        <div
          class="flex items-center gap-1 text-blue-500 cursor-pointer"
          onClick={() => {
            handleAddProduct()
          }}
        >
          <ElIcon>
            <Plus />
          </ElIcon>
          新增货品
        </div>
      )
    },
    menus: [
      {
        label: '删除',
        type: 'danger',
        function({ row, $index }) {
          handleDeleteProduct($index)
        }
      }
    ]
  }
])

// SKU选择
function handleSkuSelect(item, index) {
  productList.value[index].sku = item.sku
  productList.value[index].skuId = item.skuId
}

// 添加商品
function handleAddProduct() {
  productList.value.push({
    sku: '',
    skuId: '',
    quantity: 1,
    weight: 0
  })
}

// function selectProduct(row) {
//   const s3listRef = ref()
//   createInstance((destroy) => {
//     return (
//       <qyDialog
//         width="60vw"
//         title="选择货品"
//         onCancel={destroy}
//         onConfirm={() => {
//           const selection = s3listRef.value.getSelection()
//           if (!selection) return ElMessage.error('请选择数据')
//         }}
//       >
//         <S3ProductMatchList ref={(el) => (s3listRef.value = el)} />
//       </qyDialog>
//     )
//   })
// }

function handleSelectStore() {
  createInstance((destroy) => {
    return (
      <SelectShop
        open={true}
        onSave={([selection]) => {
          console.log(selection)
          if (!selection) return ElMessage.error('请选择一个店铺')
          form.posCode = selection.shopCode
          destroy()
        }}
      />
    )
  })
}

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
    receiverForm.province = val.prov
    receiverForm.city = val.city
    receiverForm.district = val.district
    receiverForm.town = val.town
    receiverForm.address = `${val.prov ?? ''}${val.city ?? ''}${
      val.district ?? ''
    }${val.town ?? ''}`
    receiverForm.detailAddress = `${val.addr_info ?? ''}`
    receiverForm.name = `${val.per ?? ''}`
    receiverForm.mobile = `${val.tel ?? ''}`
    destroy()
  }
}

// 删除商品
function handleDeleteProduct(index) {
  if (productList.value.length <= 1) {
    ElMessage.warning('至少保留一个商品')
    return
  }
  productList.value.splice(index, 1)
}

// 提交表单
async function handleSubmit() {
  // 验证收件人信息表单
  if (!receiverFormRef.value) return
  const [receiverErr] = await to(receiverFormRef.value.validate())
  if (receiverErr) {
    ElMessage.error('请完善收件人信息')
    return
  }

  // 验证包裹信息表单
  if (!packageFormRef.value) return
  const [packageErr] = await to(packageFormRef.value.validate())
  if (packageErr) {
    ElMessage.error('请完善包裹信息')
    return
  }

  // 验证基础信息
  if (!form.posCode) {
    ElMessage.error('请选择店铺')
    return
  }
  if (!form.outboundReason) {
    ElMessage.error('请选择出库原因')
    return
  }

  // 验证商品列表
  const hasInvalidProduct = productList.value.some(
    (item) => !item.name || !item.num 
  )
  if (hasInvalidProduct) {
    ElMessage.error('请完善商品信息')
    return
  }

  submitLoading.value = true

  // 构建提交数据
  const addressCodes = receiverForm.address || []
  const submitData = {
    // outboundReason: form.outboundReason,
    cpCode: packageForm.logistics,
    packages: [
      {
        posCode: form.posCode,
        remark: packageForm.remark,
        refOid: form.refOid,
        items: productList.value.map((item) => ({
          name: item.name,
          num: item.num
        })),
        receipt: {
          name: receiverForm.name,
          mobile: receiverForm.mobile,
          phone: receiverForm.phone,
          province: receiverForm.province,
          city: receiverForm.city,
          district: receiverForm.district,
          town: receiverForm.town,
          detail: receiverForm.detailAddress
        }
      }
    ]
  }

  // 实际应该调用API提交
  const [err, res] = await to(DeliveryAPI.getElectronicBill(submitData))
  if (!err) {
    ElMessage.success('提交成功')
    emit('success')
  }
  submitLoading.value = false
}

// 取消
function handleCancel() {
  emit('cancel')
}

// 初始化数据
async function init() {
  // 加载店铺列表
  // const [err, res] = await to(DeliveryAPI.getStoreList())
  // if (!err && res?.data) {
  //   storeOptions.value = res.data.map(item => ({
  //     label: item.name,
  //     value: item.id
  //   }))
  // }
  // 加载仓库列表
  // const [err2, res2] = await to(DeliveryAPI.getWarehouseList())
  // if (!err2 && res2?.data) {
  //   warehouseOptions.value = res2.data.map(item => ({
  //     label: item.name,
  //     value: item.id
  //   }))
  // }
  // 加载物流列表
  const res = (
    await Promise.all(
      ['PDD-YTWH', 'TB-ZYNQJD'].map((posCode) => {
        return new Promise(async (resolve, reject) => {
          const [err, res] = await to(
            DeliveryAPI.getS3LogisticsList({
              posCode
            })
          )
          if (!err) resolve(res.data.content)
        })
      })
    )
  ).flat(1)
  logisticsOptions.value = res
}

init()
</script>

<style scoped>
.customize-delivery-form {
  max-height: calc(90vh - 100px);
  overflow-y: auto;
}
</style>

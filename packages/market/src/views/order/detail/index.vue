<template>
  <div class="app-container">
    <div v-if="initLoading" class="w-9/12 mx-auto">
      <el-skeleton :rows="17" animated />
    </div>
    <div v-else>
      <el-row justify="center">
        <el-col :span="18">
          <div class="append-header">
            <router-link
              :to="{ name: ROUTE_NAME_ENUM.ORDER_ROUTE }"
              style="display: flex"
              class="hover:text-blue-500 transition-colors"
            >
              <el-icon :size="24" style="margin: auto"><Back /></el-icon>
              <h1>订单详情</h1>
            </router-link>
          </div>
          <el-row style="border: 1px solid #cccccc; padding: 16px">
            <el-col
              :span="16"
              style="border-right: 1px solid #c0c4cc; margin-right: 10px"
            >
              <el-descriptions title="订单信息" :column="1">
                <el-descriptions-item
                  label="收货地址:"
                  v-if="
                    [form.recvAddress, form.recvArea].filter(Boolean).join('')
                  "
                >
                  {{
                    [form.recvAddress, form.recvArea].filter(Boolean).join('')
                  }}
                </el-descriptions-item>
                <el-descriptions-item label="订单编号:">
                  <span>
                    {{ form.systemOrderNo }}
                  </span>
                  <el-tag
                    class="ml-1"
                    v-if="form.orderCurMarker == 1"
                    type="danger"
                  >
                    急
                  </el-tag>
                </el-descriptions-item>
                <el-descriptions-item
                  label="自提码:"
                  v-if="form.deliveryType === 1"
                >
                  {{ form.pickupCode }}
                </el-descriptions-item>

                <el-descriptions-item
                  v-if="form.orderShareNo"
                  label="订单分享:"
                >
                  {{ form.orderShareNo }}
                </el-descriptions-item>
                <el-descriptions-item
                  label="仓库负责人:"
                  v-if="form.deliveryType === 1"
                >
                  {{ form?.pickupInfo?.managerName }}
                  {{ form?.pickupInfo?.managerPhone }}
                </el-descriptions-item>
                <el-descriptions-item
                  label="自提地址:"
                  v-if="form.deliveryType === 1"
                >
                  {{ form?.pickupInfo?.warehouseAddr }}
                </el-descriptions-item>
                <el-descriptions-item label="买家留言:" v-if="form.remark">
                  {{ form.remark }}
                </el-descriptions-item>
              </el-descriptions>
            </el-col>
            <!-- 按钮列表 -->
            <el-col :span="7">
              <div class="flex items-center">
                <span style="font-size: 16px; font-weight: 700; color: #303133"
                  >订单状态：{{ orderMenu[form.systemOrderStatus] }}</span
                >
              </div>
              <div class="mt-3 grid grid-cols-3 gap-1">
                <el-button
                  v-if="orderMenu[form.systemOrderStatus] === '待付款'"
                  type="primary"
                  @click="updateStatus('updatePrice')"
                  >修改金额</el-button
                >
                <el-button
                  class="!m-0"
                  type="primary"
                  @click="updateStatus('updateAddress')"
                  v-if="
                    (orderMenu[form.systemOrderStatus] === '已付款' ||
                      orderMenu[form.systemOrderStatus] === '生产中') &&
                    form.deliveryType !== 1
                  "
                  >修改收货地址</el-button
                >

                <el-button
                  class="!m-0"
                  type="primary"
                  @click="updateStatus('updateDeliveryType')"
                  v-if="
                    orderMenu[form.systemOrderStatus] === '已付款' ||
                    orderMenu[form.systemOrderStatus] === '生产中'
                  "
                  >修改配送方式</el-button
                >

                <el-button
                  v-if="
                    (orderMenu[form.systemOrderStatus] === '已付款' ||
                      orderMenu[form.systemOrderStatus] === '生产中') &&
                    form.deliveryType === 1
                  "
                  class="!m-0"
                  type="primary"
                  @click="updateStatus('updateSelf')"
                  >提交自提信息</el-button
                >

                <!-- 已付款并且不是定制品 -->
                <!-- 定制品的需要提交生产 -->
                <!-- 成品可以直接发货 -->
                <el-button
                  class="!m-0"
                  type="primary"
                  v-if="
                    form.orderWareList.length > 0 &&
                    form.orderWareList[0].sellingWareTypeCode !==
                      'SELL-TY-FINISH' &&
                    orderMenu[form.systemOrderStatus] == '已付款'
                  "
                  @click="updateStatus('updateProduction')"
                  >提交生产</el-button
                >

                <!-- 生产中、定制品 可以直接发货 -->
                <!-- 已付款、成品 可以直接发货 -->
                <!-- 自提 不要发货 -->
                <el-button
                  class="!m-0"
                  type="primary"
                  @click="updateStatus('updateSubmitShipment')"
                  v-if="
                    ((orderMenu[form.systemOrderStatus] === '已付款' &&
                      form.orderWareList[0].sellingWareTypeCode ==
                        'SELL-TY-FINISH') ||
                      (orderMenu[form.systemOrderStatus] === '生产中' &&
                        form.deliveryType !== 1)) &&
                    form.deliveryType !== 1
                  "
                  >提交发货</el-button
                >

                <el-button
                  v-if="
                    orderMenu[form.systemOrderStatus] === '已付款' ||
                    orderMenu[form.systemOrderStatus] === '生产中' ||
                    orderMenu[form.systemOrderStatus] === '已发货' ||
                    orderMenu[form.systemOrderStatus] === '已收货'
                  "
                  class="!m-0"
                  type="primary"
                  @click="updateStatus('updateAfter')"
                  >新增售后</el-button
                >

                <el-button
                  v-if="
                    orderMenu[form.systemOrderStatus] === '已发货' &&
                    form.deliveryType == 0
                  "
                  class="!m-0"
                  type="primary"
                  @click="updateStatus('updateAddPackage')"
                  >增加包裹</el-button
                >

                <el-button
                  v-if="
                    (orderMenu[form.systemOrderStatus] === '已发货' ||
                      orderMenu[form.systemOrderStatus] === '已收货' ||
                      orderMenu[form.systemOrderStatus] === '已完成') &&
                    form.deliveryType == 0
                  "
                  class="!m-0"
                  type="primary"
                  @click="updateStatus('updateLogistics')"
                  >查看物流</el-button
                >

                <el-button
                  class="!m-0"
                  v-if="orderMenu[form.systemOrderStatus] === '售后处理中'"
                  type="primary"
                  @click="updateStatus('updateAftering')"
                  >售后处理</el-button
                >
              </div>
            </el-col>
          </el-row>
        </el-col>
      </el-row>
      <el-row justify="center" class="mt-4">
        <el-col :span="18">
          <el-table :data="form.orderWareList" border style="width: 100%">
            <el-table-column
              prop="orderWareId"
              label="id"
              align="center"
              width="80"
            >
            </el-table-column>
            <el-table-column
              prop="sellingWareName"
              label="商品名"
              align="center"
            >
            </el-table-column>
            <el-table-column
              prop="sellingWareImage"
              label="图片"
              align="center"
            >
              <template #default="{ row }">
                <el-popover
                  placement="right"
                  :width="400"
                  :disabled="!row.sellingWareImage"
                  trigger="hover"
                >
                  <template #reference>
                    <div class="w-full h-full">
                      <el-image
                        class="w-full h-full"
                        v-if="row.sellingWareImage"
                        :src="row.sellingWareImage"
                        alt=""
                      />
                      <div
                        v-else
                        class="image-slot text-gray-500 h-full w-full bg-indigo-50"
                      >
                        <div>暂无图片</div>
                        <!-- <el-icon><icon-picture /></el-icon> -->
                      </div>
                    </div>
                  </template>
                  <div>
                    <el-image
                      v-if="row.sellingWareImage"
                      :src="row.sellingWareImage"
                      class="w-full h-full"
                      alt=""
                    />
                    <template v-else> 暂无图片 </template>
                  </div>
                </el-popover>
              </template>
            </el-table-column>
            <el-table-column
              prop="quoteOrderSummary"
              label="商品信息"
              align="center"
              width="300"
            >
              <template #default="{ row }">
                <div class="whitespace-pre-line text-left">
                  {{ row.quoteOrderSummary }}
                </div>
              </template>
            </el-table-column>
            <el-table-column
              prop="sellingWareTypeCode"
              label="类型"
              align="center"
            >
              <template #default="{ row }"
                ><div v-if="row.sellingWareTypeCode === 'SELL-TY-DESIGN'">
                  定制品
                </div>
                <div v-else>成品</div></template
              >
            </el-table-column>
            <el-table-column
              prop="sellingWarePerPrice"
              label="价格"
              align="center"
            >
              <template #default="{ row }">
                &yen;
                {{ row.quoteOrderAmount / 100 }}
              </template>
            </el-table-column>
            <el-table-column
              prop="sellingWareWeight"
              label="重量"
              align="center"
            />
            <el-table-column
              prop="sellingWareNum"
              label="数量"
              align="center"
            />
            <el-table-column prop="subOrderName" label="文件名" align="center">
            </el-table-column>
            <el-table-column
              prop="subOrderName"
              label="文件操作"
              align="center"
            >
              <template #default="{ row }">
                <div>
                  <el-link
                    v-if="row.subOrderFileUrl"
                    type="primary"
                    size="small"
                    target="_blank"
                    :href="row.subOrderFileUrl"
                    >预览</el-link
                  >
                </div>
                <div>
                  <el-button type="primary" link @click="replaceFile(row)"
                    >替换</el-button
                  >
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="quoteOrderNo" label="报价单" align="center">
            </el-table-column>
            <el-table-column prop="label" label="操作" align="center">
              <template #default="{ row }">
                <div>
                  <el-button
                    type="primary"
                    size="small"
                    class="mt-2"
                    @click="preFun(row)"
                    >产品预览</el-button
                  >
                </div>

                <div v-if="row.sellingWareTypeCode !== 'SELL-TY-FINISH'">
                  <el-button
                    type="primary"
                    size="small"
                    class="mt-2"
                    @click="preQuote(row.snapQuoteDetail)"
                    >报价预览</el-button
                  >
                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-col>
      </el-row>
      <el-row justify="center" class="mt-4">
        <el-col :span="18" style="border: 1px solid #cccccc; padding: 16px">
          <el-row class="float-right flex flex-col justify-between h-24">
            <div class="text-sm">
              商品总价：&yen;{{ form.orderAdvancePayAmount / 100 }}
            </div>
            <div class="text-sm">
              运费(快递)：&yen;{{ form.logisticsCostAmount / 100 }}
            </div>
            <div class="text-ml">
              实付款：<span class="text-red-700"
                >&yen;{{
                  amountFormatRatio(form.orderActualPayAmount / 100)
                }}</span
              >
            </div>
          </el-row>
        </el-col>
      </el-row>
    </div>
    <el-dialog
      v-model="preValue"
      class="w-[1200px]"
      align-center
      v-if="preValue"
    >
      <preview
        ref="productRef"
        :product-detail="ware"
        :defaultData="preList"
        isMarketBack
        :unitMap="unitMap"
        :readonly="true"
      ></preview>
    </el-dialog>
    <el-dialog v-model="dialogFile" title="替换文件" width="800px">
      <el-form>
        <el-form-item label="主订单号">
          {{ tableData.systemOrderNo }}
        </el-form-item>
        <el-form-item label="子订单名称">
          <el-input v-model="tableData.subOrderName"></el-input>
        </el-form-item>
        <el-form-item label="商品编码">
          {{ tableData.sellingWareCode }}
        </el-form-item>
        <el-form-item label="商品名称">
          {{ tableData.sellingWareName }}
        </el-form-item>
        <el-form-item label="上传文件">
          <el-upload
            class="avatar-uploader"
            :action="uploadFileUrl"
            :show-file-list="false"
            :on-success="handleAvatarSuccess"
            :before-upload="beforeAvatarUpload"
            name="multipartFiles"
            :multiple="true"
          >
            <el-button v-if="!tableData.subOrderFileUrl" type="primary"
              >点击上传文件</el-button
            >
            <div v-else>
              {{ tableData.subOrderFileUrl }}
              <el-button type="primary">点击上传文件</el-button>
            </div>
          </el-upload>
        </el-form-item>
      </el-form>
      <div class="flex justify-center">
        <el-button class="w-[200px]" type="primary" @click="replaceSubmit"
          >确定</el-button
        >
      </div>
    </el-dialog>

    <el-dialog title="详情" v-model="detailDialog" width="90vw" z-index="2000">
      <detailQuote :data="result" />
    </el-dialog>

    <!-- 修改金额 -->
    <update-money
      v-if="updatePriceFlag"
      :open="updatePriceFlag"
      @close="
        () => {
          updatePriceFlag = false
          init()
        }
      "
      :data="JSON.parse(JSON.stringify(form))"
    ></update-money>

    <!-- 自提信息 -->
    <Delivery
      v-if="updateSelfFlag"
      :open="updateSelfFlag"
      :data="JSON.parse(JSON.stringify(form))"
      @close="updateSelfFlag = false"
      @save="
        () => {
          updateSelfFlag = false
          init()
        }
      "
    />

    <!-- 修改收货地址 -->
    <AppendAddress
      v-if="updateAddressFlag"
      :open="updateAddressFlag"
      @close="
        () => {
          updateAddressFlag = false
          init()
        }
      "
      :row="JSON.parse(JSON.stringify(form))"
      @save="save"
      title="修改收货地址"
    />

    <!-- 修改配送方式 -->
    <AppendDeliveryType
      v-if="updateDeliveryTypeFlag"
      :open="updateDeliveryTypeFlag"
      @close="updateDeliveryTypeFlag = false"
      :row="JSON.parse(JSON.stringify(form))"
      @save="
        () => {
          updateDeliveryTypeFlag = false
          init()
        }
      "
      title="修改配送方式"
    ></AppendDeliveryType>

    <!-- 提交生产 -->
    <addProduce
      v-if="updateProductionFlag"
      :open="updateProductionFlag"
      @close="updateProductionFlag = false"
      @save="
        () => {
          updateProductionFlag = false
          init()
        }
      "
      :row="JSON.parse(JSON.stringify(form))"
    />

    <!-- 增加包裹/提交发货 -->
    <submitShipment
      v-if="updateSubmitShipmentFlag"
      :open="updateSubmitShipmentFlag"
      @close="updateSubmitShipmentFlag = false"
      @save="
        () => {
          updateSubmitShipmentFlag = false
          init()
        }
      "
      :row="JSON.parse(JSON.stringify(form))"
      :add="isAdd"
    />

    <!-- 添加售后 -->
    <AppendAfter
      v-if="updateAfterFlag"
      :open="updateAfterFlag"
      @close="updateAfterFlag = false"
      :row="JSON.parse(JSON.stringify(form))"
      @save="
        () => {
          updateAfterFlag = false
          init()
        }
      "
    />
  </div>
</template>
<script setup>
import { useBottomBar } from '@/hooks'
import { ElButton, ElMessage } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import { AdminAPI } from '@api/index'
import { ROUTE_NAME_ENUM, orderMenu } from '@/utils/enum'
import preview from '@qiyin/components/productPreview'
import { nestedWidgets } from '@qiyin/utils'
import Delivery from '../list/delivery.vue'
import updateMoney from '../list/upmoney.vue'

import submitShipment from '@/components/submitShipment'

// import Quotate from '@/components/Quotate'
// import detailQuote from './detailQuote'
import detailQuote from '@/components/detail'
import AppendAddress from '@/components/Adress'
import AppendAfter from '../component/appendAfter.vue'
import addProduce from '@/components/addProduce'
import AppendDeliveryType from '@/components/DeliveryType'

import { amountFormatRatio } from '@qiyin/utils'
import { pakoEncode, pakoParse } from '@qiyin/utils/string'
import { nextTick } from 'vue'
const productRef = ref()
const router = useRouter()
const route = useRoute()
const form = reactive({
  systemOrderNo: '',
  systemOrderStatus: 0,
  userId: 0,
  userAddressId: 0,
  recvName: '',
  recvPhone: '',
  recvAddressId: '',
  recvAddress: '',
  recvArea: '',
  logisticsCostAmount: 0,
  orderEstimatePayAmount: 0,
  orderAdvancePayAmount: 0,
  orderActualPayAmount: 0,
  remark: '',
  isDel: 0,
  updateVersion: 0,
  orderDetail: '',
  createTime: ''
})

const imgList = ref([])
const addflag = ref(false)
const detailDialog = ref(false)
const result = ref()
const preValue = ref(false)

const ware = ref()
const preList = ref()
const prodData = ref()
const wareData = ref()
const dialogFile = ref(false)
const tableData = ref()
const fileType = ref(['doc', 'xls', 'ppt', 'txt', 'pdf', 'xlsx'])
const flag = ref(false)
const title = ref('')
const unitMap = ref([])
const initLoading = ref(false)
const deliveryFlag = ref(false) // 自提对话框flag
const editData = ref({}) // 初始化为对象

const updatePriceFlag = ref(false)
const updateAddressFlag = ref(false)
const updateAddressTitle = ref('')
const updateProductionFlag = ref(false)
const updateSubmitShipmentFlag = ref(false)
const isAdd = ref(false)
const updateAfterFlag = ref(false)
const updateSelfFlag = ref(false)
const updateDeliveryTypeFlag = ref(false)

// 产品预览
function preFun(data) {
  preValue.value = true
  let productData = JSON.parse(pakoParse(data.snapProd))
  let wareData = JSON.parse(pakoParse(data.snapWare))
  wareData.productDetailsVo.__model = productData.__model
  // console.log('data', data)
  // console.log('productData', productData)
  // console.log('wareData', wareData)
  const nestWidgets = nestedWidgets(
    wareData?.productDetailsVo?.widgetList || [],
    wareData?.productDetailsVo?.finishedProductCode
  )
  ware.value = [
    {
      ...wareData.productDetailsVo,
      children: nestWidgets
    }
  ]

  productData.own_attr.forEach((item) => {
    if (item.attr_code == 'BA-SL') {
      item.attr_value = `${item.attr_value}`
    }
  })
  preList.value = productData

  // console.log(ware.value, 666)
}
// 报价预览
async function preQuote(data) {
  let quote = JSON.parse(pakoParse(data))
  // console.log(quote)
  // if (!quote.quoteDetailSnapshot) return ElMessage.warning("暂无详情");

  result.value = quote.firstResult[0]
  detailDialog.value = true
}

async function init() {
  initLoading.value = true
  if (!route.query?.systemOrderNo) {
    ElMessage.error('没有找到该订单')
    router.push({ name: ROUTE_NAME_ENUM.ORDER_ROUTE })
    return
  }
  const res1 = await AdminAPI.getConfig({ num: 2 })
  unitMap.value = res1.data
  const res = await AdminAPI.getOrderMainDetails({
    systemOrderNo: route.query.systemOrderNo
  })

  Object.assign(form, res.data)
  initLoading.value = false
}

async function updateStatus(val) {
  switch (val) {
    // 修改金额
    case 'updatePrice':
      updatePriceFlag.value = true
      break
    // 修改收货地址
    case 'updateAddress':
      updateAddressFlag.value = true
      break
    case 'updateDeliveryType':
      updateDeliveryTypeFlag.value = true
      break
    // 修改自提信息
    case 'updateSelf':
      if (
        !form.orderWareList[0].sellingWareTypeCode.includes('SELL-TY-FINISH') &&
        orderMenu[form.systemOrderStatus] === '已付款'
      ) {
        ElMessage.error('定制品需要先提交生产 ！')
        return
      }
      updateSelfFlag.value = true
      // console.log(form)
      break
    // 提交生产
    case 'updateProduction':
      updateProductionFlag.value = true
      break
    // 提交发货
    case 'updateSubmitShipment':
      updateSubmitShipmentFlag.value = true
      isAdd.value = false // false 是提价发货
      break
    // 新增售后
    case 'updateAfter':
      updateAfterFlag.value = true
      break
    // 新增包裹
    case 'updateAddPackage':
      updateSubmitShipmentFlag.value = true
      isAdd.value = true // false 是提价发货
      break
    // 查看物流
    case 'updateLogistics':
      router.push({
        name: 'Logistics',
        query: {
          systemOrderNo: form.systemOrderNo
        }
      })
      break
    // 售后处理
    case 'updateAftering':
      router.push({
        name: ROUTE_NAME_ENUM.AFTER_ROUTE,
        query: {
          systemOrderNo: form.systemOrderNo
        }
      })
      break
    default:
      break
  }
}

// 提交发货  或 提交生产
async function submit(run) {
  const body = {
    ...form,
    expressCode: form?.logisticsOrder?.expressCode ?? null,
    expressName: form?.logisticsOrder?.expressName ?? null
  }
  const res = await run(body)
  if (res.code === 200) {
    ElMessage.success('提交成功')
  }
  await nextTick()
  init()
}

// 修改地址
async function save(body) {
  const res = await AdminAPI.updateOrderAddress(body)
  if (res.code === 200) {
    ElMessage.success('修改地址成功')
    updateAddressFlag.value = false
    init()
  }
}

// 提价自提信息
function submitSelf() {
  editData.value = { ...form }
  deliveryFlag.value = true
}

function replaceFile(data) {
  tableData.value = data
  dialogFile.value = true
}

const uploadFileUrl = ref(
  import.meta.env.VITE_APP_BASE_API + 'app/sellingWare/upload'
)

// 上传文件
const handleAvatarSuccess = (file, res) => {
  imgList.value = [file]

  tableData.value.subOrderFileUrl = file.urls
  tableData.value.originalFilenames = file.originalFilenames
  tableData.value.subOrderName = file.originalFilenames
  // console.log(tableData.value)
  ElMessage.success('上传成功')
}

async function replaceSubmit() {
  const body = {
    ...tableData.value
  }
  const res = await AdminAPI.updateOrderFile(body)
  if (res.code === 200) {
    ElMessage.success('文件替换成功')
    dialogFile.value = false
  }
}

const beforeAvatarUpload = (file) => {
  if (fileType.value.length) {
    const fileName = file.name.split('.')
    const fileExt = fileName[fileName.length - 1]
    // console.log(fileExt)
    const isTypeOk = fileType.value.indexOf(fileExt) >= 0
    if (!isTypeOk) {
      ElMessage.error(
        `文件格式不正确, 请上传${fileType.value.join('/')}格式文件!`
      )
      return false
    }
  }
}

init()
</script>
<style lang="scss" scoped>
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

.img {
  width: 40px;
  height: 40px;
  display: block;
  margin: 0 auto;
  margin-top: 10px;
  border: 1px solid #000;
}
</style>

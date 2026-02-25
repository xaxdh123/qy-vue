<template>
  <div class="app-container">
    <p class="desltle">
      系统订单录入
    </p>
    <el-form
      ref="orderRef"
      :model="orderInfo"
      label-width="120px"
      label-position="top"
      :rules="rules1"
      class="order"
    >
      <div class="infowrap">
        <el-row :gutter="20">
          <p class="des">
            选择店铺
          </p>
          <el-col :span="24">
            <el-radio-group
              v-model="radio1"
              class="ml-4"
            >
              <el-radio
                label="1"
                size="large"
              >
                自动录入
              </el-radio>
              <el-radio
                label="2"
                size="large"
                @click="resetType"
              >
                手动录入
              </el-radio>
            </el-radio-group>
          </el-col>
          <template v-if="radio1 ==='1'">
            <el-col :span="6">
              <el-form-item
                label="店铺名称"
              >
                <el-cascader
                  v-model="options1"
                  placeholder="自定义"
                  :options="options"
                  filterable
                  class="storeName"
                  @change="selectStore"
                />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item
                label="店铺类别"
                prop="orderMerchantType"
              >
                <el-input
                  v-model="orderInfo.orderMerchantType"
                  placeholder="店铺类别"
                />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item
                label="店铺所属平台"
                prop="orderMerchantBelongType"
              >
                <el-input
                  v-model="orderInfo.orderMerchantBelongType"
                  placeholder="店铺所属平台"
                />
              </el-form-item>
            </el-col>
          </template>
          <template v-else>
            <el-col :span="6">
              <el-form-item
                label="店铺名称"
                prop="orderMerchantTitle"
              >
                <el-input
                  v-model="orderInfo.orderMerchantTitle"
                  placeholder="店铺名称"
                />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item
                label="店铺类别"
                prop="orderMerchantType"
              >
                <el-input
                  v-model="orderInfo.orderMerchantType"
                  placeholder="店铺类别"
                />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item
                label="店铺所属平台"
                prop="orderMerchantBelongType"
              >
                <el-input
                  v-model="orderInfo.orderMerchantBelongType"
                  placeholder="店铺所属平台"
                />
              </el-form-item>
            </el-col>
          </template>
        </el-row>
      </div>
      <div class="infowrap">
        <label
          for=""
          class="des"
        >订单信息</label>
        <el-row>
          <el-col :span="6">
            <el-form-item
              label="原始订单号"
              prop="fkOriginOrderNo"
            >
              <el-input
                v-model.string="orderInfo.fkOriginOrderNo"
                placeholder="原始订单号"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="三方订单号">
              <el-input
                v-model="orderInfo.snapThirdOrderNo"
                placeholder="三方订单号"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="来源平台"
              prop="fromPlatformName"
            >
              <el-input
                v-model="orderInfo.fromPlatformName"
                placeholder="来源平台"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="订单应收金额"
              prop="amountOrderNominal"
            >
              <el-input
                v-model.number="orderInfo.amountOrderNominal"
                placeholder="订单应收金额"
              >
                <template #append>
                  元
                </template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="6">
            <el-form-item
              label="系统文字标签"
              prop="systemFlagMarks"
            >
              <el-input
                v-model="orderInfo.systemFlagMarks"
                placeholder="系统文字标签"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="系统单标记旗帜颜色"
              prop="systemFlagColors"
            >
              <div class="Color">
                <span class="selectColor" />
                <el-select
                  v-model="orderInfo.systemFlagColors"
                  @change="selectColor(orderInfo.systemFlagColors)"
                >
                  <el-option
                    v-for=" item in color"
                    :key="item"
                    :label="item"
                    :value="item"
                    :style="{color:item}"
                  >
                    <template v-if="item !=='无' ">
                      <span class="iconfont icon-qi" />
                    </template>
                    <template v-else>
                      <span>无</span>
                    </template>
                  </el-option>
                </el-select>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="系统单号">
              <el-input
                v-model="orderInfo.systemOrderNo"
                placeholder="系统单号"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="系统单携带设计稿信息"
              prop="systemOrderImages"
            >
              <el-input
                v-model="orderInfo.systemOrderImages"
                placeholder="系统单携带设计稿信息"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="系统订单备注">
              <el-input
                v-model="orderInfo.orderRemark"
                type="textarea"
                placeholder="请输入系统单备注"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </div>
      <div class="infowrap">
        <label
          for=""
          class="des"
        >物流信息</label>
        <el-row>
          <el-col :span="6">
            <el-form-item
              label="收货人姓名"
              prop="orderExpress[0].orderRecvName"
            >
              <el-input
                v-model="orderInfo.orderExpress[0].orderRecvName"
                placeholder="收货人姓名"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="收货人手机"
              prop="orderExpress[0].orderRecvPhone"
            >
              <el-input
                v-model="orderInfo.orderExpress[0].orderRecvPhone"
                placeholder="收货人手机"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="6">
            <el-form-item
              label="收货人省份"
              prop="province"
            >
              <el-select
                v-model="orderInfo.province"
                name="province"
                @change="citySelect(orderInfo.province)"
              >
                <el-option
                  v-for=" item in regionData"
                  :key="item.value"
                  :label="item.label"
                  :value="item.label"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="收货人城市"
              prop="city"
              class="el-option"
            >
              <el-select
                v-model="orderInfo.city"
                :disabled="disabled"
                @change="countySelect(orderInfo.city)"
              >
                <el-option
                  v-for=" item in city2"
                  :key="item.value"
                  :label="item.label"
                  :value="item.label"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="收货人区/县"
              prop="county"
            >
              <el-select
                v-model="orderInfo.county"
                :disabled="disabled2"
              >
                <el-option
                  v-for=" item in county2"
                  :key="item.value"
                  :label="item.label"
                  :value="item.label"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item
              label="收货人详细地址"
              prop="orderExpress[0].orderRecvAddr"
            >
              <el-input
                v-model="orderInfo.orderExpress[0].orderRecvAddr"
                type="textarea"
                placeholder="请输入收货人详细地址"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-table
          :data="tableLogistics"
          style="width: 100%"
          height="200"
          border
        >
          <el-table-column
            fixed
            prop="orderExpressCompany"
            label="物流公司"
          >
            <template #default="scope">
              <el-input
                v-model="scope.row.orderExpressCompany"
                placeholder="物流公司"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="orderExpressFee"
            label="物流费"
          >
            <template #default="scope">
              <el-input
                v-model="scope.row.orderExpressFee"
                placeholder="物流费"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="orderExpressNo"
            label="物流单号"
          >
            <template #default="scope">
              <el-input
                v-model="scope.row.orderExpressNo"
                placeholder="物流单号"
              />
            </template>
          </el-table-column>
          <el-table-column
            fixed="right"
            label="操作"
            width="220"
          >
            <template #default="scope">
              <el-button
                link
                type="primary"
                size="small"
                @click.prevent="deleteRow(scope.$index)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
          <el-table-column
            fixed="right"
            width="40"
          >
            <template #header>
              <el-tooltip
                class="box-item"
                effect="dark"
                content="添加物流信息"
                placement="top-start"
              >
                <el-icon
                  style="cursor: pointer;"
                  @click="onAddItem"
                >
                  <Plus />
                </el-icon>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="infowrap">
        <label
          for=""
          class="des"
        >货品信息</label>
        <el-table
          :data="tableData"
          style="width: 100%"
          height="200"
          border
        >
          <el-table-column
            label="spu 编码"
            prop="productSpuCode"
            width="100"
          />
          <el-table-column
            label="spu 名称"
            prop="productSpuName"
            width="100"
          />
          <el-table-column
            label="sku 编码"
            prop="productSkuCode"
            width="100"
          />
          <el-table-column
            label="sku 名称"
            prop="productSkuName"
            width="100"
          />
          <el-table-column
            label="父sku名称"
            prop="productParentName"
            width="100"
          />
          <el-table-column
            label="货品分类"
            prop="productCategory"
            width="100"
          />
          <el-table-column
            label="采购数量"
            prop="nominalCount"
            width="100"
          />
          <el-table-column
            label="货品金额"
            prop="productAmount"
            width="100"
          />
          <el-table-column
            label="属性值"
            prop="snapPropJson"
            width="220"
          />
          <el-table-column
            label="生产相关备注"
            prop="productRemark"
            width="220"
          />
          <el-table-column
            fixed="right"
            label="操作"
          >
            <template #default="scope">
              <el-button
                link
                type="primary"
                size="small"
                @click.prevent="deleteTableRow(scope.$index)"
              >
                删除
              </el-button>
              <el-button
                link
                type="primary"
                size="small"
                @click.prevent="edit(scope.$index)"
              >
                修改
              </el-button>
            </template>
          </el-table-column>
          <el-table-column
            fixed="right"
            width="40"
          >
            <template #header>
              <el-tooltip
                class="box-item"
                effect="dark"
                content="添加货品信息"
                placement="top-start"
              >
                <el-icon
                  style="cursor: pointer;"
                  @click="addPro"
                >
                  <Plus />
                </el-icon>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-form>
    <!-- 增加货品 -->
    <el-dialog
      v-model="open"
      :title="title"
      width="1200px"
      append-to-body
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="80px"
        label-position="top"
      >
        <el-row>
          <el-col :span="12">
            <el-form-item
              label="spu 编码"
              prop="productSpuCode"
            >
              <el-input
                v-model="form.productSpuCode"
                placeholder="请输入spu 编码"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              label="spu 名称"
              prop="productSpuName"
            >
              <el-input
                v-model="form.productSpuName"
                placeholder="请输入spu 名称"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item
              label="sku 编码"
              prop="productSkuCode"
            >
              <el-input
                v-model="form.productSkuCode"
                placeholder="请输入sku 编码"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              label="sku 名称"
              prop="productSkuName"
            >
              <el-input
                v-model="form.productSkuName"
                placeholder="请输入sku 名称"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item
              label="父SKU"
              prop="productParentName"
            >
              <el-select
                id=""
                v-model="form.productParentName"
                name=""
              >
                <el-option
                  v-for=" item in parent"
                  :key="item"
                  :label="item"
                  :value="item"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              label="货品分类"
              prop="productCategory"
            >
              <el-input
                v-model="form.productCategory"
                placeholder="请输入货品分类"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item
              label="采购数量"
              prop="nominalCount"
            >
              <el-input
                v-model="form.nominalCount"
                placeholder="请输入采购数量"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              label="货品金额"
              prop="productAmount"
            >
              <el-input
                v-model.number="form.productAmount"
                placeholder="请输入货品金额"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item
              label="属性值"
              prop="snapPropJson"
            >
              <el-input
                v-model="form.snapPropJson"
                type="textarea"
                placeholder="请输入属性值"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item
              label="生产相关备注"
              prop="productRemark"
            >
              <el-input
                v-model="form.productRemark"
                type="textarea"
                placeholder="请输入内容"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button
            type="primary"
            @click="submitPro ()"
          >
            确 定
          </el-button>
          <el-button @click="cancel">
            取 消
          </el-button>
        </div>
      </template>
    </el-dialog>
    <qy-dialog
      v-model="loadSetupDialog"
      title="加载保存内容"
      width="300px"
      :layout="false"
      @cancel="inited = true"
    >
      <span>是否加载上次保存的内容</span>
      <template #footer>
        <span class="dialog-footer">
          <el-button
            type="danger"
            @click="() => {
              removeSetup()
              loadSetupDialog = false
            }"
          >舍弃</el-button>
          <el-button
            type="primary"
            @click="() => {
              loadSetup()
              loadSetupDialog = false
            }"
          >
            加载
          </el-button>
        </span>
      </template>
    </qy-dialog>
  </div>
</template>

<script setup name="Order" lang="jsx">
import { listOrder, addOrder } from '@/api/system/order'
import { regionData } from 'element-china-area-data'
import { useBottomBar } from '@/hooks'
import { ElButton } from 'element-plus'
import { onMounted, toRaw } from 'vue'

const { proxy } = getCurrentInstance()
const submitLoading = ref(false)

const loadSetupDialog = ref(false)
const radio1 = ref('1') // 默认手动录入
const flag = ref() // 修改货品的下标标记
const disabled = ref(true) // 城市选择是否能选择
const disabled2 = ref(true) // 县区选择是否能选择
const title = ref('添加货品') // title 为添加用户
const search = ref([]) // 缓存店铺信息 用店铺筛选
const city2 = ref() // 城市选项
const temp = ref() // 缓存sku名称
const county2 = ref() // 县城选项
const loading = ref(false) // 点击提交录入 是否加载icon
const options = ref([]) // 店铺名称下拉选项内容
const options1 = ref([]) // 店铺名称选择的值
const data = reactive({
  tableLogistics: [], // 物流单号
  form: {}, // 货品弹出框
  rules: {
    nominalCount: [{ required: true, message: '采购数量不能为空', trigger: 'blur' }],
    productAmount: [{ required: true, message: '货品金额不能为空', trigger: 'blur' }, { type: 'number', message: '请输入数字' }],
    productSkuCode: [{ required: true, message: 'sku 编码不能为空', trigger: 'blur' }],
    productCategory: [{ required: true, message: '货品分类不能为空', trigger: 'blur' }],
    productSkuName: [{ required: true, message: 'sku 名称不能为空', trigger: 'blur' }],
    snapPropJson: [{ required: true, message: '属性值不能为空', trigger: 'blur' }]
  }, // 货品表单验证规则
  orderInfo: {
    amountOrderNominal: null, // 订单金额
    fkOriginOrderNo: null,
    fromPlatformName: null,
    orderRemark: null,
    orderExpress: [{}],
    productMain: [],
    orderMerchantCode: null,
    snapThirdOrderNo: null,
    systemFlagColors: null,
    systemFlagMarks: null,
    systemOrderImages: null,
    systemOrderNo: null,
    systemOrderStatus: null,
    orderMerchantBelongType: null,
    orderMerchantTitle: null,
    orderMerchantType: null
  },
  rules1: {
    province: [{ required: true, message: '省份不能为空', trigger: 'blur' }],
    county: [{ required: true, message: '区/县不能为空', trigger: 'blur' }],
    city: [{ required: true, message: '城市不能为空', trigger: 'blur' }],
    amountOrderNominal: [{ required: true, message: '订单金额不能为空', trigger: 'blur' }, { type: 'number', message: '请输入数字' }],
    orderMerchantBelongType: [{ required: true, message: '所属类型不能为空', trigger: 'blur' }],
    orderMerchantTitle: [{ required: true, message: '店铺名称不能为空', trigger: 'blur' }],
    orderMerchantType: [{ required: true, message: '店铺类型不能为空', trigger: 'blur' }],
    fkOriginOrderNo: [{ type: 'string', required: true, message: '原始订单号不能为空', trigger: 'blur' }],
    'orderExpress[0].orderRecvAddr': [{ required: true, message: '收货人详细地址不能为空', trigger: 'blur' }],
    'orderExpress[0].orderRecvName': [{ required: true, message: '收货人姓名不能为空', trigger: 'blur' }],
    'orderExpress[0].orderRecvPhone': [{ required: true, message: '收货人手机不能为空', trigger: 'blur', pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/ }],
    orderMerchantCode: [{ required: true, message: '三方店铺不能为空', trigger: 'blur' }]
  }, // 订单验证规则
  tableData: [] // 货品信息表格
})
const open = ref(false) // 新增货品框 是否弹出
const parent = ref([]) // 缓存父sku
const color = ref(['无', 'red', 'yellow', 'green', 'blue', 'purple', 'cyan', 'gray'])

const { form, rules, orderInfo, rules1, tableData, tableLogistics } = toRefs(data)

defineExpose({
  ...useBottomBar((h) => {
    return h('div', {}, [
      h(ElButton, {
        type: 'primary',
        loading: submitLoading.value,
        onClick () {
          submitForm()
        }
      }, { default: () => '提交' }),
      h(ElButton, {
        onClick () {
          submitLocal()
        }
      }, { default: () => '保存' })
    ])
  })
})

/** 查找店铺编码 店铺筛选 */
function selectStore (val) {
  const val1 = toRaw(val)
  search.value.forEach((item) => {
    if (val1[0] === item.orderMerchantTitle) {
      orderInfo.value.orderMerchantCode = item.orderMerchantCode
      orderInfo.value.orderMerchantType = item.orderMerchantType
      orderInfo.value.orderMerchantBelongType = item.orderMerchantBelongType
    }
  })
}
/** 查询店铺列表 */
function getList () {
  // 判断是否有 本地缓存
  // localStorage.clear()
  // if (typeof (localStorage.local) !== 'undefined') {
  //   const local = JSON.parse(localStorage.getItem('local'))
  //   tableLogistics.value = local.orderExpress
  //   tableData.value = local.product
  //   options1.value = local.options1
  //   orderInfo.value = local.form
  //   parent.value = local.parent
  // }
  listOrder().then(res => {
    search.value = res.data
    res.data.forEach((item) => {
      options.value.push({
        value: item.orderMerchantTitle,
        label: item.orderMerchantTitle
      })
    })
  }).catch(err => console.log(err))
}
/**  提交保存 */
function submitLocal () {
  const local = {
    product: tableData.value,
    form: orderInfo.value,
    orderExpress: tableLogistics.value,
    options1: options1.value,
    parent: parent.value
  }
  localStorage.setItem('local', JSON.stringify(local))
  proxy.$modal.msgSuccess('货品保存成功')
  loading.value = false
}
/** 提交录入 */
function submitForm () {
  loading.value = true
  proxy.$refs.orderRef.validate(valid => {
    if (valid) {
      // 判断物流单号或货品信息是否没有
      if (tableLogistics.value.length > 0 && tableData.value !== 0) {
        orderInfo.value.orderExpress = tableLogistics.value
        orderInfo.value.productMain = tableData.value
        addOrder(orderInfo.value).then(res => {
          if (res.code === 200) {
            loading.value = false
            proxy.$modal.msgSuccess('货品录入成功')
            resetOrder()
            resetTable()
          }
        }).catch(err => console.log(err))
      } else {
        proxy.$modal.msgSuccess('请输入物流信息或货品信息')
        loading.value = false
      }
    } else {
      proxy.$modal.msgSuccess('请输入必填内容')
      loading.value = false
    }
  })
}
/** 重置 */
function resetOrder () {
  orderInfo.value = {
    amountOrderNominal: null, // 订单金额
    fkOriginOrderNo: null,
    fromPlatformName: null,
    orderRemark: null,
    orderExpress: [{}],
    productMain: [],
    orderMerchantCode: null,
    snapThirdOrderNo: null,
    systemFlagColors: null,
    systemFlagMarks: null,
    systemOrderImages: null,
    systemOrderNo: null,
    systemOrderStatus: null,
    orderMerchantBelongType: null,
    orderMerchantTitle: null,
    orderMerchantType: null
  }
  const color = document.getElementsByClassName('selectColor')[0]
  color.style.display = 'none'
}
function resetForm () {
  form.value = {
    nominalCount: null,
    productCategory: null,
    productParentName: null,
    productRemark: null,
    productSkuCode: null,
    productSkuName: null,
    productSpuCode: null,
    productSpuName: null,
    snapPropJson: null,
    productAmount: null
  }
}
function resetTable () {
  tableLogistics.value = []
  tableData.value = []
  disabled.value = true
  disabled2.value = true
  city2.value = []
  county2.value = []
  parent.value = []
}

/** 添加货品按钮操作 */
function submitPro () {
  proxy.$refs.formRef.validate(valid => {
    if (valid) {
      if (title.value === '添加货品') {
        tableData.value.push(form.value) // 表格数据
        parent.value.push(form.value.productSkuName) // 父sku选项内容更新
        proxy.$modal.msgSuccess('货品添加成功')
        parent.value = fn(parent.value) // 数据筛选
      } else {
        // 更改子sku选项
        for (const key in tableData.value) {
          if (tableData.value[key].productParentName === temp.value) {
            tableData.value[key].productParentName = form.value.productSkuName
          }
        }
        // 更新表格数据
        tableData.value[flag] = form.value
        // 更新父SKU选项内容
        parent.value = fn(parent.value, flag.value, form.value.productSkuName)
        proxy.$modal.msgSuccess('货品修改成功')
      }
      // 表单重置
      resetForm()
      open.value = false
    } else {
      proxy.$modal.msgSuccess('请输入必填内容')
    }
  })
}
/** 父SUK选择更新 数据筛选 */
function fn (arr, flag, productSkuName) {
  const newArr = []
  arr.sort((a, b) => {
    return a - b
  })
  arr.forEach((val, index) => {
    if (val !== arr[index + 1]) {
      newArr.push(val)
    }
    if (index === flag) {
      newArr[index] = productSkuName
    }
  })
  return newArr
}
/** 删除 父SUK选择更新 */
function updateparent (arr, flag) {
  const newArr = []
  arr.sort((a, b) => {
    return a - b
  })
  arr.forEach((val, index) => {
    if (val !== arr[index + 1]) {
      newArr.push(val)
    }
    if (val === flag) {
      newArr.splice(index, 1)
    }
  })
  return newArr
}
/** 添加 货品 */
function addPro () {
  open.value = true
  title.value = '添加货品'
}
/** 删除 货品 */
const deleteTableRow = (index) => {
  // 更新父SUK 选项
  parent.value = updateparent(parent.value, tableData.value[index].productSkuName)
  // 更新子SKU值
  for (const key in tableData.value) {
    if (tableData.value[key].productParentName === tableData.value[index].productSkuName) {
      tableData.value[key].productParentName = null
    }
  }
  // 更新货品数据
  tableData.value.splice(index, 1)
}
/** 修改货品 */
function edit (val) {
  title.value = '修改货品'
  temp.value = tableData.value[val].productSkuName
  form.value = tableData.value[val]
  open.value = true
  flag.value = val
}
/** 取消添加货品按钮操作 */
function cancel () {
  open.value = false
  resetForm()
}
/** 添加新一项物流信息 */
function onAddItem () {
  if (orderInfo.value.city !== undefined && orderInfo.value.county !== undefined && orderInfo.value.province !== undefined) {
    tableLogistics.value.push(
      {
        orderExpressCompany: null,
        orderExpressFee: null,
        orderExpressNo: null,
        orderRecvAddr: orderInfo.value.orderExpress[0].orderRecvAddr,
        orderRecvArea: orderInfo.value.county,
        orderRecvCity: orderInfo.value.city,
        orderRecvName: orderInfo.value.orderExpress[0].orderRecvName,
        orderRecvPhone: orderInfo.value.orderExpress[0].orderRecvPhone,
        orderRecvProvince: orderInfo.value.province
      }
    )
  } else {
    proxy.$modal.msgSuccess('请先输入省/市/区')
  }
}
/** 删除 物流 */
const deleteRow = (index) => {
  tableLogistics.value.splice(index, 1)
}

/** 选择城市 */
function citySelect (val) {
  orderInfo.value.city = null
  orderInfo.value.county = null
  disabled.value = false
  disabled2.value = true
  regionData.forEach(item => {
    if (item.label === val) {
      city2.value = item.children
    }
  })
}
/** 选择县 */
function countySelect (val) {
  disabled2.value = false
  city2.value.forEach(item => {
    if (item.label === val) {
      county2.value = item.children
    }
  })
}
/** 现实选中的颜色 */
function selectColor (val) {
  const color = document.getElementsByClassName('selectColor')[0]
  color.innerHTML = '<span class="iconfont icon-qi" />'
  color.style.display = 'block'
  color.style.color = val
  if (val === '无') {
    color.innerHTML = '无'
    color.style.color = '#606266'
    color.style.display = 'block'
  }
}
/** 手动选择更新数据  */
function resetType () {
  orderInfo.value.orderMerchantType = null
  orderInfo.value.orderMerchantBelongType = null
}
function loadSetup () {
  let setup
  try {
    setup = JSON.parse(localStorage.getItem('local'))
  } catch (e) {
    removeSetup()
    
    ElMessage.error('读取保存失败')
    loadSetupDialog.value = false
  }
  tableLogistics.value = setup.orderExpress
  tableData.value = setup.product
  options1.value = setup.options1
  orderInfo.value = setup.form
  parent.value = setup.parent
}

function removeSetup () {
  localStorage.removeItem('local')
}
async function init () {
  const setup = localStorage.getItem('local')
  if (setup) loadSetupDialog.value = true
}
init()
/** 挂载完成 */
onMounted(() => {
  if (orderInfo.value.systemFlagColors) {
    selectColor(orderInfo.value.systemFlagColors)
  }
})
onUnmounted(() => {
  localStorage.clear()
})
getList()
selectStore()
</script>
<style scoped>
  .el-row:last-child {
    margin-bottom: 0;
  }
  .el-col {
    border-radius: 4px;
  }
  .grid-content {
    border-radius: 4px;
    min-height: 36px;
  }
  .desltle {
    font-size: 16px;
    font-weight: 800;
    margin-top: 0;
    margin-bottom: 15px;
  }
  .des {
    font-size: 14px;
    font-weight: 800;
    margin:0;
    margin-bottom: 10px;
    display: block;
    width: 100%;
  }
  .el-col-24 {
    margin-bottom: 10px;
  }
  .el-dialog__footer {
    text-align: center;
  }
  .el-input--default{
    max-width: 70% !important;
  }
  .el-form-item__label{
    font-size: 12px !important;
  }
  .el-textarea{
    width: 100%;
  }
  .infowrap{
    border: 1px solid rgba(6, 6, 6, .3);
    margin-bottom: 20px;
    padding: 20px;
  }
  .primary {
    display: inline-block;
    width: 80%;
  }
.el-select{
  width: 70% !important;
}
/* 穿透 */
:deep(.el-cascader){
  width: 70% !important;
}
.el-table{
  z-index: 1;
}
.order{
  position: relative;
}
.submit{
  position: relative;
  bottom: 20px;
  right: 75px;
}
:deep(.el-table__empty-text){
  line-height: 160px !important;
}
.Color{
  width: 100%;
  position: relative;
}
.selectColor{
  position: absolute;
  z-index: 2;
  width: 45px;
  height: 90%;
  background-color: #fff;
  left: 10px;
  top: 2px;
  display: none;
}
</style>

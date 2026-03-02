<template>
  <div v-if="error">
    <div class="flex w-[500px] sm:!w-[350px] mx-auto mt-20">
      <el-input
        placeholder="输入客户名称或手机号"
        v-model="inputStr"
        @keyup.enter="handleConfirm()"
      ></el-input>
      <el-button class="ml-2" @click="handleConfirm()">确认</el-button>
    </div>
    <el-empty :description="error"></el-empty>
  </div>
  <div v-else-if="!loading" class="customer-detail sm:!p-0">
    <el-alert v-if="error" :title="error" type="error" class="mb-4" />

    <!-- Top: customer info form (non-numeric fields) -->
    <el-card class="mb-4 !shadow-none">
      <div class="flex justify-between mb-4">
        <div class="flex items-center w-full">
          <div class="text-lg font-medium text-nowrap">客户信息</div>
          <el-select
            class="basis-[300px] ml-4"
            filterable
            placeholder="请选择店铺"
            :model-value="params.shopName"
            @change="
              (val) => {
                params.shopName = val
                init()
              }
            "
          >
            <el-option
              v-for="shop in userStore.shops?.map((i) => ({
                label: i.shopName,
                value: i.shopName
              }))"
              :key="shop.value"
              :label="shop.label"
              :value="shop.value"
            ></el-option>
          </el-select>
        </div>

        <el-button @click="handleEdit">修改</el-button>
      </div>

      <el-form
        :model="customerHistory"
        class="sm:[&_.el-form-item]:mb-1"
        label-width="90px"
        :inline="false"
      >
        <div class="grid grid-cols-2">
          <div class="w-full">
            <el-form-item label="店铺名称">
              <div>{{ customerHistory.storeName || '-' }}</div>
            </el-form-item>
          </div>
          <div class="w-full">
            <el-form-item label="客户名称">
              <div>{{ customerHistory.customerName || '-' }}</div>
            </el-form-item>
          </div>

          <div class="w-full">
            <el-form-item label="联系人">
              <div>{{ customerHistory.contactPerson || '-' }}</div>
            </el-form-item>
          </div>
          <div class="w-full">
            <el-form-item label="联系方式">
              <div>{{ customerHistory.phone || '-' }}</div>
            </el-form-item>
          </div>

          <div class="w-full">
            <el-form-item label="地址">
              <div>{{ customerHistory.address || '-' }}</div>
            </el-form-item>
          </div>
          <div class="w-full">
            <el-form-item label="公司规模">
              <div>{{ customerHistory.companySize || '-' }}</div>
            </el-form-item>
          </div>

          <div class="w-full">
            <el-form-item label="主营产品">
              <div>{{ customerHistory.mainProducts || '-' }}</div>
            </el-form-item>
          </div>
          <div class="w-full">
            <el-form-item label="负责人员">
              <div>{{ customerHistory.createName || '-' }}</div>
            </el-form-item>
          </div>

          <el-col :span="24">
            <el-form-item label="核心目标">
              <div>{{ customerHistory.coreGoals || '-' }}</div>
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item label="关键问题">
              <div>{{ customerHistory.keyIssues || '-' }}</div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="工艺备注">
              <div>
                {{ customerHistory.processNotes || '-' }}
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="包装备注">
              <div>
                {{ customerHistory.packagingNotes || '-' }}
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="印刷备注">
              <div>
                {{ customerHistory.printingNotes || '-' }}
              </div>
            </el-form-item>
          </el-col>
        </div>
      </el-form>
    </el-card>

    <!-- Middle: numeric stats -->
    <div
      class="mb-4 flex w-full justify-between sm:!grid sm:!grid-cols-3 gap-2"
    >
      <div
        v-for="(item, idx) in numericStats"
        class="w-full sm:mr-4"
        :key="idx"
      >
        <el-card class="stat-card text-center !shadow-none">
          <CountUp :end-value="+item.value" class="text-xl" />
          <div class="text-sm text-gray-500 mt-1">{{ item.label }}</div>
        </el-card>
      </div>
    </div>

    <!-- Bottom: orders table -->
    <el-card class="sm:[&_.el-card\_\_body]:!p-1 !shadow-none">
      <div class="text-lg font-medium mb-2">订单列表</div>
      <el-table
        :data="orders"
        border
        stripe
        style="width: 100%"
        default-expand-all=""
      >
        <el-table-column type="expand">
          <template #default="props">
            <el-table
              :data="props.row.produceFlowList"
              border
              v-if="props.row?.produceFlowList?.length > 0"
            >
              <expand-cols />
            </el-table>
          </template>
        </el-table-column>
        <refOidCols />
        <el-table-column prop="posCode" label="渠道" />
        <el-table-column prop="openBuyerNick" label="买家" />
        <el-table-column
          prop="totalFee"
          label="订单金额"
          :formatter="(r, c, v) => amountFormatter(v / 100)"
        />
        <el-table-column
          prop="payment"
          label="实付"
          :formatter="(r, c, v) => amountFormatter(v / 100)"
        />
        <el-table-column
          prop="orderTime"
          label="下单时间"
          :formatter="timeFormat"
        />
        <el-table-column
          prop="orderStatus"
          label="状态"
          :formatter="
            (r, c, v) => {
              return orderStatus.find((i) => i.value === v)?.label
            }
          "
        />
        <cols />
      </el-table>
    </el-card>
  </div>
  <div v-else>
    <el-skeleton :rows="15" animated />
  </div>
</template>
<script setup lang="jsx" name="CustomerDetail">
import { ErpAfterSalesStatisticsAPI, FlowAPI } from '@/api/__generated__'
import {
  amountFormat,
  amountFormatter,
  getSystem,
  timeFormat
} from '@qiyin/utils'
import { useUrlSearchParams } from '@vueuse/core'
import to from 'await-to-js'
import dayjs from 'dayjs'
import { ref, computed } from 'vue'
import CountUp from '@qiyin/components/CountUp'
import { useCol, useCreateInstance, useReload } from '@qiyin/hooks'
import { orderStatus } from '@/views/box/relation/jsonConfig'
import { ElMessage } from 'element-plus'
import useUserStore from '@/store/modules/user'
import editComponent from '../afterSalesStatistics/edit'
import qyDialog from '@qiyin/components/qyDialog'

const error = ref()
const loading = ref(false)
const router = useRouter()
const params = useUrlSearchParams()
const customerHistory = ref({})
const orders = ref([])
const btnLoading = ref(false)
const inputStr = ref('')
const userStore = useUserStore()
const createInstance = useCreateInstance()
const isMobile = computed(() => window.innerWidth <= 768)
window.addEventListener('resize', () => {
  isMobile.value = window.innerWidth <= 768
})

const { cols } = useCol([
  {
    label: '操作',
    type: 'menu-horizontal',
    fixed: 'right',
    menus: [
      {
        label: '录单',
        function({ row }) {
          router.push({
            name: 'ErpTansformOrder',
            query: {
              orderOrigin: row.refOid
            }
          })
        }
      }
    ]
  }
])
const { cols: refOidCols } = useCol([
  {
    label: '订单号',
    copy: true,
    prop: 'refOid',
    showOverflowTooltip: isMobile.value
  }
])
const { cols: expandCols } = useCol(
  [
    {
      label: '生产单号',
      prop: 'flowProduceNo',
      copy: true
    },
    {
      label: '产品名称',
      prop: 'flowProductName'
    },
    {
      label: '数量',
      prop: 'productRealNum'
    },
    {
      label: '产品规格',
      prop: 'productSimpleInfo'
    },
    {
      label: '材质',
      prop: 'productSimpleMaterial'
    },
    {
      label: '工艺',
      prop: 'productSimpleCraft'
    },
    {
      label: '最新进度',
      prop: 'flowLastestProgressInfo',
      renderHeader() {
        return (
          <div>
            最新进度<span class="text-red-500 pl-2">[点击查看详情]</span>
          </div>
        )
      },
      render(h, { row }) {
        return (
          <div
            class="text-blue-500 font-bold text-xs cursor-pointer "
            onClick={() => {
              searchDetail(row.systemOrderNoInfo, 'systemOrderNo')
            }}
          >
            {row.flowLastestProgressInfo ?? '进度未更新'}
          </div>
        )
      }
    },
    {
      label: '更新时间',
      prop: 'flowLastestProgressTime',
      formatter: timeFormat
    },
    {
      label: '创建时间',
      prop: 'createTime',
      formatter: timeFormat
    },
    {
      label: '创建人',
      type: 'profile',
      prop: 'flowCreateUserName',
      profiles: ({ row }) => [
        {
          label: row.flowCreateUserName,
          value: row.flowCreateUser
        }
      ]
    },
    {
      label: '设计图',
      type: 'image',
      prop: 'designList',
      image: {
        formatter(row) {
          return row.filter(Boolean)?.map((design) => design.designImage)
        }
      }
    },
    {
      label: '操作',
      type: 'menu-horizontal',
      fixed: 'right',
      menus: ({ row }) => {
        return [
          row?.flowMarkList.split(',').includes('MARK-MAIN-DY')
            ? {}
            : async function ({ row }, { setLoading }) {
                if (row.flowMarkList.split(',').includes('MARK-MAIN-DY')) {
                  return ElMessage.error('打样单不能打样')
                }
                createInstance((destroy) => {
                  const num = ref(1)
                  return (
                    <qyDialog
                      title="打样提示"
                      width="500px"
                      modelValue={true}
                      onConfirm={async () => {
                        if (!num.value) return
                        setLoading(true)
                        const [err, res] = await to(
                          FlowAPI.copyDyFlow({
                            produceFlowId: row.produceFlowId,
                            productRealNum: num.value
                          })
                        )
                        if (!err) {
                          ElMessage.success('创建打样单成功')
                          init()
                        }
                        setLoading(false)
                        destroy()
                      }}
                      onCancel={destroy}
                    >
                      <div class="flex items-center gap-x-2">
                        <div class="text-nowrap">请输入打样货品数量:</div>
                        <ElInput v-model={num.value}></ElInput>
                      </div>
                    </qyDialog>
                  )
                })
              }
        ]
      }
    }
  ],
  { showOverflowTooltip: true }
)

async function handleConfirm() {
  if (!inputStr.value) return

  const [err, res] = await to()
}

function searchDetail(data, key) {
  const { destroy } = createInstance(
    <qyDialog
      width="80vw"
      modelValue={true}
      show-fullscreen
      title="生产详情"
      onCancel={() => destroy()}
    >
      <div class="h-[80vh] w-full">
        <iframe
          class="h-full w-full"
          src={`${getSystem(
            'production'
          )}order/orderList?${key}=${data}&no_layout=1&timeSort=1`}
          frameborder="0"
        ></iframe>
      </div>
    </qyDialog>
  )
}

async function saveItem(modelForm, destroy, detailId) {
  if (detailId) {
    const [err, res] = await to(
      ErpAfterSalesStatisticsAPI.update(modelForm, detailId)
    )
    if (!err) {
      ElMessage.success('修改成功')
      init()
    } else {
      ElMessage.error(res.msg)
    }
  }
  btnLoading.value = false
  destroy()
}

function handleEdit() {
  const editRef = ref()
  const detailId = customerHistory.value.id
  createInstance((destroy) => (
    <qyDialog
      width={'1000px'}
      modelValue={true}
      confirmProps={computed(() => ({
        loading: btnLoading.value
      }))}
      show-fullscreen={false}
      title={'编辑客户'}
      onCancel={() => destroy()}
      onConfirm={async () => {
        const validNodes = await editRef?.value.validate()
        if (validNodes) {
          const { modelForm } = editRef.value
          btnLoading.value = true
          saveItem(modelForm, destroy, detailId)
        }
      }}
    >
      <editComponent ref={editRef} detailId={detailId} />
    </qyDialog>
  ))
}

async function init() {
  const { customerId, customerName, openBuyerId } = useUrlSearchParams()
  if (!(customerId || customerName || openBuyerId)) {
    error.value = 'url中缺少参数'
  }
  loading.value = true
  const shopNameParams = params.shopName.split(',').filter(Boolean)
  let err, res
  ;[err, res] = await to(
    ErpAfterSalesStatisticsAPI.getCustomerHistory({
      customerId,
      customerName,
      openBuyerId,
      shopName: shopNameParams
    })
  )
  if (!err) {
    customerHistory.value = res.data ?? {}
  }
  ;[err, res] = await to(
    ErpAfterSalesStatisticsAPI.getS3OrderByCustomer({
      shopName: shopNameParams,
      customerId,
      customerName,
      openBuyerId
    })
  )
  if (!err) {
    orders.value = res.data
  }
  loading.value = false
}

onMounted(() => {
  init()
})

useReload(['customerName', 'shopName', 'customerId'], () => {
  init()
})

const numericStats = computed(() => {
  const h = customerHistory.value || {}

  return [
    { label: 'S3 订单数', value: h.s3OrderCount ?? 0 },
    { label: '退款笔数', value: h.refundCount ?? 0 },
    { label: '售后笔数', value: h.relationCount ?? 0 },
    { label: 'S3 订单金额', value: h.s3OrderTotal / 100 || 0 },
    { label: '退款金额', value: h.refundTotal / 100 || 0 },
    { label: '售后金额', value: h.relationTotal / 100 || 0 }
  ]
})
</script>
<style scoped lang="scss">
:deep(.el-table .cell) {
  padding: 0;
  text-align: center;
}
</style>

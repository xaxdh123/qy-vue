<template>
  <div>
    <div v-compute>
      <el-form
        size="small"
        v-bind="getFormProps()"
        ref="formRef"
        label-position="top"
      >
        <div class="flex flex-wrap space-x-4">
          <formItem prop="relationCode" @keydown.enter="handleQuery" />
          <formItem prop="shopName" @keydown.enter="handleQuery" />
       
       
          <formItem prop="wwId" @keydown.enter="handleQuery" />
          <formItem prop="relatedFlowNo" @keydown.enter="handleQuery" />
          <formItem prop="originalOrderNo" @keydown.enter="handleQuery" />
          <formItem prop="supplementOrderNo" @keydown.enter="handleQuery" />
          <formItem prop="cashbackNo" @keydown.enter="handleQuery" />
          <el-form class="mt-7">
            <el-button
              type="primary"
              size="small"
              class="w-15 ml-2"
              @click="handleQuery"
            >
              查询
            </el-button>
          </el-form>
        </div>
      </el-form>
    </div>
    <div v-compute class="flex justify-end mb-2">
   
      <div class="flex items-center space-x-2">
        <el-button @click="selectProduct('one')" type="primary" v-hasPermi="['erp:relation:append']">
          新增礼盒售后
        </el-button>
        <el-button @click="selectProduct('two')" type="primary" v-hasPermi="['erp:relation:append']">
          新增平张售后
        </el-button>
        <el-button @click="addNew" type="primary" v-hasPermi="['erp:relation:append']">
          新增
        </el-button>
      </div>
 
    </div>
    <wrapper>
      <qy-table
        ref="tableRef"
        v-compute.target
        v-loading="loading"
        :data="list"
        border
        height="100%"
        tooltip-effect="dark"
        row-key="produceFlowId"
        @selection-change="handleSelect"
      >
        <cols />
      </qy-table>
    </wrapper>
    <Pagination
      v-show="total > 0"
      v-model:page="query.page"
      v-model:limit="query.pageSize"
      v-compute
      :total="total"
      @pagination="handleQuery"
    />

    <RelationDialog
      v-if="dialogOpen"
      :open="dialogOpen"

      :code="flowNo"
      @close="dialogOpen = false"
      @submit="handleSubmit"
    />
  </div>
</template>

<script setup lang="jsx" name="RelationList">
import to from 'await-to-js'
import {
  refType,
  type,
  handleMethod,
  afterStatus,
  orderStatus,
  deliveryStatus
} from './jsonConfig.js'
import { employeeType } from './component/config.js'
import { ref, reactive, computed, nextTick } from 'vue'
import { ElMessageBox, ElMessage, dayjs, ElDatePicker } from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import { RelationAPI, FlowAPI,ShopAPI } from '@api/index'
import {
  useCol,
  useFormItem,
  useHeight,
  useCreateInstance,
  useAfterSubmit
} from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import { timeFormat, YYYYMMDD, amountFormatter, getSystem } from '@qiyin/utils'
import SelectStaffInput from '@/components/SelectStaff/input'
import qyDialog from '@qiyin/components/qyDialog'
import { useRouter, useRoute } from 'vue-router'
import RelationDialog from '@/components/relation/index.vue'
import useUserStore from '@/store/modules/user'

const { mapping, configs, getConfig } = useConfig(41)
import orderProduct from '@/views/box/orders/index.vue'
import dsOrderProduct from '@/views/dsOrder/orders/index.vue'
import transform from '@/views/transform/index.vue'
import boxCreateOrder from '@/views/createOrder/index.vue'
const router = useRouter()
const route = useRoute()
const createInstance = useCreateInstance()
const userStore = useUserStore()
const { wrapper, vCompute } = useHeight()
const batchRef = ref(null)
const batchOpen = ref(false)
const orders = ref([])
const list = ref([])
const total = ref(0)
const tableRef = ref(null)
const loading = ref(false)
const btnLoading = ref(false)
const dialogOpen = ref(false)
const editRef = ref(null)
const selection = ref([])
const select = ref({})
const flowNo = ref('')
const typeCode=ref('')
const shopList=ref([])
const loadingHuoqu = ref(false)
const query = reactive({
  page: 1,
  pageSize: 20
})

useAfterSubmit(handleQuery)
const { modelForm, formItems, formItem, reset, getFormProps } = useFormItem(
  [
    {
      label: '售后单号',
      key: 'relationCode',
      type: 'string',
      props: {
        clearable: true
      }
    },
    {
      label: '店铺名称',
      key: 'shopName',
      type: 'select',
      options: computed(() => {
        return shopList.value.map((item) => ({
          label: item.shopName,
          value: item.shopName
        }))
      }),
      props: {
        clearable: true,
        filterable: true
      }
    },
    {
      label: '旺旺ID',
      key: 'wwId',
      type: 'string',
      props: {
        clearable: true
      }
    },
    {
      label: '生产单号',
      key: 'relatedFlowNo',
      type: 'string',
      props: {
        clearable: true
      }
    },
    {
      label: '原订单号',
      key: 'originalOrderNo',
      type: 'string',
      props: {
        clearable: true
      }
    },
    {
      label: '补差单号',
      key: 'supplementOrderNo',
      type: 'string',
      props: {
        clearable: true
      }
    },
    {
      label: '返现单号',
      key: 'cashbackNo',
      type: 'string',
      props: {
        clearable: true
      }
    }
  ],
  { syncQuery: true }
)
function handleClose() {
  batchOpen.value = false
}
function synchronization() {}
//  批量 导入
async function handleBatch() {
  batchOpen.value = true
}
async function handleReset() {
  reset()
  modelForm.createIdList = []
  handleQuery()
}
function handleSelect() {}
async function handleAdd(detailId = null) {
  console.log(11, detailId)
  const title = detailId ? '编辑' : '新增'
  const { destroy } = createInstance(
    <qyDialog
      width={'1000px'}
      modelValue={true}
      confirmProps={computed(() => ({
        loading: btnLoading.value
      }))}
      show-fullscreen={false}
      title={title}
      onCancel={() => destroy()}
      onConfirm={async () => {
        const validNodes = await editRef?.value.validate()
        console.log(validNodes)
        if (validNodes) {
          const { modelForm } = editRef.value
          btnLoading.value = true
          saveItem(modelForm, destroy, detailId)
        }
      }}
    >
      <editComponent ref={editRef} detailId={detailId} />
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
      handleQuery()
    } else {
      ElMessage.error(res.msg)
    }
  } else {
    const [err, res] = await to(ErpAfterSalesStatisticsAPI.add(modelForm))
    if (!err) {
      ElMessage.success('新增成功')
      handleQuery()
    } else {
      ElMessage.error(res.msg)
    }
  }
  btnLoading.value = false
  destroy()
}
const { cols } = useCol(
  [
    {
      type: 'setup'
    },
    {
      type: 'selection'
    },
    {
      label: '旺旺ID',
      prop: 'wwId',
      width: 160
    },
    // {
    //   label: '退换单状态',
    //   prop: 'afterStatus',
    //   width: 160,
    //   render(h, { row }) {
    //     return (
    //       <div>
    //         {
    //           afterStatus.reduce(function (obj, item) {
    //             obj[item.value] = item.label
    //             return obj
    //           }, {})[row.afterStatus]
    //         }
    //       </div>
    //     )
    //   }
    // },
    {
      label: '审核时间',
      prop: 'auditTime',
      formatter: timeFormat,
      width: 160
    },
    {
      label: '审核人姓名',
      prop: 'auditorName',
      width: 160
    },
    {
      label: '创建时间',
      prop: 'createdTime',
      formatter: timeFormat,
      width: 160
    },
    {
      label: '建单人',
      prop: 'createName',
      width: 160
    },
    {
      label: '已出库数量',
      prop: 'deliveryQty',
      width: 160
    },
    {
      label: '出库状态',
      prop: 'deliveryStatus',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              deliveryStatus.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.deliveryStatus]
            }
          </div>
        )
      }
    },
    {
      label: '责任人姓名',
      prop: 'employeeName',
      width: 160
    },
    {
      label: '责任人类型',
      prop: 'employeeType',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              employeeType.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.employeeType]
            }
          </div>
        )
      }
    },
    {
      label: '换货/补发数量',
      prop: 'exchangeOrResendQty',
      width: 160
    },
    {
      label: '处理方式',
      prop: 'handleMethod',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              handleMethod.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.handleMethod]
            }
          </div>
        )
      }
    },
    {
      label: '操作金额',
      prop: 'operateAmount',
      formatter: (r, c, v) => amountFormatter(v / 100),
      width: 160
    },
    {
      label: '订单金额',
      formatter: (r, c, v) => amountFormatter(v / 100),
      prop: 'orderAmount',
      width: 160
    },
    {
      label: '订单来源',
      prop: 'orderSource',
      width: 160
    },
    {
      label: '原订单号',
      prop: 'originalOrderNo',
      width: 160
    },
    {
      label: '售后原因',
      prop: 'reason',
      width: 160,
      render(h, { row }) {
        return <div>{mapping[row.reason]}</div>
      }
    },
    {
      label: '关联生产大单编号',
      prop: 'relatedFlowNo',
      width: 160
    },
    {
      label: '关联货品',
      prop: 'relatedProdName',
      width: 160
    },
    {
      label: '售后单关联编码',
      prop: 'relationCode',
      width: 160
    },
    {
      label: '返现单号',
      prop: 'cashbackNo',
      width: 160
    },
    {
      label: '具体备注原因',
      prop: 'remarkReason',
      width: 160
    },
    {
      label: '店铺名称',
      prop: 'shopName',
      width: 160
    },
    {
      label: '补差单号',
      prop: 'supplementOrderNo',
      width: 160
    },
    {
      label: '更新时间',
      prop: 'updatedTime',
      formatter: timeFormat,
      width: 160
    },
    {
      label: '售后完成时间',
      prop: 'afterSaleTime',
      formatter: timeFormat,
      width: 160
    },
    {
      label: '操作',
      type: 'menu',
      width: 80,
      fixed: 'right',
      menus: [
        {
          label: '修改',
          permission: ['erp:relation:edit'],
          async function({ row }) {
            router.push({
              name: 'RelationEdit',
              query: {
                id: row.id
              }
            })
          }
        },
        // {
        //   label: '审核', //  什么 状态  控制 隐藏
        //   async function({ row }) {
        //     await auditRelation(row.id)
        //   }
        // },
        {
          label: '设置责任人',
          permission: ['erp:relation:setResponsible'],
          async function({ row }) {
            await responsible(row)
          }
        },
        {
          label: '详情',
          permission: ['erp:relation:detail'],
          async function({ row }) {
            router.push({
              name: 'RelationDetail',
              query: {
                id: row.id
              }
            })
          }
        },
        {
          label: '删除',
          permission: ['erp:relation:delete'],
          async function({ row }) {
            deleteList(row.id)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'AfterSaleRelationList'
  }
)
async function responsible(params) {
  let userInfo = ref([])
  let formData = ref({
    id: params.id,
    employeeType: params.employeeType,
    employeeName: '',
    employeeId: ''
  })
  if (params.employeeName) {
    userInfo.value = [
      {
        userName: params.employeeName,
        userId: params.employeeId
      }
    ]
    formData.value.employeeName = params.employeeName
    formData.value.employeeId = params.employeeId
  }
  const { destroy } = createInstance(
    <qyDialog
      width={'600px'}
      modelValue={true}
      allowCreate={true}
      show-fullscreen={false}
      title="设置责任人"
      onCancel={() => destroy()}
      onConfirm={async () => {
        await setAuditHandle(formData.value, destroy)
      }}
    >
      <ElForm>
        <ElFormItem label="责任类型" label-width="80">
          <el-select
            v-model={formData.value.employeeType}
            placeholder="请选择责任类型"
            clearable
            class="w-full"
          >
            {employeeType.map((item) => (
              <el-option
                key={item.value}
                label={item.label}
                value={item.value}
              />
            ))}
          </el-select>
        </ElFormItem>
        <ElFormItem label="责任人" label-width="80">
          <SelectStaffInput
            allowCreate={true}
            defaultValue={userInfo.value}
            single={true}
            onAdd={(data) => {
              console.log(data)
              formData.value.employeeName = data.userName
              formData.value.employeeId = data.userId
            }}
          ></SelectStaffInput>
        </ElFormItem>
      </ElForm>
    </qyDialog>
  )
}
async function setAuditHandle(params, fn) {
  loading.value = true
  const [err, res] = await to(RelationAPI.setRelationResponsible(params))
  console.log('1111', res)
  if (!err) {
    ElMessage.success('审核成功')
    query.page = 1
    handleQuery()
  }
  fn?.()
  loading.value = false
}
async function auditRelation(id) {
  ElMessageBox.confirm('确定审核选中的信息吗?', '审核', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const [err, res] = await to(
      RelationAPI.auditRelation({
        id: id
      })
    )
    if (res.code === 200) {
      ElMessage.success('审核成功')
      query.page = 1
      handleQuery()
      // tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}
function addNew() {
  router.push({
    name: 'RelationAppend',
    query: {
      id: ''
    }
  })
}
async function deleteList(id) {
  ElMessageBox.confirm('确定批量删除选中的信息吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const [err, res] = await to(
      RelationAPI.deleteRelation({
        id: id
      })
    )
    if (!err) {
      ElMessage.success('删除成功')
      query.page = 1
      handleQuery()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}
async function init() {

  await getConfig()
  console.log('mapping', mapping)
  handleQuery()
  await userStore.getUserShops()
  shopList.value = userStore.shops
  console.log('shopList', shopList.value)
}
async function handleQuery(pagination) {
  loading.value = true
  query.page = pagination?.page || query.page
  query.pageSize = pagination?.pageSize || query.pageSize

  const [err, res] = await to(
    RelationAPI.getRelationPage({
      ...query,
      ...modelForm
    })
  )
  console.log('关联数据:', res)
  if (res) {
    list.value = res.data?.records || []
    total.value = res.data?.total || 0
    tableRef.value.doLayout()
  }
  loading.value = false
}
function selectProduct(val) {
  const btnLoading = ref(false)
  typeCode.value=val
  const { destroy } = createInstance(
    <qyDialog
      width={'80vw'}
      modelValue={true}
      confirmProps={computed(() => ({
        loading: btnLoading.value
      }))}
      show-fullscreen={false}
      title="选择生产单"
      onCancel={() => destroy()}
      onConfirm={async () => {
        btnLoading.value = true
        createOrder(select.value.flowProduceNo, val)
        destroy()

        btnLoading.value = false
      }}
    >
      {val === 'one' ? (
        <orderProduct
          isSelect
          onRowEmit={(data) => {
            Object.assign(select.value, data)
          }}
        ></orderProduct>
      ) : (
        <dsOrderProduct
          isSelect
          onRowEmit={(data) => {
            Object.assign(select.value, data)
          }}
        ></dsOrderProduct>
      )}
    </qyDialog>
  )
}
async function createOrder(val, flag) {
  console.log(val, 'val')
  let url = 'transform'
  // if(flag='two'){
  //   url='ErpTansformOrder'
  // }

  route.query.afterSold = val
  route.query.flag = flag

  const { destroy } = createInstance(
    <qyDialog
      width="80vw"
      modelValue={true}
      show-fullscreen
      title="录单"
      onCancel={() => destroy()}
      layout={false}
    >
      <div class="h-[80vh] w-full !bg-white overflow-y-scroll">
        <transform
          onClose={(data) => {
            router.push({
              name: 'RelationAppend',
              query: {
                code: data
              }
            })
            flowNo.value = data
            destroy()
            
          
          }}
          activeTab={flag}
        ></transform>
      </div>
    </qyDialog>
  )
}
const handleSubmit=()=>{
  dialogOpen.value = false
  handleQuery()
}

init()
</script>

<style scoped></style>

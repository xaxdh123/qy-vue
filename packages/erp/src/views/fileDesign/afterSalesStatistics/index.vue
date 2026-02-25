<template>
  <div>
    <div v-compute>
      <el-form
        size="small"
        label-position="top"
        v-bind="getFormProps()"
        ref="formRef"
      >
        <div class="flex flex-wrap gap-x-1">
          <formItem prop="flowNo" @keydown.enter="handleQuery" />
          <formItem prop="systemNo" @keydown.enter="handleQuery" />
          <formItem prop="shopList" @keydown.enter="handleQuery" />
          <formItem prop="productType" @keydown.enter="handleQuery" />
          <formItem prop="customerName" @keydown.enter="handleQuery" />
          <formItem prop="contactPerson" @keydown.enter="handleQuery" />
          <formItem prop="phone" @keydown.enter="handleQuery" />
          <formItem prop="createTime" @keydown.enter="handleQuery" />
          <el-button type="primary" class="w-15 mt-7" @click="handleQuery">
            查询
          </el-button>
        </div>
      </el-form>
    </div>
    <div v-compute class="flex justify-end mb-2 mt-2">
      <div class="flex items-center space-x-2">
        <el-button
          type="primary"
          plain
          @click="handleAdd(null)"
          v-hasPermi="['erp:afterSalesStatistics:add']"
          >新增</el-button
        >
        <el-button type="primary" plain @click="handleBatch()"
          >批量新增</el-button
        >

        <el-button plain @click="synchronization()">拉取</el-button>

        <el-button
          plain
          type="danger"
          v-hasPermi="['erp:afterSalesStatistics:delete']"
          :disabled="selection.length === 0"
          @click="deleteList"
        >
          批量删除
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
  </div>
  <batchComponent ref="{batchRef}" :open="batchOpen" @close="handleClose" />
</template>

<script setup lang="jsx" name="FileDesignAfterSalesStatistics">
import to from 'await-to-js'
import { ref, reactive, computed } from 'vue'
import { ElMessageBox, ElMessage, dayjs, ElDatePicker } from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import { ErpAfterSalesStatisticsAPI, ShopAPI } from '@api/index'
import { useCol, useFormItem, useHeight, useCreateInstance } from '@qiyin/hooks'
import { timeFormat, YYYYMMDD } from '@qiyin/utils'
import SelectStaffByRole from '@/components/SelectStaffByRole/index.vue'
import batchComponent from './batch/index.vue'
import useUserStore from '@/store/modules/user'
import editComponent from './edit/index.vue'
import qyDialog from '@qiyin/components/qyDialog'

const userStore = useUserStore()
const createInstance = useCreateInstance()
const { wrapper, vCompute } = useHeight()
const batchRef = ref(null)
const batchOpen = ref(false)
const orders = ref([])
const list = ref([])
const total = ref(0)
const tableRef = ref(null)
const loading = ref(false)
const btnLoading = ref(false)
const editRef = ref(null)
const selection = ref([])
const query = reactive({
  page: 1,
  pageSize: 20
})
const router = useRouter()
const handleSelectShopName = (item) => {
  modelForm.shopName = item.value
}
function handleSelect(select) {
  selection.value = select
}

const { modelForm, formItems, formItem, reset, getFormProps } = useFormItem(
  [
    {
      type: 'select',
      label: '店铺',
      key: 'shopList',
      options: computed(() => {
        return orders.value.map((i) => ({
          label: i.shopName,
          value: i.shopName
        }))
      }),
      props: {
        'collapse-tags': true,
        filterable: true,
        multiple: true,
        clearable: true,
        placeholder: '请选择店铺'
      }
    },
    {
      label: '产品类型',
      key: 'productType',
      type: 'string'
    },
    {
      label: '客户名称',
      key: 'customerName',
      type: 'string'
    },
    {
      label: '联系人',
      key: 'contactPerson',
      type: 'string'
    },
    {
      label: '电话',
      key: 'phone',
      type: 'string'
    },
    {
      label: '生产大单号',
      key: 'flowNo',
      type: 'string'
    },
    {
      label: '订单编号',
      key: 'systemNo',
      type: 'string'
    },
    {
      label: '创建时间',
      key: 'createTime',
      type: 'date',
      props: {
        type: 'datetimerange'
      }
    }
  ],
  { compact: true, syncQuery: true }
)
function handleClose() {
  batchOpen.value = false
}
function synchronization() {
  const date = ref([
    dayjs().add(-1, 'M').startOf('M').toDate(),
    dayjs().add(-1, 'M').endOf('M').toDate()
  ])
  const loadingT = ref(false)
  let title = '拉取时间'
  const { destroy } = createInstance(
    <qyDialog
      width={'600px'}
      modelValue={true}
      confirmProps={computed(() => ({
        loading: loadingT.value
      }))}
      show-fullscreen={false}
      title={title}
      onCancel={() => destroy()}
      onConfirm={async () => {
        loadingT.value = true
        console.log(date.value)
        const [err, res] = await to(
          ErpAfterSalesStatisticsAPI.syncAfterSalesByFlow({
            createStartTime: date.value[0],
            createEndTime: date.value[1]
          })
        )
        if (!err) {
          ElMessage.success('拉取成功')
          destroy()
          handleQuery()
        } else {
          ElMessage.error(res.msg)
        }
        loadingT.value = false
      }}
    >
      <div class="w-full flex justify-center">
        <ElDatePicker v-model={date.value} type="daterange"></ElDatePicker>
      </div>
    </qyDialog>
  )
}
async function handleQuery(pagination) {
  if (
    !['admin', 'manageAll', 'aftersaler'].some((i) =>
      userStore.roles.includes(i)
    ) &&
    modelForm.shopList.length == 0
  ) {
    ElMessage.error('店铺不能为空')
    return
  }
  loading.value = true
  query.page = pagination?.page || query.page
  query.pageSize = pagination?.pageSize || query.pageSize

  const [err, res] = await to(
    ErpAfterSalesStatisticsAPI.getPage({
      ...query,
      ...modelForm,
      createStartTime: modelForm.createTime?.length
        ? YYYYMMDD(modelForm.createTime[0])
        : '',
      createEndTime: modelForm.createTime?.length
        ? YYYYMMDD(modelForm.createTime[1])
        : ''
    })
  )
  if (!err) {
    list.value = res.data?.records || []
    total.value = res.data?.total || 0
    tableRef.value.doLayout()
  }
  loading.value = false
}
//  批量 导入
async function handleBatch() {
  batchOpen.value = true
}
async function handleReset() {
  reset()
  modelForm.createIdList = []
  handleQuery()
}
async function handleAdd(detailId = null) {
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
      type: 'selection'
    },
    {
      label: '店铺',
      prop: 'storeName',
      width: 180,
      fixed: 'left'
    },
    {
      label: '产品类型',
      prop: 'productType',
      width: 100
    },
    {
      label: '客户名称',
      type: 'menu-horizontal',
      width: 140,
      menus: ({ row }) => {
        return [
          {
            label: row.customerName,
            async function() {
              const shops = userStore.shops
                .map((shop) => shop.shopName)
                .filter(Boolean)

              router.push({
                name: 'CustomerDetail',
                query: {
                  shopName: row.storeName,
                  //shops.length > 20 ? '' : shops.join(','),
                  customerId: row.id,
                  customerName: row.customerName
                }
              })
            }
          }
        ]
      }
    },
    {
      label: '联系人',
      prop: 'contactPerson',
      width: 140
    },
    {
      label: '电话',
      prop: 'phone',
      width: 140
    },
    {
      label: '地址',
      prop: 'address',
      width: 240
    },
    {
      label: '公司规模',
      prop: 'companySize',
      width: 200
    },
    {
      label: '主营产品',
      prop: 'mainProducts',
      width: 140
    },
    {
      label: '印刷备注',
      prop: 'printingNotes',
      width: 200
    },
    {
      label: '工艺备注',
      prop: 'processNotes',
      width: 200
    },
    {
      label: '包装备注',
      prop: 'packagingNotes',
      width: 200
    },
    {
      label: '核心目标',
      prop: 'coreGoals',
      width: 200
    },
    {
      label: '主要问题',
      prop: 'keyIssues',
      width: 200
    },
    {
      label: '登记人',
      prop: 'createName',
      width: 100
    },
    {
      label: '登记时间',
      formatter: timeFormat,
      prop: 'createTime',
      width: 160
    },
    {
      label: '操作',
      type: 'menu',
      width: 80,
      fixed: 'right',
      menus: [
        {
          label: '修改客户',
          permission: ['erp:afterSalesStatistics:change'],
          async function({ row }) {
            handleAdd(row.id)
          }
        },
        {
          label: '查看手机',
          permission: ['erp:afterSalesStatistics:phone'],
          async function({ row }) {
            handlePhone(row)
          }
        },
        {
          label: '删除客户',
          permission: ['erp:afterSalesStatistics:delete'],
          async function({ row }) {
            ElMessageBox({
              title: '删除',
              message: '确认要删除选中的数据吗？',
              type: 'warning',
              showCancelButton: true,
              confirmButtonText: '确认',
              cancelButtonText: '取消',
              beforeClose: async (action, instance, done) => {
                if (action === 'confirm') {
                  // instance.confirmButtonLoading = true
                  // instance.confirmButtonText = '删除中...'
                  const [err, res] = await to(
                    ErpAfterSalesStatisticsAPI.delete([row.id])
                  )
                  if (!err) {
                    ElMessage.success('删除成功')
                    handleQuery()
                    done()
                  } else {
                    ElMessage.error(res.msg)
                  }
                } else {
                  done()
                }
              }
            })
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true
  }
)
async function handlePhone(row) {
  console.log({ row })
  const [err, res] = await to(
    ErpAfterSalesStatisticsAPI.getPhoneById({ id: row.id })
  )
  if (!err) {
    ElMessageBox({
      title: '手机号',
      message: res.data,
      showCancelButton: true,
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      beforeClose: async (action, instance, done) => {
        done()
      }
    })
  }
}
async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的信息吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await ErpAfterSalesStatisticsAPI.delete(
      selection.value.map((i) => i.id)
    )
    if (res.code === 200) {
      ElMessage.success('批量删除成功')
      query.page = 1
      handleQuery()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}
async function init() {
  await userStore.getUserShops()
  orders.value = userStore.shops
  if (
    !['admin', 'manageAll', 'aftersaler'].some((i) =>
      userStore.roles.includes(i)
    )
  ) {
    if (orders.value?.length > 0) {
      modelForm.shopList = orders.value.map((i) => i.shopName)
    }
  }
  handleQuery()
}
init()
</script>

<style scoped></style>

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
          <form-items prop="flowNo" @keydown.enter="handleQuery" />
          <el-button type="primary" class="w-15 mt-7" @click="handleQuery">
            查询
          </el-button>
        </div>
      </el-form>
    </div>
    <div v-compute class="flex justify-end mb-2 mt-2">
      <div class="flex items-center space-x-2">
        <el-button
          type="danger"
          plain
          @click="handleDelete"
          v-permission="['erp:s3productmatch:delete']"
          :loading="btnLoading"
          >批量删除</el-button
        >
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
</template>

<script setup lang="jsx" name="TOrderList">
import to from 'await-to-js'
import { ref, reactive, computed } from 'vue'
import {
  ElMessageBox,
  ElMessage,
  dayjs,
  ElDatePicker,
  ElButton
} from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import {
  ErpAfterSalesStatisticsAPI,
  RequestAPI,
  S3API,
  ShopAPI,
  TOrderAuditAPI
} from '@api/index'
import { useCol, useFormItem, useHeight, useCreateInstance } from '@qiyin/hooks'
import {
  amountFormat,
  amountFormatter,
  timeFormat,
  YYYYMMDD
} from '@qiyin/utils'
import SelectStaffByRole from '@/components/SelectStaffByRole/index.vue'
import qyDialog from '@qiyin/components/qyDialog'
import SelectSellingware from '@qiyin/components/SelectSellingware'

const createInstance = useCreateInstance()
const { wrapper, vCompute } = useHeight()
const list = ref([])
const total = ref(0)
const tableRef = ref(null)
const loading = ref(false)
const btnLoading = ref(false)
const selection = ref([])
const query = reactive({
  page: 1,
  pageSize: 20
})
const auditStatusList = {
  0: '待审核',
  1: '通过',
  2: '驳回'
}
const router = useRouter()

defineExpose({
  getSelection() {
    return selection.value
  }
})
const handleSelectShopName = (item) => {
  modelForm.shopName = item.value
}
function handleSelect(select) {
  selection.value = select
}

const { modelForm, formItems, formItem, reset, getFormProps } = useFormItem(
  [
    {
      label: '商品编码',
      key: 'productCode'
    },
    {
      label: 'spu',
      key: 'refSpuIds',
      type: 'string'
    },
    {
      label: 'sku',
      key: 'refSkuIds',
      type: 'string'
    }
  ],
  { compact: true }
)

async function handleQuery(pagination) {
  loading.value = true
  query.page = pagination?.page || query.page
  query.pageSize = pagination?.pageSize || query.pageSize

  const [err, res] = await to(
    S3API.getS3ProductMatchList({
      ...query,
      ...modelForm
    })
  )
  if (!err) {
    list.value = res.data?.records || []
    total.value = res.data?.total || 0
    tableRef.value.doLayout()
  }
  loading.value = false
}

const { cols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      label: '商品编号',
      prop: 'productCode'
    },
    {
      label: 'sku',
      prop: 'refSkuId'
    },
    {
      label: 'spu',
      prop: 'refSpuId'
    },
    {
      label: '创建时间',
      prop: 'createTime',
      formatter: timeFormat
    }
  ],
  {
    showOverflowTooltip: true,
    id: 's3ProductMatchList'
  }
)

async function handleDelete() {
  const selection = tableRef.value.getSelectionRows()
  if (!selection.length) {
    return ElMessage.warning('请选择一条数据')
  }
  btnLoading.value = true
  const [err, res] = await to(
    S3API.delBatchS3ProductMatch(selection.map((i) => i.id))
  )
  if (!err) {
    ElMessage.success('操作成功')
    handleQuery()
  }
  btnLoading.value = false
}

async function init() {
  handleQuery()
}
init()
</script>

<style scoped></style>

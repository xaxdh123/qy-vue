<template>
  <div>
    <div v-compute>
      <el-form size="small" v-bind="getFormProps()" ref="formRef">
      </el-form>
    </div>
    <div v-compute class="flex justify-end mb-2">
      <div class="flex items-center space-x-2">
        
      </div>
    </div>
    <wrapper>
      <qy-table
        :ref="(el) => tableRef = el"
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
  <!-- <batchComponent ref="{batchRef}" :open="batchOpen" @close="handleClose" /> -->
</template>

<script setup lang="jsx" name="CrystalLabel">
import to from 'await-to-js'
import { ref, reactive, computed } from 'vue'
import { ElMessageBox, ElMessage, dayjs, ElDatePicker } from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import { DianSanAPI } from '@api/index'
import { useCol, useFormItem, useHeight, useCreateInstance } from '@qiyin/hooks'
import { timeFormat, YYYYMMDD } from '@qiyin/utils'
import qyDialog from '@qiyin/components/qyDialog'
import editComponent from './edit.vue'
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
function handleSelect(select) {
  selection.value = select
}
const { modelForm, formItems, formItem, reset, getFormProps } = useFormItem([
  // {
  //   label: '产品类型',
  //   key: 'productType',
  //   type: 'string'
  // },
])
function handleClose() {
  batchOpen.value = false
}
async function handleQuery(pagination) {
  loading.value = true
  query.page = pagination?.page || query.page
  query.pageSize = pagination?.pageSize || query.pageSize

  const [err, res] = await to(
    DianSanAPI.getCrystalMarkReportPage({
      ...query,
      ...modelForm
    })
  )
  console.log(res.data.records)
  if (res) {
    list.value = res.data?.records || []
    total.value = res.data?.total || 0
    // tableRef.value.doLayout()
  }
  loading.value = false
}
async function handleAdd(detail = null) {
  const title = '修改'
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
          saveItem(modelForm, destroy)
        }
      }}
    >
      <editComponent ref={editRef} detail={detail} />
    </qyDialog>
  )
}
async function saveItem(modelForm, destroy) {
    const [err, res] = await to(
        DianSanAPI.updateCrystalMarkReport(modelForm)
    )
    if (!err) {
      ElMessage.success('修改成功')
      handleQuery()
    } else {
      ElMessage.error(res.msg)
    }
//   } else {
//     const [err, res] = await to(ErpAfterSalesStatisticsAPI.add(modelForm))
//     if (!err) {
//       ElMessage.success('新增成功')
//       handleQuery()
//     } else {
//       ElMessage.error(res.msg)
//     }
//   }
  btnLoading.value = false
  destroy()
}
const { cols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      label: '客户面积',
      prop: 'customerArea',
    },
    {
      label: '客户文件名',
      prop: 'customerFilename',
      width: 100
    },
    {
      label: '客户报价',
      prop: 'customerPrice',
      width: 140
    },
    {
      label: '执行人',
      prop: 'executor',
      width: 140
    },
    {
      label: '长(厘米)',
      prop: 'length',
      width: 140
    },
    {
      label: '宽(厘米)',
      prop: 'width',
      width: 100
    },
    {
      label: '数量',
      prop: 'quantity',
    },
    {
      label: '月份',
      prop: 'reportMonth',
      width: 140
    },
    {
      label: '版号',
      prop: 'typesetNo',
    },
    {
      label: '备注',
      prop: 'remark',
      width: 200
    },
    {
      label: '上传时间',
      formatter: timeFormat,
      prop: 'uploadTime',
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
          permission: ['erp:afterSalesStatistics:change'],
          async function({ row }) {
            handleAdd(row)
          }
        },
      ]
    }
  ],
  {
    showOverflowTooltip: true
  }
)
function init() {
  handleQuery()
}
init()
</script>

<style scoped></style>

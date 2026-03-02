<template>
  <div>
    <div v-compute>
      <el-form size="small" v-bind="getFormProps()" ref="formRef">
        <div class="flex flex-wrap space-x-4">
          <formItem prop="description" @keydown.enter="handleQuery" />
          <formItem prop="enabled" @keydown.enter="handleQuery" />
          <el-button @click="handleQuery"> 查询 </el-button>
        </div>
      </el-form>
    </div>
    <div v-compute class="flex justify-end mb-2">
      <div class="flex items-center space-x-2">
        <el-button type="primary" @click="handleAddNew"> 新增 </el-button>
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

    <qy-dialog
      v-model="dialogVisible"
      v-if="dialogVisible"
      title="新增策略"
      width="600px"
      :before-close="handleDialogClose"
    >
      <strategy-form ref="strategyFormRef" :detail="{}" :is-detail="false" />
      <template #footer>
        <div class="flex justify-end space-x-2">
          <el-button @click="handleDialogClose">取消</el-button>
          <el-button type="primary" @click="handleSave" :loading="saveLoading"
            >保存</el-button
          >
        </div>
      </template>
    </qy-dialog>

    <!-- 修改策略弹窗 -->
    <qy-dialog
      v-model="editDialogVisible"
      v-if="editDialogVisible"
      title="修改策略"
      width="600px"
      :before-close="handleEditDialogClose"
    >
      <strategy-form ref="editFormRef" :detail="editData" :is-detail="false" is-edit />
      <template #footer>
        <div class="flex justify-end space-x-2">
          <el-button @click="handleEditDialogClose">取消</el-button>
          <el-button
            type="primary"
            @click="handleEditSave"
            :loading="editSaveLoading"
            >保存</el-button
          >
        </div>
      </template>
    </qy-dialog>

    <!-- 策略详情弹窗 -->
    <qy-dialog
      v-model="detailDialogVisible"
      v-if="detailDialogVisible"
      title="策略详情"
      width="600px"
      :before-close="handleDetailDialogClose"
    >
      <strategy-form :detail="detailData" :is-detail="true" />
      <template #footer>
        <div class="flex justify-end">
          <el-button @click="handleDetailDialogClose">关闭</el-button>
        </div>
      </template>
    </qy-dialog>
  </div>
</template>

<script setup lang="jsx" name="dsOrdersStrategy">
import to from 'await-to-js'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import { ref, reactive, computed } from 'vue'
import { ElMessageBox, ElMessage, dayjs, ElDatePicker } from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import { ErpAfterSalesStatisticsAPI, ShopAPI, S3API } from '@api/index'
import { useCol, useFormItem, useHeight, useCreateInstance } from '@qiyin/hooks'
import { timeFormat, YYYYMMDD, amountFormatter } from '@qiyin/utils'
import SelectStaffByRole from '@/components/SelectStaffByRole/index.vue'
import useUserStore from '@/store/modules/user'
import { useRouter, useRoute } from 'vue-router'
import qyDialog from '@qiyin/components/qyDialog'
import StrategyForm from './component/form.vue'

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
const router = useRouter()
const selection = ref([])
const query = reactive({
  page: 1,
  pageSize: 20
})

// 弹窗相关
const dialogVisible = ref(false)
const saveLoading = ref(false)
const strategyFormRef = ref(null)

// 修改弹窗相关
const editDialogVisible = ref(false)
const editSaveLoading = ref(false)
const editFormRef = ref(null)
const editData = ref({})

// 详情弹窗相关
const detailDialogVisible = ref(false)
const detailData = ref({})

defineExpose({
  getSelectionRows() {
    return tableRef.value.getSelectionRows()
  }
})

const { modelForm, formItems, formItem, reset, getFormProps } = useFormItem([
  {
    label: '策略说明',
    key: 'description',
    props: {
      clearable: true
    }
  },
  {
    label: '状态', // 1 启用 2 禁用
    key: 'enabled',
    type: 'select',
    options: computed(() => {
      return [
        { label: '启用', value: 1 },
        { label: '禁用', value: 2 }
      ]
    }),
    props: {
      'collapse-tags': true,
      filterable: true,
      // multiple: true,
      clearable: true
    }
  }
])
function handleClose() {
  batchOpen.value = false
}
function handleAddNew() {
  dialogVisible.value = true
}

function handleDialogClose() {
  dialogVisible.value = false
  // 重置表单
  if (strategyFormRef.value) {
    strategyFormRef.value.formRef?.resetFields()
  }
}

async function handleSave() {
  if (!strategyFormRef.value) return

  try {
    // 验证表单
    const formData = await strategyFormRef.value.modelForm()
    if (!formData) return

    // 处理strategyCode数组转字符串
    if (Array.isArray(formData.strategyCode)) {
      formData.strategyCode = formData.strategyCode.join(',')
    }

    saveLoading.value = true

    // 调用新增API
    const [err, res] = await to(S3API.addS3Mapping(formData))

    if (!err && res.code === 200) {
      ElMessage.success('新增策略成功')
      dialogVisible.value = false
      handleQuery() // 刷新列表
    } else {
      ElMessage.error(res?.msg || '新增失败')
    }
  } catch (error) {
    ElMessage.error('表单验证失败')
  } finally {
    saveLoading.value = false
  }
}
function synchronization() {}
//  批量 导入
async function handleBatch() {
  batchOpen.value = true
}

// 修改相关函数
async function handleEdit(row) {
  const [err, res] = await to(S3API.getS3MappingDetails({ id: row.id }))
  if (!err) {
    const data = { ...res.data }
    // if (data.strategyCode) {
    //   data.strategyCode = data.strategyCode.split(',').map((i) => +i)
    // }
    editData.value = data
    editDialogVisible.value = true
  }
}

function handleEditDialogClose() {
  editDialogVisible.value = false
  editData.value = {}
  if (editFormRef.value) {
    editFormRef.value.formRef?.resetFields()
  }
}

async function handleEditSave() {
  if (!editFormRef.value) return
  try {
    let formData = await editFormRef.value.modelForm()
    if (!formData) return
    formData = { ...formData, id: editData.value.id }
    if (Array.isArray(formData.strategyCode)) {
      formData.strategyCode = formData.strategyCode.join(',')
    }
    editSaveLoading.value = true
    const [err, res] = await to(S3API.updateS3Mapping(formData))
    if (!err && res.code === 200) {
      ElMessage.success('修改策略成功')
      editDialogVisible.value = false
      handleQuery()
    } else {
      ElMessage.error(res?.msg || '修改失败')
    }
  } catch (e) {
    ElMessage.error('表单验证失败')
  } finally {
    editSaveLoading.value = false
  }
}

// 详情相关函数
async function handleDetail(row) {
  try {
    const [err, res] = await to(S3API.getS3MappingDetails({ id: row.id }))
    if (!err && res?.data) {
      const data = { ...res.data }
      detailData.value = data
      detailDialogVisible.value = true
    } else {
      ElMessage.error(res?.msg || '获取策略详情失败')
    }
  } catch (e) {
    ElMessage.error('获取策略详情失败')
  }
}

function handleDetailDialogClose() {
  detailDialogVisible.value = false
  detailData.value = {}
}
async function handleReset() {
  reset()
  modelForm.createIdList = []
  handleQuery()
}
const { cols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      label: '策略名称',
      prop: 'strategyName'
    },
    {
      label: '策略编码',
      prop: 'strategyCode'
    },
    {
      label: '组合节点',
      prop: 'stepNameList',
      width: 550,
      render(h, { row }) {
        return (
          <div class="flex gap-x-1">
            {(row.stepNameList ?? '')
              .split(',')
              .toSorted((a, b) => a.length - b.length)
              .map((item) => {
                return (
                  <span class="rounded-full px-2 py-1 flex items-center bg-blue-100 text-blue-500 text-xs">
                    {item}
                  </span>
                )
              })}
          </div>
        )
      }
    },
    {
      label: '策略说明',
      prop: 'description'
    },
    {
      label: '状态', // 1 启用 2 禁用
      prop: 'enabled',
      render(h, { row }) {
        return (
          <>
            {row.enabled == 1 ? (
              <ElTag type="success">启用</ElTag>
            ) : (
              <ElTag type="info">禁用</ElTag>
            )}
          </>
        )
      }
    },
    {
      label: '创建人',
      prop: 'createUserName',
      width: 120
    },
    {
      label: '创建时间',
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
          label: '修改',
          async function({ row }) {
            await handleEdit(row)
          }
        },
        {
          label: '详情',
          async function({ row }) {
            await handleDetail(row)
          }
        },
        {
          label: '删除',
          function({ row, col }) {
            handleDelete(row)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true
  }
)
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
async function handleDelete(row) {
  ElMessageBox.confirm('确定删除此条策略吗?', '删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    const [err, res] = await to(S3API.delS3Mapping([row.id]))
    if (!err) {
      ElMessage.success('删除成功')
      init()
    }
    loading.value = false
  })
}
async function init() {
  handleQuery()
}
async function handleQuery(pagination) {
  loading.value = true
  query.page = pagination?.page || query.page
  query.pageSize = pagination?.pageSize || query.pageSize

  const [err, res] = await to(
    S3API.getS3MappingList({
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
  if (res) {
    list.value = res.data?.records || []
    total.value = res.data?.total || 0
    tableRef.value.doLayout()
  }
  loading.value = false
}
init()
</script>

<style scoped></style>

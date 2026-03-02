<template>
  <div>
    <div v-compute>
      <el-form size="small" v-bind="getFormProps()" ref="formRef">
        <div class="flex flex-wrap space-x-4">
          <formItem prop="stepName" @keydown.enter="handleQuery" />
          <formItem prop="stepCode" @keydown.enter="handleQuery" />
          <formItem prop="enabled" @keydown.enter="handleQuery" />
          <formItem prop="executionMethod" @keydown.enter="handleQuery" />
          <el-button type="primary" class="w-15 ml-2" @click="handleQuery">
            查询
          </el-button>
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
    
    <!-- 新增节点弹窗 -->
    <qy-dialog
      v-model="dialogVisible"
      v-if="dialogVisible"
      title="新增节点"
      width="600px"
      :before-close="handleDialogClose"
    >
      <node-form
        ref="nodeFormRef"
        :detail="{}"
        :is-detail="false"
      />
      <template #footer>
        <div class="flex justify-end space-x-2">
          <el-button @click="handleDialogClose">取消</el-button>
          <el-button type="primary" @click="handleSave" :loading="saveLoading">保存</el-button>
        </div>
      </template>
    </qy-dialog>
    
    <!-- 修改节点弹窗 -->
    <qy-dialog
      v-model="editDialogVisible"
      title="修改节点"
      width="600px"
      :before-close="handleEditDialogClose"
    >
      <node-form
        ref="editFormRef"
        :detail="editData"
        :is-detail="false"
      />
      <template #footer>
        <div class="flex justify-end space-x-2">
          <el-button @click="handleEditDialogClose">取消</el-button>
          <el-button type="primary" @click="handleEditSave" :loading="editSaveLoading">保存</el-button>
        </div>
      </template>
    </qy-dialog>
    
    <!-- 详情弹窗 -->
    <qy-dialog
      v-model="detailDialogVisible"
      title="节点详情"
      width="600px"
      :before-close="handleDetailDialogClose"
    >
      <node-form
        :detail="detailData"
        :is-detail="true"
      />
      <template #footer>
        <div class="flex justify-end">
          <el-button @click="handleDetailDialogClose">关闭</el-button>
        </div>
      </template>
    </qy-dialog>
  </div>
</template>

<script setup lang="jsx" name="dsOrdersNode">
import to from 'await-to-js'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import { ref, reactive, computed } from 'vue'
import { ElMessageBox, ElMessage, dayjs, ElDatePicker } from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import { ErpAfterSalesStatisticsAPI, ShopAPI, S3API } from '@api/index'
import { useCol, useFormItem, useHeight, useCreateInstance } from '@qiyin/hooks'
import { timeFormat, YYYYMMDD, amountFormatter } from '@qiyin/utils'
import { useRouter, useRoute } from 'vue-router'
import qyDialog from '@qiyin/components/qyDialog'
import NodeForm from './component/form.vue'

const createInstance = useCreateInstance()

const { wrapper, vCompute } = useHeight()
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
const nodeFormRef = ref(null)

// 修改弹窗相关
const editDialogVisible = ref(false)
const editSaveLoading = ref(false)
const editFormRef = ref(null)
const editData = ref({})

// 详情弹窗相关
const detailDialogVisible = ref(false)
const detailData = ref({})

const { modelForm, formItems, formItem, reset, getFormProps } = useFormItem([
  {
    label: '步骤处理器编码',
    key: 'stepCode',
    type: 'string',
    props: {
      clearable: true
    }
  },
  {
    label: '步骤名称/说明',
    key: 'stepName',
    type: 'string',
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
  },
  {
    label: '执行方式', // 1 启用 2 禁用
    key: 'executionMethod',
    type: 'select',
    options: computed(() => {
      return [
        { label: '手动', value: 1 },
        { label: '自动', value: 2 }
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
function handleAddNew() {
  dialogVisible.value = true
}

function handleDialogClose() {
  dialogVisible.value = false
  // 重置表单
  if (nodeFormRef.value) {
    nodeFormRef.value.formRef?.resetFields()
  }
}

async function handleSave() {
  if (!nodeFormRef.value) return
  
  try {
    // 验证表单
    const formData = await nodeFormRef.value.modelForm()
    if (!formData) return
    
    saveLoading.value = true
    
    // 调用新增API
    const [err, res] = await to(
      S3API.addS3StrategyStep(formData)
    )
    
    if (!err && res.code === 200) {
      ElMessage.success('新增节点成功')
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

// 修改相关函数
async function handleEdit(row) {
  try {
    // 获取详情数据
    const [err, res] = await to(
      S3API.getS3StrategyDetails({ id: row.id })
    )
    if (!err && res.data) {
      editData.value = res.data
      editDialogVisible.value = true
    } else {
      ElMessage.error('获取节点详情失败')
    }
  } catch (error) {
    ElMessage.error('获取节点详情失败')
  }
}

function handleEditDialogClose() {
  editDialogVisible.value = false
  editData.value = {}
  // 重置表单
  if (editFormRef.value) {
    editFormRef.value.formRef?.resetFields()
  }
}

async function handleEditSave() {
  if (!editFormRef.value) return
  
  try {
    // 验证表单
    const formData = await editFormRef.value.modelForm()
    if (!formData) return
    
    editSaveLoading.value = true
    
    // 添加ID到表单数据
    formData.id = editData.value.id
    
    // 调用修改API
    const [err, res] = await to(
      S3API.updateS3StrategyStep(formData)
    )
    
    if (!err && res.code === 200) {
      ElMessage.success('修改节点成功')
      editDialogVisible.value = false
      handleQuery() // 刷新列表
    } else {
      ElMessage.error(res?.msg || '修改失败')
    }
  } catch (error) {
    ElMessage.error('表单验证失败')
  } finally {
    editSaveLoading.value = false
  }
}

// 详情相关函数
async function handleDetail(row) {
  try {
    // 获取详情数据
    const [err, res] = await to(
      S3API.getS3StrategyDetails({ id: row.id })
    )
    if (!err && res.data) {
      detailData.value = res.data
      detailDialogVisible.value = true
    } else {
      ElMessage.error('获取节点详情失败')
    }
  } catch (error) {
    ElMessage.error('获取节点详情失败')
  }
}

function handleDetailDialogClose() {
  detailDialogVisible.value = false
  detailData.value = {}
}
const { cols } = useCol(
  [
    {
      label: '步骤处理器编码',
      prop: 'stepCode'
    },
    {
      label: '步骤名称/说明',
      prop: 'stepName'
    },
    {
      label: '执行顺序',
      prop: 'stepNo'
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
      label: '执行方式', //  0=正常，-1=已删除）
      prop: 'executionMethod',
      render(h, { row }) {
        return (
          <>
            {row.executionMethod == 0 ? (
              <ElTag type="primary">手动</ElTag>
            ) : (
              <ElTag type="success">自动</ElTag>
            )}
          </>
        )
      }
    },

    {
      label: '创建时间',
      formatter: timeFormat,
      prop: 'createdTime',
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
async function handleDelete(row) {
  ElMessageBox.confirm('确定删除此条规则吗?', '删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const [err, res] = await to(S3API.delS3StrategyStep([row.id]))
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
    S3API.getS3StrategyStepList({
      ...query,
      ...modelForm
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

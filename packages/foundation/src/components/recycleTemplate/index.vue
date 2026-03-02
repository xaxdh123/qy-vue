<template>
  <el-container class="attribute-wrapper">
    <el-main>
      <div v-compute class="flex items-center justify-between">
        <div class="text-3xl">{{ props.title }}</div>
      </div>
      <div v-compute class="table-controls mt-2">
        <el-form inline class="flex justify-between flex-wrap">
          <div>
            <form-items
              class="mr-2 w-50%"
              @keydown.enter.prevent="getLists()"
            />
            <el-form-item>
              <el-button @click="getLists({ page: 1 })"> 查询 </el-button>
            </el-form-item>
          </div>

          <div class="flex flex-wrap">
            <el-button
              class="mb-2"
              v-hasPermi="['product:recycleAttribute:batchRecycle']"
              style="margin-left: 8px"
              type="success"
              :disabled="selection.length === 0"
              @click="recycleList"
            >
              批量还原
            </el-button>
            <el-button
              class="mb-2"
              v-hasPermi="['product:recycleAttribute:batchDelete']"
              style="margin-left: 8px"
              type="danger"
              :disabled="selection.length === 0"
              @click="deleteList"
            >
              批量删除
            </el-button>
          </div>
        </el-form>
      </div>
      <wrapper>
        <el-table
          ref="tableRef"
          v-compute.target
          v-loading="loading"
          :data="tableData"
          height="100%"
          :row-key="props.prefix"
          border
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <slot name="cols" />
          <!-- <cols /> -->
          <el-table-column label="操作" show-overflow-tooltip width="120">
            <template #default="{ row }">
              <div class="table-op">
                <span
                  v-hasPermi="['product:recycleAttribute:recyle']"
                  class="text-blue-500"
                  @click="recycleProcess(row)"
                  >还原</span
                >
                <span
                  v-hasPermi="['product:recycleAttribute:delete']"
                  class="text-red-500"
                  @click="deleteProcess(row)"
                  >删除</span
                >
              </div>
            </template>
          </el-table-column>
        </el-table>
      </wrapper>
      <div v-compute class="flex justify-end">
        <Pagination
          v-show="total > 0"
          v-model:page="queryForm.page"
          v-model:limit="queryForm.pageSize"
          :total="total"
          @pagination="getLists"
        />
      </div>
    </el-main>
  </el-container>
</template>

<script setup name="Processes" lang="jsx">
import { ElMessage, ElMessageBox } from 'element-plus'
import { provide, watch } from 'vue'
import Pagination from '@qiyin/components/Pagination'
import { useCol, useFormItem, useHeight } from '@qiyin/hooks'

const props = defineProps({
  data: {
    type: Object,
    default: null
  },
  cols: {
    type: Function,
    default: () => {}
  },
  title: {
    type: String,
    default: null
  },
  /**
   * 获取api接口
   */
  getApi: {
    type: Function,
    default: () => {}
  },
  /**
   * 还原api接口
   */
  recycleApi: {
    type: Function,
    default: () => {
      return {}
    }
  },
  /**
   * 删除api接口
   */
  deleteApi: {
    type: Function,
    default: () => {}
  },
  /**
   * 编码
   */
  prefix: {
    type: String,
    default: ''
  },
  /**
   * 是否需要Pagination
   */
  isPagination: {
    type: Boolean,
    default: true
  },
  responseFormatter: {
    type: Function,
    default: null
  },
  queryParams: {
    type: Function,
    default: () => ({}),
  }
})

const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)

const updateTabel = function (value) {
  queryForm.category = []
  getLists({ page: 1 })
}
provide('updateTabel', updateTabel)
// 表格 prop
const cols = props.cols
const selection = ref([])
// 获取列表的参数
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  code: '',
  conditions: '',
  category: [],
  type: '',
  isDel: -1,
  ...props.queryParams
})
const { modelForm, formItems, reset } = useFormItem(props.data)

const { wrapper, vCompute } = useHeight({
  defaultHeight: '180px'
})

function handleSelect(select) {
  selection.value = select
}

watch(
  () => modelForm.type,
  () => {
    getLists()
  }
)

async function getLists(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    ...modelForm,
    conditions: modelForm?.conditions?.trim()
  }
  let res = await props.getApi(body)
  if (props.responseFormatter) {
    res = await props.responseFormatter(res)
  }
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

// 批量还原
async function recycleList() {
  ElMessageBox.confirm('确定批量还原选中的数据吗?', '批量还原', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await props.recycleApi(
      selection.value.map((i) => i[props.prefix])
    )
    if (res.code === 200) {
      ElMessage.success('批量还原成功')
      queryForm.page = 1
      getLists()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}

// 还原
function recycleProcess(row) {
  ElMessageBox({
    title: '还原数据',
    message: '确认要还原该数据吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '还原中...'
        const res = await props.recycleApi([row[props.prefix]])
        if (res.code === 200) {
          instance.confirmButtonLoading = false
          ElMessage.success('还原成功')
          getLists()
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

// 批量删除
async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的数据吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await props.deleteApi(
      selection.value.map((i) => i[props.prefix])
    )
    if (res.code === 200) {
      ElMessage.success('批量删除成功')
      queryForm.page = 1
      getLists()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}

// 删除
function deleteProcess(row) {
  ElMessageBox({
    title: '删除数据',
    message: '确认要删除该数据吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await props.deleteApi([row[props.prefix]])
        if (res.code === 200) {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          getLists()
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

async function init() {
  loading.value = true
  await getLists()
  loading.value = false
}

init()
</script>

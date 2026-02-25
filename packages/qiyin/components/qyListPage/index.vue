<template>
  <div class="qy-list-page">
    <!-- 过滤条件区域 -->
    <el-form
      v-if="showFilter"
      ref="filterFormRef"
      :model="modelForm"
      :inline="true"
      class="filter-container"
      v-compute
    >
      <component :is="formItems" />
      <el-form-item>
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="resetQuery">重置</el-button>
        <slot name="filter-buttons"></slot>
      </el-form-item>
    </el-form>

    <!-- 按钮组区域 -->
    <div v-if="showButtons" class="button-container" v-compute>
      <slot name="buttons"></slot>
    </div>

    <!-- 表格区域 -->
    <component :is="wrapper">
      <qy-table
        ref="tableRef"
        v-compute.target
        :data="tableData"
        v-bind="tableProps"
        @selection-change="handleSelectionChange"
      >
        <component :is="cols" />
        <slot></slot>
      </qy-table>

      <!-- 分页区域 -->
      <div v-if="showPagination" class="pagination-container">
        <pagination
          v-model:page="query.page"
          v-model:limit="query.pageSize"
          :total="total"
          @pagination="handleQuery"
        />
      </div>
    </component>
  </div>
</template>

<script setup lang="jsx">
import { ref, reactive, computed, onMounted, watch, nextTick } from 'vue'
import { ElForm, ElFormItem, ElButton } from 'element-plus'
import { useFormItem, useCol, useHeight } from '@qiyin/hooks'
import Pagination from '@qiyin/components/Pagination'

const props = defineProps({
  // 表格配置
  tableProps: {
    type: Object,
    default: () => ({})
  },
  // 是否显示过滤条件区域
  showFilter: {
    type: Boolean,
    default: true
  },
  // 是否显示按钮组区域
  showButtons: {
    type: Boolean,
    default: true
  },
  // 是否显示分页
  showPagination: {
    type: Boolean,
    default: true
  },
  // 表单项配置
  formItems: {
    type: Array,
    default: () => []
  },
  // 表格列配置
  columns: {
    type: Array,
    default: () => []
  },
  // 表格唯一标识，用于列设置持久化
  tableId: {
    type: String,
    default: ''
  },
  // 请求函数
  requestFn: {
    type: Function,
    required: true
  },
  // 默认查询参数
  defaultQuery: {
    type: Object,
    default: () => ({})
  },
  // 是否自动加载数据
  autoLoad: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits([
  'selection-change',
  'query-success',
  'query-error',
  'reset'
])

// 使用useHeight hook实现自适应高度
const { wrapper, vCompute } = useHeight()

// 表格数据
const tableData = ref([])
const total = ref(0)
const loading = ref(false)
const tableRef = ref(null)

// 查询参数
const query = reactive({
  page: 1,
  pageSize: 10,
  ...props.defaultQuery
})

// 使用useFormItem hook处理表单
const { modelForm, formItems, reset } = useFormItem(props.formItems, {
  form: props.defaultQuery,
  compact: true
})

// 使用useCol hook处理表格列
const { cols } = useCol(props.columns, {
  id: props.tableId
})

// 查询数据
const handleQuery = async () => {
  if (loading.value) return
  loading.value = true

  try {
    // 合并表单数据和分页数据
    const params = {
      ...query,
      ...modelForm
    }

    const res = await props.requestFn(params)

    // 根据接口返回格式可能需要调整
    tableData.value = res.rows || res.list || res.data || []
    total.value = res.total || 0

    emit('query-success', res)
  } catch (error) {
    console.error('查询失败:', error)
    emit('query-error', error)
  } finally {
    loading.value = false
  }
}

// 重置查询
const resetQuery = () => {
  reset()
  query.page = 1
  handleQuery()
  emit('reset')
}

// 选择行变化
const handleSelectionChange = (selection) => {
  emit('selection-change', selection)
}

// 暴露方法给父组件
defineExpose({
  handleQuery,
  resetQuery,
  tableRef,
  query,
  modelForm
})

// 监听defaultQuery变化
watch(
  () => props.defaultQuery,
  (newVal) => {
    Object.assign(query, newVal)
    Object.assign(modelForm, newVal)
  },
  { deep: true }
)

// 组件挂载时自动加载数据
onMounted(() => {
  if (props.autoLoad) {
    nextTick(() => {
      handleQuery()
    })
  }
})
</script>

<style scoped>
.qy-list-page {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.filter-container {
  padding: 16px 16px 0;
  background-color: #fff;
  border-radius: 4px;
  margin-bottom: 16px;
}

.button-container {
  padding: 8px 16px;
  background-color: #fff;
  border-radius: 4px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
}

.pagination-container {
  padding: 8px 0;
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>

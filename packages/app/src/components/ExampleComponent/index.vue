<template>
  <div class="p-4 bg-white rounded-lg shadow-md">
    <h2 class="text-xl font-bold text-gray-800 mb-4">{{ formattedTitle }}</h2>

    <el-form :model="formData" label-width="100px" class="mb-4">
      <el-form-item label="名称">
        <el-input v-model="formData.name" placeholder="请输入名称" />
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="formData.status" placeholder="请选择状态">
          <el-option label="启用" :value="1" />
          <el-option label="禁用" :value="0" />
        </el-select>
      </el-form-item>
      <el-form-item label="数量">
        <input-number v-model="formData.quantity" label="数量" suffix="个" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSubmit">提交</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <div class="mt-6">
      <h3 class="text-lg font-semibold mb-2">数据列表</h3>
      <el-table :data="listData" border style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="名称" />
        <el-table-column prop="status" label="状态">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
              {{ scope.row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="quantity" label="数量" />
        <el-table-column prop="createdAt" label="创建时间" />
      </el-table>
      <el-pagination
        class="mt-4 text-right"
        background
        layout="prev, pager, next"
        :total="totalItems"
        :page-size="pageSize"
        :current-page="currentPage"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import inputNumber from '@qiyin/components/productPreview/components/controls/input-number.vue'
import { useCounter } from '@qiyin/hooks/useCounter'

// 1. Props 和 Emits
const props = defineProps({
  title: { type: String, default: '示例业务组件' },
  initialPageSize: { type: Number, default: 10 },
})

const emit = defineEmits(['submit', 'pageChange'])

// 2. 响应式状态
const formData = reactive({
  name: '',
  status: 1,
  quantity: 0,
})

const listData = ref<any[]>([])
const totalItems = ref(0)
const currentPage = ref(1)
const pageSize = ref(props.initialPageSize)

// 3. 计算属性
const formattedTitle = computed(() => `✨ ${props.title} - 数据管理 ✨`)

// 4. 组合式函数 (Hooks) 示例
// 假设 useCounter 是一个自定义 hook，用于管理计数逻辑
const { count, increment, decrement } = useCounter(0)

// 5. 方法
const fetchData = async (page: number = 1) => {
  // 模拟 API 请求
  console.log(`Fetching data for page ${page} with filters:`, formData)
  await new Promise(resolve => setTimeout(resolve, 500))
  listData.value = [
    { id: 1, name: '商品A', status: 1, quantity: 10, createdAt: '2026-01-01' },
    { id: 2, name: '商品B', status: 0, quantity: 5, createdAt: '2026-01-02' },
    { id: 3, name: '商品C', status: 1, quantity: 12, createdAt: '2026-01-03' },
  ]
  totalItems.value = 30 // 模拟总数
  currentPage.value = page
  ElMessage.success('数据加载成功！')
}

const handleSubmit = () => {
  console.log('表单提交:', formData)
  emit('submit', formData)
  fetchData()
  ElMessage.success('表单提交成功！')
}

const handleReset = () => {
  formData.name = ''
  formData.status = 1
  formData.quantity = 0
  fetchData()
  ElMessage.info('表单已重置。')
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  emit('pageChange', page)
  fetchData(page)
}

// 6. 生命周期钩子
onMounted(() => {
  fetchData()
})

// 7. 暴露给父组件的方法
defineExpose({
  fetchData,
  handleSubmit,
})
</script>

<style scoped>
/* 示例组件的局部样式，使用 Tailwind CSS 优先，必要时可添加自定义样式 */
/* .custom-component-style { */
/*   color: var(--el-color-primary); */
/* } */
</style>

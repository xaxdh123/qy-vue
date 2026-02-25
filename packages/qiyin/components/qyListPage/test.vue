<template>
  <div class="app-container">
    <qy-list-page
      ref="listPageRef"
      :request-fn="fetchData"
      :form-items="formItems"
      :columns="columns"
      table-id="testTable"
      :default-query="defaultQuery"
      @selection-change="handleSelect"
      @query-success="handleQuerySuccess"
    >
      <!-- 自定义过滤条件按钮 -->
      <template #filter-buttons>
        <el-button type="primary" @click="handleSaveFilter">保存筛选条件</el-button>
      </template>
      
      <!-- 自定义操作按钮 -->
      <template #buttons>
        <el-button type="primary" @click="handleAdd">新增</el-button>
        <el-button 
          type="danger" 
          :disabled="!selection.length"
          @click="handleBatchDelete"
        >批量删除</el-button>
        <el-button type="warning" @click="handleExport">导出</el-button>
      </template>
      
      <!-- 自定义操作列 -->
      <el-table-column label="操作" fixed="right" width="150">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
          <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          <el-button type="success" link @click="handleView(row)">查看</el-button>
        </template>
      </el-table-column>
    </qy-list-page>
    
    <!-- 弹窗组件 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '新增' : dialogType === 'edit' ? '编辑' : '查看'"
      width="500px"
    >
      <el-form :model="formData" label-width="80px">
        <el-form-item label="名称">
          <el-input v-model="formData.name" :disabled="dialogType === 'view'"></el-input>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="formData.status" :disabled="dialogType === 'view'">
            <el-option label="启用" value="1"></el-option>
            <el-option label="禁用" value="0"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input 
            v-model="formData.remark" 
            type="textarea" 
            :disabled="dialogType === 'view'"
          ></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" v-if="dialogType !== 'view'">
            确定
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import QyListPage from './index.vue'

// 表单项配置
const formItems = [
  {
    label: '名称',
    key: 'name',
    type: 'string'
  },
  {
    label: '状态',
    key: 'status',
    type: 'select',
    options: [
      { label: '全部', value: '' },
      { label: '启用', value: '1' },
      { label: '禁用', value: '0' }
    ]
  },
  {
    label: '创建时间',
    key: 'createTime',
    type: 'date',
    props: {
      type: 'datetimerange'
    }
  }
]

// 表格列配置
const columns = [
  { type: 'selection' },
  { label: 'ID', prop: 'id' },
  { label: '名称', prop: 'name' },
  { 
    label: '状态', 
    prop: 'status',
    render: (h, { row }) => {
      return h('span', {
        class: row.status === '1' ? 'text-success' : 'text-danger'
      }, row.status === '1' ? '启用' : '禁用')
    }
  },
  { label: '创建时间', prop: 'createTime' },
  { label: '更新时间', prop: 'updateTime' },
  { label: '备注', prop: 'remark' }
]

// 默认查询参数
const defaultQuery = {
  page: 1,
  pageSize: 10
}

// 列表页引用
const listPageRef = ref(null)

// 选中行
const selection = ref([])

// 弹窗相关
const dialogVisible = ref(false)
const dialogType = ref('') // add, edit, view
const formData = reactive({
  id: '',
  name: '',
  status: '1',
  remark: ''
})

// 模拟数据
const mockData = [
  {
    id: '1',
    name: '测试数据1',
    status: '1',
    createTime: '2023-01-01 12:00:00',
    updateTime: '2023-01-02 12:00:00',
    remark: '这是测试数据1的备注'
  },
  {
    id: '2',
    name: '测试数据2',
    status: '0',
    createTime: '2023-01-03 12:00:00',
    updateTime: '2023-01-04 12:00:00',
    remark: '这是测试数据2的备注'
  },
  {
    id: '3',
    name: '测试数据3',
    status: '1',
    createTime: '2023-01-05 12:00:00',
    updateTime: '2023-01-06 12:00:00',
    remark: '这是测试数据3的备注'
  }
]

// 模拟请求函数
const fetchData = async (params) => {
  console.log('请求参数:', params)
  
  // 模拟网络请求延迟
  await new Promise(resolve => setTimeout(resolve, 500))
  
  // 模拟筛选
  let filteredData = [...mockData]
  
  if (params.name) {
    filteredData = filteredData.filter(item => item.name.includes(params.name))
  }
  
  if (params.status) {
    filteredData = filteredData.filter(item => item.status === params.status)
  }
  
  if (params.createTime && params.createTime.length === 2) {
    // 实际项目中应该进行日期比较
    console.log('按创建时间筛选:', params.createTime)
  }
  
  return {
    rows: filteredData,
    total: filteredData.length
  }
}

// 处理选择行变化
const handleSelect = (select) => {
  selection.value = select
  console.log('选中行:', selection.value)
}

// 处理查询成功
const handleQuerySuccess = (res) => {
  console.log('查询成功:', res)
}

// 保存筛选条件
const handleSaveFilter = () => {
  ElMessage.success('筛选条件保存成功')
}

// 新增
const handleAdd = () => {
  dialogType.value = 'add'
  formData.id = ''
  formData.name = ''
  formData.status = '1'
  formData.remark = ''
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row) => {
  dialogType.value = 'edit'
  formData.id = row.id
  formData.name = row.name
  formData.status = row.status
  formData.remark = row.remark
  dialogVisible.value = true
}

// 查看
const handleView = (row) => {
  dialogType.value = 'view'
  formData.id = row.id
  formData.name = row.name
  formData.status = row.status
  formData.remark = row.remark
  dialogVisible.value = true
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该数据吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('删除成功')
    listPageRef.value.handleQuery()
  }).catch(() => {})
}

// 批量删除
const handleBatchDelete = () => {
  if (selection.value.length === 0) {
    ElMessage.warning('请选择要删除的数据')
    return
  }
  
  ElMessageBox.confirm(`确定要删除选中的 ${selection.value.length} 条数据吗?`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('批量删除成功')
    listPageRef.value.handleQuery()
  }).catch(() => {})
}

// 导出
const handleExport = () => {
  ElMessage.success('导出成功')
}

// 提交表单
const handleSubmit = () => {
  if (!formData.name) {
    ElMessage.warning('请输入名称')
    return
  }
  
  if (dialogType.value === 'add') {
    ElMessage.success('新增成功')
  } else if (dialogType.value === 'edit') {
    ElMessage.success('编辑成功')
  }
  
  dialogVisible.value = false
  listPageRef.value.handleQuery()
}

onMounted(() => {
  // 初始化加载数据
  listPageRef.value.handleQuery()
})
</script>

<style scoped>
.text-success {
  color: #67c23a;
}

.text-danger {
  color: #f56c6c;
}
</style>
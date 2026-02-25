<template>
  <qy-list-page
    ref="listPageRef"
    :request-fn="fetchData"
    :form-items="formItems"
    :columns="columns"
    table-id="example-table"
    :default-query="defaultQuery"
    @selection-change="handleSelectionChange"
  >
    <!-- 自定义过滤条件按钮 -->
    <template #filter-buttons>
      <el-button @click="handleExport">导出</el-button>
    </template>
    
    <!-- 自定义操作按钮 -->
    <template #buttons>
      <el-button type="primary" @click="handleAdd">新增</el-button>
      <el-button type="danger" :disabled="!selectedRows.length" @click="handleBatchDelete">批量删除</el-button>
    </template>
    
    <!-- 自定义列，如果需要 -->
    <el-table-column label="操作" fixed="right" width="150">
      <template #default="{ row }">
        <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
        <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
      </template>
    </el-table-column>
  </qy-list-page>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElButton, ElMessage, ElMessageBox } from 'element-plus'
import QyListPage from '@qiyin/components/qyListPage'
import { useRequest } from 'vue-request'

// 列表页引用
const listPageRef = ref(null)

// 选中的行
const selectedRows = ref([])

// 默认查询参数
const defaultQuery = {
  status: 1,
  date: ''
}

// 表单项配置
const formItems = [
  {
    label: '订单编号',
    prop: 'orderNo',
    type: 'input',
    placeholder: '请输入订单编号'
  },
  {
    label: '订单状态',
    prop: 'status',
    type: 'select',
    options: [
      { label: '全部', value: '' },
      { label: '待处理', value: 1 },
      { label: '已处理', value: 2 },
      { label: '已取消', value: 3 }
    ],
    placeholder: '请选择订单状态'
  },
  {
    label: '创建日期',
    prop: 'date',
    type: 'date',
    placeholder: '请选择创建日期'
  }
]

// 表格列配置
const columns = [
  {
    type: 'selection',
    width: 50,
    fixed: 'left'
  },
  {
    type: 'index',
    label: '序号',
    width: 60,
    fixed: 'left'
  },
  {
    prop: 'orderNo',
    label: '订单编号',
    width: 180,
    copy: true
  },
  {
    prop: 'customerName',
    label: '客户名称',
    width: 180
  },
  {
    prop: 'amount',
    label: '订单金额',
    width: 120
  },
  {
    prop: 'status',
    label: '订单状态',
    width: 120,
    options: [
      { label: '待处理', value: 1 },
      { label: '已处理', value: 2 },
      { label: '已取消', value: 3 }
    ]
  },
  {
    prop: 'createTime',
    label: '创建时间',
    width: 180
  },
  {
    prop: 'remark',
    label: '备注',
    minWidth: 200
  }
]

// 模拟请求函数
const fetchData = (params) => {
  console.log('请求参数:', params)
  // 这里替换为实际的API请求
  return new Promise((resolve) => {
    setTimeout(() => {
      const data = {
        total: 100,
        rows: Array.from({ length: params.pageSize }).map((_, index) => ({
          id: index + 1 + (params.page - 1) * params.pageSize,
          orderNo: `ORD${String(index + 1 + (params.page - 1) * params.pageSize).padStart(6, '0')}`,
          customerName: `客户${index + 1}`,
          amount: Math.floor(Math.random() * 10000) / 100,
          status: Math.floor(Math.random() * 3) + 1,
          createTime: new Date().toLocaleString(),
          remark: `这是订单${index + 1}的备注信息`
        }))
      }
      resolve(data)
    }, 500)
  })
}

// 处理选择行变化
const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}

// 处理新增
const handleAdd = () => {
  ElMessage.success('点击了新增按钮')
  // 实现新增逻辑
}

// 处理编辑
const handleEdit = (row) => {
  ElMessage.success(`编辑行: ${row.orderNo}`)
  // 实现编辑逻辑
}

// 处理删除
const handleDelete = (row) => {
  ElMessageBox.confirm(`确认删除订单 ${row.orderNo}?`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success(`删除成功: ${row.orderNo}`)
    // 删除后刷新列表
    listPageRef.value.handleQuery()
  }).catch(() => {})
}

// 处理批量删除
const handleBatchDelete = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请选择要删除的记录')
    return
  }
  
  ElMessageBox.confirm(`确认删除选中的 ${selectedRows.value.length} 条记录?`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success(`批量删除成功: ${selectedRows.value.length} 条记录`)
    // 删除后刷新列表
    listPageRef.value.handleQuery()
  }).catch(() => {})
}

// 处理导出
const handleExport = () => {
  ElMessage.success('开始导出数据')
  // 实现导出逻辑
}
</script>
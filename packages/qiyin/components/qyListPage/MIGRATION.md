# QyListPage 迁移指南

本文档提供了将现有列表页面迁移到 QyListPage 组件的详细指南。

## 迁移步骤

### 1. 分析现有页面结构

在开始迁移之前，需要分析现有页面的结构，确定以下关键部分：

- 过滤条件表单（通常使用 `useFormItem`）
- 表格列配置（通常使用 `useCol`）
- 数据请求函数
- 自定义按钮和操作
- 表格事件处理函数

### 2. 引入 QyListPage 组件

```javascript
import QyListPage from '@qiyin/components/qyListPage'
```

### 3. 替换模板结构

将现有的模板结构替换为 QyListPage 组件：

```vue
<template>
  <qy-list-page
    ref="listPageRef"
    :request-fn="fetchData"
    :form-items="formItems"
    :columns="columns"
    table-id="yourTableId"
    :default-query="defaultQuery"
    @selection-change="handleSelect"
    @query-success="handleQuerySuccess"
  >
    <!-- 自定义过滤条件按钮 -->
    <template #filter-buttons>
      <!-- 放置自定义过滤条件按钮 -->
    </template>
    
    <!-- 自定义操作按钮 -->
    <template #buttons>
      <!-- 放置自定义操作按钮 -->
    </template>
    
    <!-- 自定义列或其他内容 -->
    <!-- 可以添加自定义的表格列 -->
  </qy-list-page>
</template>
```

### 4. 准备数据和配置

#### 4.1 表单项配置

将现有的 `useFormItem` 配置转换为 QyListPage 的 `formItems` 属性：

```javascript
// 原有代码
const queryModel = reactive([
  {
    label: '名称',
    key: 'name',
    type: 'string'
  },
  // 其他表单项...
])

const { SaveComponent } = useFormItem(
  queryModel,
  {
    syncQuery: true,
    id: ComponentName
  }
)

// 迁移后，直接使用 queryModel 作为 formItems
const formItems = queryModel
```

#### 4.2 表格列配置

将现有的 `useCol` 配置转换为 QyListPage 的 `columns` 属性：

```javascript
// 原有代码
const colModels = [
  { type: 'selection' },
  { label: 'ID', prop: 'id' },
  // 其他列配置...
]

const { cols } = useCol(colModels, {
  id: ComponentName
})

// 迁移后，直接使用 colModels 作为 columns
const columns = colModels
```

#### 4.3 数据请求函数

创建符合 QyListPage 要求的请求函数：

```javascript
// 原有的查询函数
async function handleQuery() {
  // 处理查询参数
  const params = {
    ...query,
    ...modelForm
    // 其他参数处理...
  }
  
  // 发起请求
  const [err, res] = await to(API.getList(params))
  
  if (err) return
  
  // 处理返回数据
  tableData.value = res.data.records
  total.value = res.data.total
}

// 迁移后的请求函数
const fetchData = async (params) => {
  // 处理请求参数
  const requestParams = {
    ...params,
    // 其他参数处理...
  }
  
  // 发起请求
  const [err, res] = await to(API.getList(requestParams))
  
  if (err) {
    return { rows: [], total: 0 }
  }
  
  // 处理返回数据
  return {
    rows: res.data.records,
    total: res.data.total
  }
}
```

### 5. 处理事件和方法

#### 5.1 表格选择事件

```javascript
// 处理选择行变化
const handleSelect = (selection) => {
  // 处理选中行
}
```

#### 5.2 查询成功事件

```javascript
// 处理查询成功
const handleQuerySuccess = (res) => {
  // 处理查询成功后的逻辑
}
```

#### 5.3 调用查询方法

使用 `listPageRef.handleQuery()` 替代原有的查询方法调用：

```javascript
// 原有代码
function someAction() {
  // 执行某些操作
  handleQuery()
}

// 迁移后
function someAction() {
  // 执行某些操作
  listPageRef.value.handleQuery()
}
```

### 6. 处理自定义操作列

如果有自定义的操作列，可以在 QyListPage 内部添加：

```vue
<qy-list-page ...>
  <!-- 自定义操作列 -->
  <el-table-column label="操作" fixed="right" width="150">
    <template #default="{ row }">
      <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
      <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
    </template>
  </el-table-column>
</qy-list-page>
```

## 迁移注意事项

1. **表单项配置**：确保表单项配置与 `useFormItem` 的格式一致。

2. **表格列配置**：确保表格列配置与 `useCol` 的格式一致。

3. **请求函数返回格式**：请求函数必须返回 `{ rows: [], total: 0 }` 格式的数据。

4. **表格引用**：如果需要直接操作表格，可以通过 `listPageRef.value.tableRef` 获取表格引用。

5. **表单引用**：如果需要直接操作表单，可以通过 `listPageRef.value.formRef` 获取表单引用。

6. **查询参数**：QyListPage 会自动处理分页参数，如果有特殊的参数处理逻辑，需要在 `fetchData` 函数中处理。

7. **自定义按钮**：使用插槽 `filter-buttons` 和 `buttons` 添加自定义按钮。

8. **自定义列**：直接在 QyListPage 内部添加自定义列。

## 完整迁移示例

请参考 `migration-example.vue` 文件，该文件展示了如何将 `diansanOrders/index.vue` 页面迁移到 QyListPage 组件。
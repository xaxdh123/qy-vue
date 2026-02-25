# QyListPage 通用列表页面组件

`QyListPage` 是一个封装了常见列表页面布局和功能的通用组件，包含过滤条件区域、按钮组区域、表格区域和分页区域，适用于大多数具有相似布局的列表页面。

## 特性

- 统一的列表页面布局
- 集成表单过滤条件
- 自适应高度的表格
- 内置分页功能
- 支持表格列配置和持久化
- 支持自定义按钮和操作
- 自动处理数据加载和刷新

## 安装

组件已集成在 `@qiyin/components` 包中，可直接引入使用：

```javascript
import QyListPage from '@qiyin/components/qyListPage'
```

## 基本用法

```vue
<template>
  <qy-list-page
    ref="listPageRef"
    :request-fn="fetchData"
    :form-items="formItems"
    :columns="columns"
    table-id="my-table"
    @selection-change="handleSelectionChange"
  >
    <!-- 自定义按钮 -->
    <template #buttons>
      <el-button type="primary" @click="handleAdd">新增</el-button>
    </template>
    
    <!-- 自定义列 -->
    <el-table-column label="操作" fixed="right" width="150">
      <template #default="{ row }">
        <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
        <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
      </template>
    </el-table-column>
  </qy-list-page>
</template>
```

## 属性

| 属性名 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| tableProps | 表格属性，直接传递给 qy-table 组件 | Object | {} |
| showFilter | 是否显示过滤条件区域 | Boolean | true |
| showButtons | 是否显示按钮组区域 | Boolean | true |
| showPagination | 是否显示分页 | Boolean | true |
| formItems | 表单项配置，用于生成过滤条件表单 | Array | [] |
| columns | 表格列配置 | Array | [] |
| tableId | 表格唯一标识，用于列设置持久化 | String | '' |
| requestFn | 数据请求函数，必须返回 Promise | Function | - |
| defaultQuery | 默认查询参数 | Object | {} |
| autoLoad | 是否自动加载数据 | Boolean | true |

## 事件

| 事件名 | 说明 | 回调参数 |
| --- | --- | --- |
| selection-change | 表格选择项发生变化时触发 | selection: 选中的行 |
| query-success | 查询成功时触发 | res: 请求返回的数据 |
| query-error | 查询失败时触发 | error: 错误信息 |
| reset | 重置查询条件时触发 | - |

## 插槽

| 插槽名 | 说明 |
| --- | --- |
| filter-buttons | 过滤条件区域的按钮 |
| buttons | 按钮组区域 |
| default | 表格内容，可用于添加自定义列 |

## 方法

通过 `ref` 可以获取到组件实例并调用以下方法：

| 方法名 | 说明 | 参数 |
| --- | --- | --- |
| handleQuery | 触发查询 | - |
| resetQuery | 重置查询条件并触发查询 | - |

## 表单项配置

表单项配置基于 `useFormItem` hook，支持以下类型：

```javascript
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
      { label: '已处理', value: 2 }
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
```

## 表格列配置

表格列配置基于 `useCol` hook，支持以下配置：

```javascript
const columns = [
  {
    type: 'selection',
    width: 50,
    fixed: 'left'
  },
  {
    type: 'index',
    label: '序号',
    width: 60
  },
  {
    prop: 'orderNo',
    label: '订单编号',
    width: 180,
    copy: true // 支持复制
  },
  {
    prop: 'status',
    label: '订单状态',
    width: 120,
    options: [ // 支持选项映射
      { label: '待处理', value: 1 },
      { label: '已处理', value: 2 },
      { label: '已取消', value: 3 }
    ]
  }
]
```

## 完整示例

请参考 `example.vue` 文件中的完整示例。

## 注意事项

1. `requestFn` 必须返回一个 Promise，且返回数据格式应包含 `rows`/`list`/`data` 和 `total` 字段。
2. 组件内部使用了 `useHeight` hook 实现表格高度自适应，确保父容器有明确的高度。
3. 表格列配置支持持久化，需要提供唯一的 `tableId`。
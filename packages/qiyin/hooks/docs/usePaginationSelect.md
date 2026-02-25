# usePaginationSelect

`usePaginationSelect` 是一个用于管理分页表格多选功能的自定义 Hook。它提供了跨页选择、默认选中和行选择等功能，特别适用于 Element Plus 表格组件。

## 基础用法

```typescript
import { usePaginationSelect } from '@qiyin/hooks'
import type { ElTable } from 'element-plus'
import { ref } from 'vue'

const tableRef = ref<InstanceType<typeof ElTable>>()
const { selection, handleSelect, setDefaultSelect } = usePaginationSelect({
  tableRef,
  defaultCodes: ['1', '2', '3'],
  codes: 'id',
  service: (params) => getDetailApi(params)
})
```

## API

### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| opts | 配置选项 | `Options<D>` | - |

### Options 类型定义

```typescript
interface Options<D> {
  tableRef?: Ref<InstanceType<typeof ElTable> | null>  // 表格实例引用
  defaultCodes: string[]  // 默认选中的 code 列表
  codes: string          // 用于标识的字段名
  service?: (           // 获取详情的接口
    ...args: any[]
  ) => D extends { data: infer R } ? Promise<{ data: R }> : Promise<any>
}
```

### 返回值

| 名称 | 说明 | 类型 |
|------|------|------|
| defaultSelection | 默认选中的数据 | `Ref<D[]>` |
| selection | 当前选中的数据 | `Ref<T[]>` |
| setDefaultSelect | 设置默认选中的方法 | `() => Promise<void>` |
| handleSelect | 处理表格选择事件的方法 | `(selectedRows: T[]) => void` |
| pushRow | 选中指定行的方法 | `(row: T) => void` |

## 示例

### 基础使用
```typescript
const tableRef = ref<InstanceType<typeof ElTable>>()
const { selection, handleSelect, setDefaultSelect } = usePaginationSelect({
  tableRef,
  defaultCodes: ['1', '2', '3'],
  codes: 'id',
  service: (params) => getDetailApi(params)
})

// 在模板中使用
<template>
  <el-table
    ref="tableRef"
    :data="tableData"
    @selection-change="handleSelect"
  >
    <el-table-column type="selection" />
    <!-- 其他列 -->
  </el-table>
</template>
```

### 设置默认选中
```typescript
const { setDefaultSelect } = usePaginationSelect({
  tableRef,
  defaultCodes: ['1', '2', '3'],
  codes: 'id',
  service: (params) => getDetailApi(params)
})

// 组件挂载后设置默认选中
onMounted(async () => {
  await setDefaultSelect()
})
```

### 手动选中行
```typescript
const { pushRow } = usePaginationSelect({
  tableRef,
  defaultCodes: [],
  codes: 'id'
})

// 点击行时选中
function handleRowClick(row) {
  pushRow(row)
}
```

### 获取选中数据
```typescript
const { selection } = usePaginationSelect({
  tableRef,
  defaultCodes: [],
  codes: 'id'
})

// 监听选中变化
watch(selection, (selectedRows) => {
  console.log('当前选中:', selectedRows)
})
```

## 特性

- 支持跨页选择
- 自动处理默认选中
- 与 Element Plus 表格组件集成
- 支持手动选中/取消选中
- 响应式选中状态管理

## 注意事项

- 需要配合 Element Plus 的 `el-table` 组件使用
- `service` 函数需要返回符合接口规范的数据结构
- 默认选中功能需要在表格初始化后调用
- 确保 `codes` 字段与数据结构匹配
- 建议在 `onMounted` 钩子中调用 `setDefaultSelect` 
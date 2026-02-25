# useCol

`useCol` 是一个用于生成和管理 Element Plus 表格列配置的强大 Hook。它提供了丰富的列类型和功能，支持列的自定义渲染、编辑、排序和持久化等特性。

## 基础用法

```typescript
import { useCol } from '@qiyin/hooks'

// 基础列配置
const { cols } = useCol([
  { label: '序号', type: 'index' },
  { label: '姓名', prop: 'name' },
  { label: '年龄', prop: 'age' }
])

// 在模板中使用
<template>
  <el-table :data="tableData">
    <cols />
  </el-table>
</template>
```

## API

### 参数

#### cols

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| label | 列标题 | `string` | - |
| prop | 列属性名 | `string` | - |
| type | 列类型 | `ColTypes` | 'default' |
| visible | 是否显示 | `boolean` | true |
| width | 列宽度 | `string \| number` | - |
| fixed | 列固定位置 | `'left' \| 'right' \| false` | false |
| render | 自定义渲染函数 | `(h, context) => VNode \| string \| number` | - |
| group | 分组列配置 | `Refable<ColumnProps[]>` | - |
| setupKey | 动态标签的唯一键 | `string` | - |
| defaultValue | 默认值 | `string` | - |
| copy | 是否支持复制 | `boolean` | false |

#### commonProps

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| setup | 是否启用列设置 | `boolean` | false |
| id | 表格唯一标识 | `string \| number` | - |
| mobileClearFixed | 移动端是否清除固定列 | `boolean` | false |

### 返回值

| 参数 | 说明 | 类型 |
|------|------|------|
| cols | 列渲染组件 | `Component` |
| updateCol | 更新列配置 | `(fn: (cols: ColumnProps[], forceUpdate: () => void) => void) => void` |
| forceUpdate | 强制更新 | `() => void` |

### 列类型

支持以下列类型：

- `default`: 默认列类型
- `index`: 索引列
- `selection`: 选择列
- `expand`: 展开列
- `image`: 图片列
- `profile`: 个人资料列
- `edit-input`: 可编辑输入框
- `edit-select`: 可编辑下拉选择
- `edit-date`: 可编辑日期
- `edit-checkbox`: 可编辑复选框
- `edit-autocomplete`: 可编辑自动完成
- `menu`: 菜单列
- `menu-horizontal`: 水平菜单列
- `setup`: 列设置

## 示例

### 基础表格列
```typescript
const { cols } = useCol([
  { label: '序号', type: 'index', width: 60 },
  { label: '姓名', prop: 'name' },
  { label: '年龄', prop: 'age' }
])
```

### 自定义渲染列
```typescript
const { cols } = useCol([
  {
    label: '状态',
    prop: 'status',
    render: (h, { row }) => {
      return h('el-tag', {
        type: row.status === 1 ? 'success' : 'danger'
      }, row.statusText)
    }
  }
])
```

### 可编辑列
```typescript
const { cols } = useCol([
  {
    label: '备注',
    prop: 'remark',
    type: 'edit-input',
    onInput: ({ row }) => {
      // 处理输入事件
      console.log(row.remark)
    }
  },
  {
    label: '类型',
    prop: 'type',
    type: 'edit-select',
    options: [
      { label: '类型1', value: 1 },
      { label: '类型2', value: 2 }
    ],
    onSelect: ({ row }, value) => {
      // 处理选择事件
      console.log(value)
    }
  }
])
```

### 图片列
```typescript
const { cols } = useCol([
  {
    label: '头像',
    prop: 'avatar',
    type: 'image',
    image: {
      width: 50,
      height: 50,
      preview: true
    }
  }
])
```

### 列分组
```typescript
const { cols } = useCol([
  {
    label: '基本信息',
    group: [
      { label: '姓名', prop: 'name' },
      { label: '年龄', prop: 'age' }
    ]
  }
])
```

### 列设置持久化
```typescript
const { cols } = useCol(
  [
    { label: '姓名', prop: 'name' },
    { label: '年龄', prop: 'age' }
  ],
  {
    setup: true,
    id: 'user-table' // 必须提供唯一id
  }
)
```

## 特性

- 支持多种列类型
- 自定义列渲染
- 列编辑功能
- 列分组
- 列设置持久化
- 移动端适配
- 复制功能
- 图片预览
- 菜单操作
- 自动完成

## 注意事项

- 使用列设置功能时必须提供唯一的 `id`
- 动态 `label` 时需提供 `setupKey`
- 列设置会持久化到用户缓存中
- 移动端下可通过 `mobileClearFixed` 清除固定列
- 编辑列类型需要提供相应的回调函数
- 图片列支持预览和自定义尺寸
- 菜单列可配置多个操作项
- 复制功能会自动处理不同数据类型 
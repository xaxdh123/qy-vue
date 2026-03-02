# useSyncQueryParams

`useSyncQueryParams` 是一个用于同步 URL 查询参数和组件状态的自定义 Hook。它提供了自动的双向绑定功能，支持自定义序列化和反序列化逻辑。

## 基础用法

```typescript
import { useSyncQueryParams } from '@qiyin/hooks'
import { reactive } from 'vue'

const queryParams = reactive({
  page: 1,
  keyword: '',
  status: []
})

useSyncQueryParams(queryParams)
```

## API

### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| queryParams | 需要同步的查询参数对象 | `Ref<any> \| Reactive<any>` | - |
| opts | 配置选项 | `{ customSetterGetter?: Record<string, CustomSetterGetter \| PresetSerializerType> }` | `{}` |

### 类型定义

```typescript
interface CustomSetterGetter<T = any> {
  get: (val: string) => T   // 从 URL 参数转换为组件状态
  set: (val: T) => void     // 从组件状态转换为 URL 参数
}

type PresetSerializerType = 'date' | 'multipleSelect'
```

### 内置序列化类型

| 类型 | 说明 | URL 格式 |
|------|------|----------|
| date | 日期范围 | `startTime,endTime`（时间戳） |
| multipleSelect | 多选值 | `value1,value2,value3` |

## 示例

### 基础同步
```typescript
const queryParams = reactive({
  page: 1,
  size: 10,
  keyword: ''
})

useSyncQueryParams(queryParams)

// 当 queryParams 变化时，URL 会自动更新
queryParams.page = 2
// URL 将变为 ?page=2&size=10
```

### 日期范围同步
```typescript
const queryParams = reactive({
  dateRange: null,
  keyword: ''
})

useSyncQueryParams(queryParams, {
  customSetterGetter: {
    dateRange: 'date'
  }
})

// 设置日期范围
queryParams.dateRange = [new Date('2024-01-01'), new Date('2024-12-31')]
// URL 将变为 ?dateRange=1704067200000,1735689600000
```

### 多选值同步
```typescript
const queryParams = reactive({
  selectedIds: []
})

useSyncQueryParams(queryParams, {
  customSetterGetter: {
    selectedIds: 'multipleSelect'
  }
})

// 设置多选值
queryParams.selectedIds = ['1', '2', '3']
// URL 将变为 ?selectedIds=1,2,3
```

### 自定义序列化
```typescript
const queryParams = reactive({
  status: 'active'
})

useSyncQueryParams(queryParams, {
  customSetterGetter: {
    status: {
      get: (val: string) => val === '1' ? 'active' : 'inactive',
      set: (val: string) => val === 'active' ? '1' : '0'
    }
  }
})

// 当 status 为 'active' 时，URL 参数将为 ?status=1
```

### 组合使用
```typescript
const queryParams = reactive({
  dateRange: null,
  selectedTags: [],
  status: 'all'
})

useSyncQueryParams(queryParams, {
  customSetterGetter: {
    dateRange: 'date',
    selectedTags: 'multipleSelect',
    status: {
      get: (val) => val || 'all',
      set: (val) => val === 'all' ? '' : val
    }
  }
})
```

## 注意事项

- 使用 `@vueuse/core` 的 `useUrlSearchParams` 实现 URL 参数管理
- 支持与 Vue Router 和 TagsView 的集成
- 自动处理 `null` 和 `undefined` 值
- 支持数字类型的自动转换
- 当参数值为空时会自动从 URL 中移除该参数
- 支持自定义序列化和反序列化逻辑
- 组件挂载时会自动从 URL 同步初始值 
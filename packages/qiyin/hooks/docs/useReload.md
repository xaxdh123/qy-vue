# useReload

`useReload` 是一个用于处理组件重新加载逻辑的自定义 Hook。它可以基于路由查询参数的变化或自定义条件来触发重新加载函数。

## 基础用法

```typescript
import { useReload } from '@qiyin/hooks'

// 基于查询参数的重新加载
useReload('refresh', () => {
  // 重新加载的逻辑
  loadData()
})

// 基于自定义条件的重新加载
useReload(
  () => someCondition,
  () => {
    // 重新加载的逻辑
    loadData()
  }
)
```

## API

### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| condition | 触发重新加载的条件，可以是查询参数名或判断函数 | `string \| (() => boolean)` | - |
| fn | 重新加载时执行的函数 | `(prevQuery?: any) => void` | - |
| opts | 配置选项 | `Options` | `{ immediate: false }` |

### Options

```typescript
interface Options {
  // 是否在初始化时立即执行
  immediate: boolean
}
```

## 示例

### 监听查询参数变化
```typescript
// 监听 URL 中的 refresh 参数变化
useReload('refresh', (prevQuery) => {
  console.log('Previous query value:', prevQuery)
  fetchData()
})
```

### 自定义条件触发
```typescript
const shouldReload = ref(false)

useReload(
  () => shouldReload.value,
  () => {
    fetchData()
  }
)

// 在需要时设置触发条件
shouldReload.value = true
```

### 立即执行
```typescript
useReload(
  'refresh',
  () => {
    fetchData()
  },
  { immediate: true }
)
```

## 生命周期

- 在组件 `activated` 时会检查条件并可能触发重新加载
- 在组件 `updated` 时会检查条件并可能触发重新加载
- 如果设置了 `immediate: true`，则会在初始化时立即执行重新加载函数 
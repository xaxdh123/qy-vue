# useActivated

`useActivated` 是一个用于处理组件激活时查询参数变化的自定义 Hook。它主要用于 `<keep-alive>` 组件中，当组件被重新激活且指定的查询参数发生变化时执行回调函数。

## 基础用法

```typescript
import { useActivated } from '@qiyin/hooks'

// 监听 'refresh' 查询参数的变化
useActivated('refresh', () => {
  // 当组件被激活且 refresh 参数变化时执行
  loadData()
})
```

## API

### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| queryKey | 要监听的查询参数名 | `string` | - |
| callback | 参数变化时的回调函数 | `() => void` | - |

## 示例

### 基础使用
```typescript
useActivated('refresh', () => {
  console.log('组件被激活且 refresh 参数发生变化')
  fetchData()
})

// 在路由中使用
// 从 /page?refresh=1 切换到 /page?refresh=2 时会触发回调
```

### 在组件中使用
```typescript
export default defineComponent({
  setup() {
    const tableData = ref([])
    
    const loadData = async () => {
      tableData.value = await fetchTableData()
    }
    
    useActivated('page', () => {
      // 页码变化时重新加载数据
      loadData()
    })
    
    return {
      tableData
    }
  }
})
```

### 配合其他 Hook 使用
```typescript
const { refresh } = useRefresh()

useActivated('timestamp', () => {
  // 时间戳变化时刷新页面
  refresh()
})
```

### 监听多个参数
```typescript
// 分别监听不同参数
useActivated('page', () => {
  console.log('页码变化')
})

useActivated('size', () => {
  console.log('每页条数变化')
})
```

## 特性

- 专门用于 `<keep-alive>` 组件场景
- 自动比较查询参数变化
- 只在组件激活时执行检查
- 支持任意查询参数监听

## 注意事项

- 需要在 `<keep-alive>` 组件中使用才有效
- 只在查询参数实际发生变化时触发回调
- 首次激活时如果参数没有变化不会触发回调
- 建议配合 Vue Router 使用
- 回调函数中的异步操作需要自行处理 
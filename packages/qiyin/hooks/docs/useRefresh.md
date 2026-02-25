# useRefresh

`useRefresh` 是一个用于刷新当前页面视图的自定义 Hook。它主要用于标签页（Tab）视图的刷新操作，支持普通页面和 iframe 页面的刷新。

## 基础用法

```typescript
import { useRefresh } from '@qiyin/hooks'

// 获取刷新方法
const refreshView = useRefresh()

// 刷新当前页面
refreshView()
```

## API

### 返回值

| 类型 | 说明 |
|------|------|
| `() => void` | 刷新当前视图的函数 |

## 示例

### 基础使用
```typescript
const refreshView = useRefresh()

// 在按钮点击时刷新页面
<template>
  <el-button @click="refreshView">
    刷新页面
  </el-button>
</template>
```

### 配合其他操作
```typescript
const refreshView = useRefresh()

// 在某些操作后刷新页面
async function handleOperation() {
  await saveData()
  refreshView() // 保存后刷新页面
}
```

### 在组件中使用
```typescript
export default defineComponent({
  setup() {
    const refreshView = useRefresh()
    
    // 定时刷新
    onMounted(() => {
      setInterval(() => {
        refreshView()
      }, 60000) // 每分钟刷新一次
    })
    
    return {
      refreshView
    }
  }
})
```

## 特性

- 支持标签页（Tab）视图的刷新
- 自动处理 iframe 页面的刷新
- 与 TagsView 状态管理集成
- 保持当前路由参数

## 注意事项

- 需要配合 TagsView 使用
- 刷新会重新加载整个页面组件
- 对于 iframe 页面会自动清理相关视图
- 确保在组件实例上下文中使用 
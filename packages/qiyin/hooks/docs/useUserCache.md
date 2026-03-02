# useUserCache

`useUserCache` 是一个用于管理用户缓存数据的自定义 Hook。它提供了获取和设置用户缓存的功能，支持自动加载和手动控制。

## 基础用法

```typescript
import { useUserCache } from '@qiyin/hooks'

// 自动加载缓存
const { data, loading, error } = useUserCache('userPreferences')

// 手动控制缓存
const { data, getCache, setCache } = useUserCache('userPreferences', {
  manual: true
})
```

## API

### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| key | 缓存键名 | `string` | - |
| opts | 配置选项 | `Options` | `{}` |

### Options

```typescript
interface Options {
  manual?: boolean    // 是否手动控制加载
  onLoad?: Function   // 数据加载完成的回调函数
}
```

### 返回值

| 名称 | 说明 | 类型 |
|------|------|------|
| data | 缓存数据 | `Ref<any>` |
| loading | 加载状态 | `Ref<boolean>` |
| error | 错误状态 | `Ref<boolean>` |
| getCache | 获取缓存数据的方法 | `() => Promise<void>` |
| setCache | 设置缓存数据的方法 | `(key: string, value: any) => Promise<boolean>` |

## 示例

### 自动加载
```typescript
const { data, loading } = useUserCache('theme')

// 在模板中使用
<template>
  <div v-if="loading">加载中...</div>
  <div v-else>
    当前主题：{{ data }}
  </div>
</template>
```

### 手动控制
```typescript
const { data, getCache, setCache } = useUserCache('layout', {
  manual: true
})

// 手动获取缓存
async function loadCache() {
  await getCache()
  console.log('缓存数据:', data.value)
}

// 手动设置缓存
async function updateCache() {
  const success = await setCache('layout', {
    sidebar: 'collapsed',
    theme: 'dark'
  })
  if (success) {
    console.log('缓存更新成功')
  }
}
```

### 使用加载回调
```typescript
const { data } = useUserCache('settings', {
  onLoad: (loadedData) => {
    console.log('数据加载完成:', loadedData)
    // 执行其他初始化操作
  }
})
```

### 错误处理
```typescript
const { error, getCache } = useUserCache('config')

watch(error, (hasError) => {
  if (hasError) {
    console.error('获取缓存失败')
  }
})
```

## 注意事项

- 默认在组件挂载时自动加载缓存数据
- 使用 `manual: true` 可以禁用自动加载
- 所有网络请求都使用 `await-to-js` 进行错误处理
- 缓存操作依赖以下 API：
  - GET `/permission-api/system/user/getCache`
  - POST `/permission-api/system/user/setCache`
- `setCache` 方法返回布尔值表示操作是否成功 
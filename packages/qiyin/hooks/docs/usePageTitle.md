# usePageTitle

`usePageTitle` 是一个用于根据路由名称获取页面标题的自定义 Hook。它通过路由名称和标题映射表来动态设置页面标题。

## 基础用法

```typescript
import { usePageTitle } from '@qiyin/hooks'

// 定义路由名称到标题的映射
const titleMap = {
  'home': '首页',
  'user-list': '用户列表',
  'user-detail': '用户详情'
}

// 获取当前页面标题
const pageTitle = usePageTitle(titleMap)
```

## API

### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| map | 路由名称到标题的映射对象 | `Record<string, string>` | - |

### 返回值

| 类型 | 说明 |
|------|------|
| `Ref<string>` | 当前页面标题的响应式引用 |

## 示例

### 基础使用
```typescript
const titleMap = {
  'dashboard': '仪表盘',
  'profile': '个人信息',
  'settings': '系统设置'
}

const pageTitle = usePageTitle(titleMap)

// 在模板中使用
<template>
  <header>
    <h1>{{ pageTitle }}</h1>
  </header>
</template>
```

### 配合路由使用
```typescript
// router.ts
const routes = [
  {
    path: '/',
    name: 'home',
    component: Home
  },
  {
    path: '/users',
    name: 'user-list',
    component: UserList
  }
]

// component.vue
const titleMap = {
  'home': '首页',
  'user-list': '用户列表'
}

const pageTitle = usePageTitle(titleMap)
```

### 动态标题
```typescript
const titleMap = {
  'user-detail': '用户详情'
}

const pageTitle = usePageTitle(titleMap)
const userName = ref('')

// 组合标题
const fullTitle = computed(() => {
  if (pageTitle.value === '用户详情' && userName.value) {
    return `${pageTitle.value} - ${userName.value}`
  }
  return pageTitle.value
})
```

### 在布局组件中使用
```typescript
// Layout.vue
const titleMap = {
  'dashboard': '仪表盘',
  'reports': '报表中心',
  'settings': '系统设置'
}

const pageTitle = usePageTitle(titleMap)

<template>
  <el-container>
    <el-header>
      <h2>{{ pageTitle }}</h2>
    </el-header>
    <el-main>
      <router-view />
    </el-main>
  </el-container>
</template>
```

## 特性

- 响应式页面标题
- 基于路由名称的标题映射
- 支持默认标题
- 自动处理未匹配的路由名称

## 注意事项

- 需要配合 Vue Router 使用
- 路由必须设置 name 属性
- 未匹配的路由名称将返回空字符串
- 建议在布局组件或全局组件中使用
- 可以配合 `document.title` 设置浏览器标题 
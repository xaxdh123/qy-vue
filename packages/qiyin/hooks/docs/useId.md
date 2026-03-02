# useId

`useId` 是一个用于生成唯一标识符的自定义 Hook。它提供了作用域内和全局两种 ID 生成方式，并支持路由变化时重置作用域 ID。

## 基础用法

```typescript
import { useId } from '@qiyin/hooks'

// 基础使用
const { scopeId, globalId, getId } = useId()

// 使用自定义 ID
const { scopeId, globalId } = useId('custom-id')
```

## API

### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| id | 自定义 ID | `string \| number \| undefined` | `undefined` |

### 返回值

| 名称 | 说明 | 类型 |
|------|------|------|
| scopeId | 作用域 ID | `string \| number` |
| globalId | 全局 ID | `string \| number` |
| getId | 获取新 ID 的方法 | `(isScope?: boolean) => number` |

## 示例

### 基础使用
```typescript
const { scopeId, globalId } = useId()

// 在模板中使用
<template>
  <div :id="`element-${scopeId}`">
    作用域内的唯一元素
  </div>
  <div :id="`global-${globalId}`">
    全局唯一的元素
  </div>
</template>
```

### 动态生成 ID
```typescript
const { getId } = useId()

// 生成作用域 ID
const newScopeId = getId() // 默认 isScope = true

// 生成全局 ID
const newGlobalId = getId(false)
```

### 表单元素 ID
```typescript
const { scopeId } = useId()

<template>
  <div class="form-group">
    <label :for="`input-${scopeId}`">用户名</label>
    <input
      :id="`input-${scopeId}`"
      type="text"
      v-model="username"
    />
  </div>
</template>
```

### 多实例使用
```typescript
const instance1 = useId()
const instance2 = useId()

console.log(instance1.scopeId) // 0
console.log(instance2.scopeId) // 1

// 使用自定义 ID
const instance3 = useId('custom')
console.log(instance3.scopeId) // 'custom'
```

### 配合 v-for 使用
```typescript
const { getId } = useId()

<template>
  <div v-for="item in items" :key="item.id">
    <label :for="`item-${getId()}`">{{ item.label }}</label>
    <input :id="`item-${getId()}`" v-model="item.value" />
  </div>
</template>
```

## 特性

- 支持作用域 ID 和全局 ID
- 路由变化时自动重置作用域 ID
- 组件卸载时自动重置作用域 ID
- 支持自定义 ID
- ID 从 0 开始递增

## 注意事项

- scopeId 在路由变化时会重置为 0
- globalId 在整个应用生命周期内持续递增
- 自定义 ID 会同时应用于 scopeId 和 globalId
- getId 方法每次调用都会生成新的 ID
- 在组件卸载时会自动重置作用域 ID 计数器
- 建议使用 scopeId 来确保组件内的唯一性
- 只有在需要全局唯一标识时才使用 globalId 
# useKey

`useKey` 是一个简单但实用的 Hook，用于生成和更新组件的 key 值。主要用于强制组件重新渲染或重置组件状态。

## 基础用法

```typescript
import { useKey } from '@qiyin/hooks'

const [key, updateKey] = useKey()

// 在模板中使用
<template>
  <MyComponent :key="key" />
</template>
```

## API

### 返回值

返回一个元组 `[Ref<number>, () => void]`：

| 索引 | 名称 | 说明 | 类型 |
|------|------|------|------|
| 0 | key | key 值 | `Ref<number>` |
| 1 | updateKey | 更新 key 值的函数 | `() => void` |

## 示例

### 强制组件重新渲染
```typescript
const [key, updateKey] = useKey()

// 在需要重新渲染组件时调用
function forceRerender() {
  updateKey()
}

// 在模板中使用
<template>
  <ComplexComponent :key="key" />
</template>
```

### 重置表单
```typescript
const [formKey, resetForm] = useKey()

// 重置整个表单
function handleReset() {
  resetForm()
}

<template>
  <el-form :key="formKey">
    <!-- 表单内容 -->
  </el-form>
</template>
```

### 配合 v-if 使用
```typescript
const [componentKey, refreshComponent] = useKey()
const show = ref(true)

function recreateComponent() {
  show.value = false
  refreshComponent()
  nextTick(() => {
    show.value = true
  })
}

<template>
  <div v-if="show" :key="componentKey">
    <!-- 组件内容 -->
  </div>
</template>
```

## 使用场景

1. 强制组件重新渲染
2. 重置组件状态
3. 清除组件缓存
4. 刷新列表或表格
5. 重置表单

## 注意事项

- key 值从 0 开始递增
- 每次调用 updateKey 函数会使 key 值加 1
- 通常配合 Vue 的 key 属性使用
- 适用于需要完全重新创建组件实例的场景 
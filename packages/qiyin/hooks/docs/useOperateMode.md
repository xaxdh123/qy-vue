# useOperateMode

`useOperateMode` 是一个用于管理操作模式的自定义 Hook。它提供了一个简单的方式来管理组件的不同操作状态，支持自定义模式和回调函数。

## 基础用法

```typescript
import { useOperateMode } from '@qiyin/hooks'

// 定义可能的操作模式
type Modes = 'edit' | 'view' | 'create'
const { mode, setMode, resetMode } = useOperateMode<Modes>(['edit', 'view', 'create'])

// 切换模式
setMode('edit')
```

## API

### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| modes | 可用的操作模式列表 | `T[]` | - |

### 返回值

| 名称 | 说明 | 类型 |
|------|------|------|
| mode | 当前操作模式 | `Ref<T \| 'default'>` |
| setMode | 设置操作模式的方法 | `(mode: T \| 'default', cb?: () => void) => void` |
| resetMode | 重置为默认模式的方法 | `(cb?: () => void) => void` |

## 示例

### 基础使用
```typescript
type Modes = 'edit' | 'view' | 'create'
const { mode, setMode, resetMode } = useOperateMode<Modes>(['edit', 'view', 'create'])

// 在模板中使用
<template>
  <div>
    <div v-if="mode === 'edit'">
      编辑模式
    </div>
    <div v-else-if="mode === 'view'">
      查看模式
    </div>
    <div v-else-if="mode === 'create'">
      创建模式
    </div>
    <div v-else>
      默认模式
    </div>
  </div>
</template>
```

### 带回调的模式切换
```typescript
const { setMode, resetMode } = useOperateMode(['edit', 'view'])

// 切换到编辑模式并执行回调
setMode('edit', () => {
  console.log('已切换到编辑模式')
  loadEditData()
})

// 重置模式并执行回调
resetMode(() => {
  console.log('已重置到默认模式')
  clearForm()
})
```

### 在表单中使用
```typescript
const { mode, setMode, resetMode } = useOperateMode(['edit', 'create'])

const handleSubmit = async () => {
  await submitForm()
  resetMode(() => {
    ElMessage.success('操作成功')
  })
}

<template>
  <el-form>
    <el-input :disabled="mode === 'view'" />
    <el-button @click="setMode('edit')">编辑</el-button>
    <el-button @click="resetMode">取消</el-button>
  </el-form>
</template>
```

## 特性

- 支持泛型类型的操作模式
- 内置默认模式（'default'）
- 支持模式切换回调
- 响应式模式状态

## 注意事项

- 操作模式类型需要通过泛型指定
- 默认模式为 'default'
- 回调函数是可选的
- 建议使用 TypeScript 以获得更好的类型提示
- 可以配合 `watch` 监听模式变化 
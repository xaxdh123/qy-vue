# QyDialog 组件使用说明

## 基本用法

```vue
<template>
  <qy-dialog v-model="dialogVisible" title="确认对话框">
    <p>这是一个确认对话框的内容</p>
  </qy-dialog>
</template>

<script setup>
import { ref } from 'vue'

const dialogVisible = ref(false)
</script>
```

## 确认按钮行为控制

### 1. 自动取消模式（推荐）

当没有绑定 `@confirm` 事件时，点击"确 认"按钮会自动调用 `handleCancel` 方法关闭对话框：

```vue
<template>
  <!-- 没有绑定 @confirm 事件，点击确认会自动关闭 -->
  <qy-dialog v-model="dialogVisible" title="信息提示">
    <p>这是一个信息提示对话框</p>
  </qy-dialog>
</template>
```

### 2. 手动控制模式

如果需要自定义确认按钮的行为，可以绑定 `@confirm` 事件：

```vue
<template>
  <qy-dialog 
    v-model="dialogVisible" 
    title="确认操作"
    @confirm="handleConfirm"
  >
    <p>确定要执行此操作吗？</p>
  </qy-dialog>
</template>

<script setup>
import { ref } from 'vue'

const dialogVisible = ref(false)

const handleConfirm = () => {
  // 自定义确认逻辑
  console.log('用户确认了操作')
  // 执行相关操作后关闭对话框
  dialogVisible.value = false
}
</script>
```

### 3. 强制自动取消模式

即使绑定了 `@confirm` 事件，也可以通过 `auto-cancel-on-confirm` 属性强制使用自动取消行为：

```vue
<template>
  <qy-dialog 
    v-model="dialogVisible" 
    title="强制自动关闭"
    :auto-cancel-on-confirm="true"
    @confirm="handleConfirm"
  >
    <p>即使绑定了 confirm 事件，也会自动关闭</p>
  </qy-dialog>
</template>
```

## 属性说明

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `auto-cancel-on-confirm` | `boolean` | `false` | 是否强制使用自动取消模式 |
| `layout` | `Array<string>` | `['confirm', 'cancel']` | 底部按钮布局 |
| `size` | `'default' \| 'small'` | `'default'` | 对话框大小 |
| `fullscreen` | `boolean` | `false` | 是否全屏显示 |
| `show-fullscreen` | `boolean` | `false` | 是否显示全屏按钮 |

## 事件说明

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| `confirm` | 点击确认按钮时触发 | - |
| `cancel` | 点击取消按钮或关闭时触发 | - |
| `close` | 对话框关闭时触发 | - |
| `opened` | 对话框打开时触发 | - |

## 智能行为

组件会自动检测是否有 `@confirm` 事件监听器：

- **有监听器**：点击确认按钮触发 `confirm` 事件
- **无监听器**：点击确认按钮自动调用 `handleCancel` 关闭对话框

这种设计让组件更加智能和易用，减少了不必要的代码编写。 
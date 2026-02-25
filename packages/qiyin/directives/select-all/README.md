# v-select-all 指令

点击后全选输入框内容的 Vue 指令。

## 功能特性

- 支持 input 和 textarea 元素
- 可配置选择触发方式（焦点、点击、双击）
- 自动清理事件监听器
- TypeScript 支持

## 使用方法

### 基础用法

```vue
<template>
  <!-- 点击后自动全选 -->
  <input v-select-all v-model="value" placeholder="点击后全选" />
  
  <!-- textarea 也支持 -->
  <textarea v-select-all v-model="text" placeholder="点击后全选"></textarea>
</template>

<script setup>
import { ref } from 'vue'
import { vSelectAll } from '@qiyin/directives/select-all'

const value = ref('')
const text = ref('')
</script>
```

### 高级配置

```vue
<template>
  <!-- 只在获得焦点时全选 -->
  <input 
    v-select-all="{ selectOnFocus: true, selectOnClick: false }" 
    v-model="value1" 
  />
  
  <!-- 只在双击时全选 -->
  <input 
    v-select-all="{ selectOnFocus: false, selectOnClick: false, selectOnDblClick: true }" 
    v-model="value2" 
  />
  
  <!-- 同时支持焦点和点击全选 -->
  <input 
    v-select-all="{ selectOnFocus: true, selectOnClick: true }" 
    v-model="value3" 
  />
</template>

<script setup>
import { ref } from 'vue'
import { vSelectAll } from '@qiyin/directives/select-all'

const value1 = ref('')
const value2 = ref('')
const value3 = ref('')
</script>
```

## 配置选项

| 选项 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| selectOnFocus | boolean | true | 是否在获得焦点时自动全选 |
| selectOnClick | boolean | true | 是否在点击时全选 |
| selectOnDblClick | boolean | false | 是否在双击时全选 |

## 注意事项

1. 指令只能用于 `input` 或 `textarea` 元素
2. 如果元素没有值，全选操作不会有任何效果
3. 指令会自动清理事件监听器，无需手动处理
4. 支持 Vue 3 的 Composition API 和 Options API

## 兼容性

- Vue 3.x
- TypeScript 支持
- 现代浏览器

# Select Load More 指令

## 简介

Select Load More 是一个 Vue 自定义指令，用于 Element Plus 的 `el-select` 组件，实现了下拉滚动到底部时自动加载更多数据的功能。该指令特别适用于大量选项需要分页加载的场景。

## 功能特性

- 滚动到底部自动加载更多数据
- 防抖处理，避免频繁触发加载
- 支持自定义加载函数
- 只在向下滚动且首次触底时触发加载
- 离开底部后重置触发状态

## 安装

### 全局安装

```javascript
import { createApp } from 'vue'
import SelectLoadMore from '@qiyin/directives/selectLoadMore'

const app = createApp(App)
app.use(SelectLoadMore)
```

### 局部导入

```javascript
import { vSelectLoadMore } from '@qiyin/directives/selectLoadMore'

export default {
  directives: {
    SelectLoadMore: vSelectLoadMore
  }
}
```

## 使用方法

### 基本用法

```vue
<template>
  <el-select
    v-select-load-more="{ key: 'uniqueKey', load: loadMore }"
    v-model="value"
  >
    <el-option
      v-for="item in options"
      :key="item.value"
      :label="item.label"
      :value="item.value"
    />
  </el-select>
</template>

<script setup>
import { ref } from 'vue'

const value = ref('')
const options = ref([])

const loadMore = () => {
  // 加载更多数据的逻辑
  // 例如发送 API 请求获取下一页数据
}
</script>
```

### 参数说明

指令接收一个对象作为参数，包含以下属性：

| 属性 | 类型 | 必需 | 描述 |
|------|------|------|------|
| key | String | 是 | 唯一标识符，用于定位对应的下拉菜单 |
| load | Function | 是 | 加载更多数据的函数 |

## 实现原理

1. 通过 [key](file://d:\project\7.26\20250902\qy-workspace\packages\qiyin\hooks\useKey.ts#L4-L4) 参数定位到对应的 `el-select` 下拉菜单容器
2. 监听下拉菜单的滚动事件
3. 判断滚动方向（必须是向下滚动）
4. 计算是否到达底部（距离底部小于等于5像素）
5. 使用防抖技术优化性能，避免频繁触发
6. 仅在首次触底时触发加载函数
7. 离开底部区域后重置触发状态

## 注意事项

1. 确保为每个使用该指令的 `el-select` 组件提供唯一的 [key](file://d:\project\7.26\20250902\qy-workspace\packages\qiyin\hooks\useKey.ts#L4-L4) 值
2. [load](file://d:\project\7.26\20250902\qy-workspace\packages\app\src\views\payment\index.vue#L16-L16) 函数应该是一个异步函数，负责获取更多数据并更新选项列表
3. 为了避免内存泄漏，请确保正确卸载指令监听器
4. 该指令依赖 Element Plus 的特定 CSS 类名，如 `.el-select__popper` 和 `.el-select-dropdown__wrap`

## 示例

```vue
<template>
  <div>
    <el-select
      v-select-load-more="{ key: 'users', load: loadUsers }"
      v-model="selectedUser"
      placeholder="请选择用户"
    >
      <el-option
        v-for="user in users"
        :key="user.id"
        :label="user.name"
        :value="user.id"
      />
    </el-select>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const selectedUser = ref('')
const users = ref([])
const page = ref(1)
const pageSize = ref(20)

// 初始加载
onMounted(() => {
  loadUsers()
})

// 加载用户数据
const loadUsers = async () => {
  try {
    // 模拟 API 调用
    const response = await fetch(`/api/users?page=${page.value}&size=${pageSize.value}`)
    const data = await response.json()

    // 追加到现有数据中
    users.value = [...users.value, ...data.list]
    page.value++
  } catch (error) {
    console.error('加载用户数据失败:', error)
  }
}
</script>
```

## 版本兼容性

- Vue 3.x
- Element Plus 2.x

## 许可证

MIT

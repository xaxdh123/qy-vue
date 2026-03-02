# useHeight

`useHeight` 是一个用于自动计算和管理元素高度的自定义 Hook。它可以自动计算满屏高度并减去指定元素的高度，特别适用于需要自适应高度的布局场景。

## 基础用法

```typescript
import { useHeight } from '@qiyin/hooks'

// 基础使用
const { wrapper, vCompute } = useHeight()

// 在模板中使用
<template>
  <div v-compute>顶部内容</div>
  <component :is="wrapper">
    <el-table v-compute.target>
      <!-- 表格内容 -->
    </el-table>
  </component>
  <div v-compute>底部内容</div>
</template>
```

## API

### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| opts | 配置选项 | `Opts` | `{}` |

### Opts 配置

```typescript
interface Opts {
  minHeight?: string    // 最小高度，单位px
  minus?: string        // 额外减去的高度，单位px
  defaultHeight?: string // 默认预留高度，单位px
}
```

### 返回值

| 名称 | 说明 | 类型 |
|------|------|------|
| wrapper | 自适应高度的包装器组件 | `Component` |
| vCompute | 高度计算指令 | `Directive` |
| height | 计算后的高度值 | `Ref<string>` |
| hLabel | 元素标识符 | `string` |

### v-compute 指令修饰符

| 修饰符 | 说明 |
|--------|------|
| target | 计算目标元素的 margin 和 padding |
| gap | 与 target 相同，用于计算间距 |

## 示例

### 基础布局
```typescript
const { wrapper, vCompute } = useHeight()

<template>
  <div class="layout">
    <header v-compute>Header</header>
    <component :is="wrapper">
      <main class="content">
        <!-- 自适应高度的内容区域 -->
      </main>
    </component>
    <footer v-compute>Footer</footer>
  </div>
</template>
```

### 自定义配置
```typescript
const { wrapper, vCompute } = useHeight({
  minHeight: '600px',
  minus: '20px',
  defaultHeight: '100px'
})
```

### 表格布局
```typescript
const { wrapper, vCompute } = useHeight()

<template>
  <div class="page">
    <div class="search-form" v-compute>
      <!-- 搜索表单 -->
    </div>
    <component :is="wrapper">
      <el-table v-compute.target>
        <!-- 表格内容 -->
      </el-table>
    </component>
    <div class="pagination" v-compute>
      <!-- 分页 -->
    </div>
  </div>
</template>
```

### 复杂布局
```typescript
const { wrapper, vCompute } = useHeight({
  defaultHeight: '150px'
})

<template>
  <div class="complex-layout">
    <header v-compute>
      <nav>导航栏</nav>
      <div class="breadcrumb">面包屑</div>
    </header>
    
    <component :is="wrapper">
      <div class="main-content" v-compute.target>
        <aside>侧边栏</aside>
        <main>
          <!-- 主要内容 -->
        </main>
      </div>
    </component>
    
    <footer v-compute>
      <div class="footer-content">页脚</div>
    </footer>
  </div>
</template>
```

## 特性

- 自动计算并更新元素高度
- 支持窗口大小变化时的自适应
- 监听元素内容变化并重新计算高度
- 支持最小高度限制
- 可配置预留高度和额外减去的高度
- 自动处理元素的 margin 和 padding

## 注意事项

- 需要计算高度的元素必须使用 `v-compute` 指令标记
- 使用 `.target` 或 `.gap` 修饰符来包含元素的 margin 和 padding
- 包装器组件会自动添加 `overflow: auto` 样式
- 高度计算基于 `100vh` 进行
- 组件会在挂载时自动开始观察元素变化
- 组件卸载时会自动清理事件监听和观察器
- 最小高度默认为 800px
- 使用随机字符串作为元素标识符，确保多个实例互不影响 
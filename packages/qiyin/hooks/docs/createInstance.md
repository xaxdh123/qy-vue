# createInstance

`createInstance` 是一个用于动态创建和管理 Vue 组件实例的工具 Hook。它提供了一种灵活的方式来创建独立的组件实例，并支持自动清理和上下文继承。

## 基础用法

```typescript
import { useCreateInstance } from '@qiyin/hooks'

const createInstance = useCreateInstance()

// 创建一个简单的组件实例
const { destroy } = createInstance(
  <div class="message">Hello World</div>
)

// 需要时销毁实例
destroy()
```

## API

### 返回值

返回一个实例创建函数：

```typescript
function createInstance(
  renderingComponent: VNode | ((destroy: () => void) => VNode),
  opts?: {
    appendTo?: HTMLElement
  }
): {
  destroy: () => void
}
```

#### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| renderingComponent | 要渲染的组件或渲染函数 | `VNode \| ((destroy: () => void) => VNode)` | - |
| opts | 配置选项 | `{ appendTo?: HTMLElement }` | `{ appendTo: document.body }` |

#### 返回值

| 参数 | 说明 | 类型 |
|------|------|------|
| destroy | 销毁实例的函数 | `() => void` |

## 示例

### 创建简单组件
```typescript
const createInstance = useCreateInstance()

// 创建一个 div 元素
createInstance(
  <div class="alert">这是一个提示</div>
)
```

### 使用渲染函数
```typescript
const createInstance = useCreateInstance()

// 使用渲染函数创建组件
createInstance((destroy) => (
  <div class="modal">
    <h3>标题</h3>
    <p>内容</p>
    <button onClick={destroy}>关闭</button>
  </div>
))
```

### 指定挂载位置
```typescript
const createInstance = useCreateInstance()

// 挂载到指定容器
const container = document.querySelector('#app')
createInstance(
  <div>自定义容器中的内容</div>,
  { appendTo: container }
)
```

### 创建可交互组件
```typescript
const createInstance = useCreateInstance()

// 创建一个带状态的组件
createInstance((destroy) => {
  const count = ref(0)
  
  return (
    <div class="counter">
      <p>计数: {count.value}</p>
      <button onClick={() => count.value++}>增加</button>
      <button onClick={destroy}>关闭</button>
    </div>
  )
})
```

### 自动清理
```typescript
const createInstance = useCreateInstance()
const instances = []

// 创建多个实例
function createMultiple() {
  for (let i = 0; i < 3; i++) {
    const { destroy } = createInstance(
      <div>实例 {i}</div>
    )
    instances.push(destroy)
  }
}

// 手动清理所有实例
function cleanupAll() {
  instances.forEach(destroy => destroy())
  instances.length = 0
}
```

## 特性

- 动态创建组件实例
- 支持 JSX 语法
- 自动继承应用上下文
- 支持自定义挂载位置
- 组件卸载时自动清理
- 提供手动销毁方法
- 支持渲染函数方式创建

## 注意事项

- 组件实例会自动继承父组件的上下文
- 默认挂载到 document.body
- 组件卸载时会自动清理所有创建的实例
- 每个实例都有唯一的容器 ID
- 支持在渲染函数中访问销毁方法
- 建议在不需要时主动调用 destroy 方法清理实例 
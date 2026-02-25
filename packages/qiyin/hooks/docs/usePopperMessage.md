# usePopperMessage

`usePopperMessage` 是一个用于在指定位置显示消息提示的自定义 Hook。它可以在元素位置、鼠标位置或指定坐标处显示一个轻量级的消息提示框。

## 基础用法

```typescript
import { usePopperMessage } from '@qiyin/hooks'

const showMessage = usePopperMessage()

// 在鼠标位置显示消息
showMessage('mouse', '操作成功')

// 在指定元素位置显示消息
showMessage(buttonRef.value, '点击成功')

// 在指定坐标显示消息
showMessage({ x: 100, y: 100 }, '自定义位置消息')
```

## API

### 返回值

返回一个消息显示函数 `showMessage`：

```typescript
function showMessage(
  el: HTMLElement | { x: number; y: number } | 'mouse',
  msg: string,
  opts?: {
    duration?: number
    type?: 'success' | 'error' | 'warning'
  }
): { destroy: () => void }
```

#### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| el | 消息显示的目标位置 | `HTMLElement \| { x: number; y: number } \| 'mouse'` | - |
| msg | 消息内容 | `string` | - |
| opts | 配置选项 | `MessageOptions` | - |

#### MessageOptions

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| duration | 显示时长(毫秒) | `number` | 1500 |
| type | 消息类型 | `'success' \| 'error' \| 'warning'` | 'success' |

#### 返回值

| 参数 | 说明 | 类型 |
|------|------|------|
| destroy | 手动销毁消息 | `() => void` |

## 示例

### 基础消息提示
```typescript
const showMessage = usePopperMessage()

// 在鼠标位置显示成功消息
showMessage('mouse', '操作成功')
```

### 不同类型的消息
```typescript
const showMessage = usePopperMessage()

// 成功消息
showMessage('mouse', '保存成功', { type: 'success' })

// 错误消息
showMessage('mouse', '操作失败', { type: 'error' })

// 警告消息
showMessage('mouse', '请注意', { type: 'warning' })
```

### 自定义显示时长
```typescript
const showMessage = usePopperMessage()

// 显示 3 秒
showMessage('mouse', '这是一条较长时间的提示', { 
  duration: 3000 
})
```

### 在元素位置显示
```typescript
const buttonRef = ref<HTMLElement>()
const showMessage = usePopperMessage()

// 在按钮位置显示消息
function handleClick() {
  showMessage(buttonRef.value, '点击成功')
}
```

### 手动控制消息显示
```typescript
const showMessage = usePopperMessage()

// 获取消息实例
const { destroy } = showMessage('mouse', '加载中...')

// 在需要时手动销毁
setTimeout(() => {
  destroy()
}, 1000)
```

### 在指定坐标显示
```typescript
const showMessage = usePopperMessage()

// 在固定坐标显示消息
showMessage({ x: 100, y: 100 }, '固定位置消息')
```

## 特性

- 支持多种定位方式
- 自动跟踪鼠标位置
- 多种消息类型
- 可自定义显示时长
- 支持手动销毁
- 轻量级设计
- 响应式样式

## 注意事项

- 消息默认显示 1.5 秒后自动消失
- 使用 'mouse' 定位时会使用最后记录的鼠标位置
- 消息样式使用 Tailwind CSS 实现
- 消息层级为 z-index: 10000
- 在 SSR 环境下会自动跳过鼠标跟踪
- 消息框支持文本选择禁用 
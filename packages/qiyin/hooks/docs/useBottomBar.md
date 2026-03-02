# useBottomBar

`useBottomBar` 是一个用于管理底部栏组件的自定义 Hook。它提供了一个灵活的方式来控制底部栏的显示、隐藏、高度调整以及多层级管理。

## 基础用法

```typescript
import { useBottomBar, defineLayer } from '@qiyin/hooks'

// 基础用法
const { show, hide, toggle } = useBottomBar(() => {
  return defineLayer(
    <div>底部栏内容</div>,
    { closable: true }
  )
})

// 多层级用法
const { setLayers } = useBottomBar(() => [
  defineLayer(<div>第一层</div>, { id: 'layer1' }),
  defineLayer(<div>第二层</div>, { id: 'layer2' })
])
```

## API

### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| render | 渲染函数，返回底部栏内容 | `(h: any) => any \| null` | - |
| opts | 配置选项 | `Options` | `{}` |

### Options

```typescript
interface Options {
  // 组件销毁后是否销毁 Bottombar
  destroy?: boolean
  // 路径改变时是否销毁
  destroyWhenPathChange?: boolean
}
```

### 返回值

| 名称 | 说明 | 类型 |
|------|------|------|
| isVisible | 底部栏是否可见 | `ComputedRef<boolean>` |
| show | 显示底部栏 | `() => void` |
| hide | 隐藏底部栏 | `() => void` |
| toggle | 切换底部栏显示状态 | `() => void` |
| setHeight | 设置底部栏高度 | `(height: number) => void` |
| setMinHeight | 设置最小高度 | `(height: number) => void` |
| setMaxHeight | 设置最大高度 | `(height: number) => void` |
| setLayers | 设置底部栏层级 | `(count: number, layers?: LayerConfig[]) => void` |
| closeLayer | 关闭指定 ID 的层 | `(id: string) => void` |
| reset | 重置底部栏状态 | `() => void` |

### defineLayer

用于定义底部栏层级的辅助函数。

```typescript
interface LayerConfig {
  closable?: boolean  // 是否可关闭
  id?: string        // 层级唯一标识
}

function defineLayer(
  vNode: any,
  config: LayerConfig = {}
): any
```

## 示例

### 基础用法
```typescript
const bottomBar = useBottomBar(() => {
  return defineLayer(
    <div class="p-4">
      <el-button type="primary">确认</el-button>
      <el-button>取消</el-button>
    </div>
  )
})

// 显示底部栏
bottomBar.show()
```

### 多层级用法
```typescript
const bottomBar = useBottomBar(() => [
  defineLayer(
    <div class="p-4">第一层内容</div>,
    { id: 'layer1', closable: true }
  ),
  defineLayer(
    <div class="p-4">第二层内容</div>,
    { id: 'layer2', closable: true }
  )
])

// 关闭指定层级
bottomBar.closeLayer('layer1')
```

### 动态高度
```typescript
const bottomBar = useBottomBar(() => {
  return defineLayer(<div class="h-[200px]">自定义高度内容</div>)
})

// 设置高度
bottomBar.setHeight(300)
``` 
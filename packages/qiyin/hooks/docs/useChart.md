# useChart

`useChart` 是一个用于快速创建和管理 ECharts 图表的自定义 Hook。它封装了 ECharts 的常用功能，提供了简洁的 API 接口。

## 基础用法

```typescript
import { useChart } from '@qiyin/hooks'
import type { EChartsOption } from 'echarts'

const options: EChartsOption = {
  xAxis: {
    type: 'category',
    data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  },
  yAxis: {
    type: 'value'
  },
  series: [{
    data: [150, 230, 224, 218, 135, 147, 260],
    type: 'line'
  }]
}

const { chart, chartInstance, setOption } = useChart(options)

// 在模板中使用
<template>
  <div class="h-[400px]">
    <component :is="chart" />
  </div>
</template>
```

## API

### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| chartOptions | 图表配置项 | `EChartsOption \| Ref<EChartsOption>` | - |
| opts | 额外配置选项 | `Options` | `{ autoInit: true }` |

### Options

```typescript
interface Options {
  autoInit?: boolean  // 是否自动初始化图表
}
```

### 返回值

| 名称 | 说明 | 类型 |
|------|------|------|
| chart | 图表渲染函数 | `() => VNode` |
| chartInstance | 图表实例 | `Ref<ECharts>` |
| option | 图表配置项 | `EChartsOption` |
| setOption | 更新图表配置 | `(...args: Parameters<ECharts['setOption']>) => void` |
| dispatchAction | 触发图表行为 | `(...args: Parameters<ECharts['dispatchAction']>) => void` |
| resize | 调整图表大小 | `() => void` |
| chartInit | 手动初始化图表 | `() => void` |
| chartRef | 图表容器引用 | `Ref<HTMLElement>` |

## 示例

### 响应式更新
```typescript
const data = ref([150, 230, 224, 218, 135, 147, 260])

const { chart, setOption } = useChart({
  xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
  yAxis: { type: 'value' },
  series: [{ type: 'line', data: data.value }]
})

// 更新数据
function updateData() {
  const newData = data.value.map(v => v + Math.random() * 50)
  setOption({
    series: [{ data: newData }]
  })
}
```

### 手动初始化
```typescript
const { chart, chartInit } = useChart(options, {
  autoInit: false
})

// 在需要时手动初始化
onMounted(() => {
  // 执行一些其他操作
  chartInit()
})
```

### 图表交互
```typescript
const { chart, dispatchAction } = useChart(options)

// 触发高亮效果
function highlightPoint(dataIndex: number) {
  dispatchAction({
    type: 'highlight',
    seriesIndex: 0,
    dataIndex
  })
}
```

### 自适应调整
```typescript
const { chart, resize } = useChart(options)

// 监听容器大小变化
useResizeObserver(chartRef, () => {
  resize()
})
```

## 内置组件

Hook 默认注册了以下 ECharts 组件：

- 图表类型：`LineChart`, `GraphChart`
- 组件：
  - `TitleComponent`
  - `TooltipComponent`
  - `GridComponent`
  - `DatasetComponent`
  - `TransformComponent`
  - `DataZoomComponent`
- 特性：
  - `LabelLayout`
  - `UniversalTransition`
- 渲染器：`CanvasRenderer`

## 注意事项

- 默认使用 Canvas 渲染器
- 图表容器需要设置明确的宽高
- 支持响应式配置项
- 建议在组件卸载时调用 `chartInstance.value.dispose()` 释放资源
- 窗口大小变化时需要手动调用 `resize` 方法 
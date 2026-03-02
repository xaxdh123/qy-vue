# useDevice

`useDevice` 是一个用于响应式设备检测的自定义 Hook。它基于 `@vueuse/core` 的 `useBreakpoints` 实现，提供了一套完整的设备类型判断方案。

## 基础用法

```typescript
import { useDevice } from '@qiyin/hooks'

const { isMobile, isTablet, isLaptop, isDesktop, notMobile } = useDevice()

// 根据设备类型条件渲染
const renderContent = () => {
  if (isMobile) {
    return <MobileView />
  }
  return <DesktopView />
}
```

## API

### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| customBreakpoints | 自定义断点配置 | `DeviceBreakpoints` | - |

### DeviceBreakpoints

```typescript
interface DeviceBreakpoints {
  mobile?: number  // 移动设备断点
  tablet?: number  // 平板设备断点
  laptop?: number  // 笔记本电脑断点
  desktop?: number // 台式机断点
}
```

### 返回值

```typescript
interface DeviceReturn {
  isMobile: boolean   // 是否为移动设备
  isTablet: boolean   // 是否为平板设备
  isLaptop: boolean   // 是否为笔记本电脑
  isDesktop: boolean  // 是否为台式机
  notMobile: boolean  // 是否不是移动设备
}
```

### 默认断点

- mobile: 0px
- tablet: 640px
- laptop: 1024px
- desktop: 1280px

## 示例

### 基础使用
```typescript
const { isMobile, isDesktop } = useDevice()

// 在模板中使用
<template>
  <div>
    <div v-if="isMobile">移动端内容</div>
    <div v-if="isDesktop">桌面端内容</div>
  </div>
</template>
```

### 自定义断点
```typescript
const { isMobile, isTablet } = useDevice({
  mobile: 0,
  tablet: 768,
  laptop: 1280,
  desktop: 1440
})
```

### 响应式布局
```typescript
const { isMobile, isTablet, isLaptop, isDesktop } = useDevice()

const columnCount = computed(() => {
  if (isMobile) return 1
  if (isTablet) return 2
  if (isLaptop) return 3
  if (isDesktop) return 4
  return 1
})
```

## 注意事项

- 所有返回值都是响应式的，会随着窗口大小变化自动更新
- 断点判断是基于 `min-width` 实现的
- 可以通过 `notMobile` 快速判断非移动设备 
# useConfig

`useConfig` 是一个用于管理全局配置的自定义 Hook。它提供了一个统一的方式来获取和缓存全局配置数据，支持错误处理和加载状态管理。

## 基础用法

```typescript
import { useConfig } from '@qiyin/hooks'

// 创建配置实例
const createConfig = useConfig(api.getGlobalConfig)

// 使用配置实例
const { mapping, configs, loading, error, getConfig } = createConfig(1001)

// 获取配置
await getConfig()

// 使用配置数据
console.log(mapping['someKey'])
```

## API

### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| api | 获取配置的 API 函数 | `(...args: any[]) => Promise<any>` | - |

### 返回值

工厂函数，接收配置 ID 参数，返回以下内容：

| 名称 | 说明 | 类型 |
|------|------|------|
| loading | 加载状态 | `Ref<boolean>` |
| error | 错误信息 | `Ref<Error \| null>` |
| mapping | 配置键值映射对象 | `Record<string, string>` |
| configs | 原始配置数据 | `Ref<GlobalConfig>` |
| getConfig | 获取配置的方法 | `() => Promise<void>` |

### 类型定义

```typescript
interface GlobalConfigItem {
  idConfig: number      // 配置项 ID
  category: number      // 配置类别
  globalKey: string     // 配置键
  globalValue: string   // 配置值
}

type GlobalConfig = GlobalConfigItem[]

type CodeTemplate<T = string> = T extends string
  ? `${T}-${string}`
  : never
```

## 示例

### 基础使用
```typescript
import { useConfig } from '@qiyin/hooks'
import { getGlobalConfig } from '@/api'

const createConfig = useConfig(getGlobalConfig)

// 在组件中使用
export default defineComponent({
  setup() {
    const { mapping, loading, getConfig } = createConfig(1001)
    
    // 组件挂载时获取配置
    onMounted(async () => {
      await getConfig()
    })
    
    return {
      loading,
      config: mapping
    }
  }
})
```

### 错误处理
```typescript
const { error, getConfig } = createConfig(1001)

try {
  await getConfig()
} catch (err) {
  console.error('获取配置失败:', error.value)
}
```

### 配置缓存
```typescript
const { getConfig: getConfig1 } = createConfig(1001)
const { getConfig: getConfig2 } = createConfig(1001)

// 第一次调用会发起请求
await getConfig1()

// 第二次调用会使用缓存的数据
await getConfig2()
```

## 注意事项

- 配置数据会被缓存在 Pinia store 中
- 相同 ID 的配置数据会被复用，避免重复请求
- 支持 TypeScript 类型推导
- 使用 `await-to-js` 进行错误处理 
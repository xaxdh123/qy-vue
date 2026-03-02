# afterSubmit

`afterSubmit` 是一个用于处理表单提交后页面跳转和刷新的自定义 Hook 集合。它提供了三个相关的 Hook 函数，用于处理不同场景下的提交后操作。

## 基础用法

```typescript
import { afterSubmit, useReloadContent, useAfterSubmit } from '@qiyin/hooks'

// 创建提交后跳转函数
const handleAfterSubmit = afterSubmit(useTagsViewStore)

// 使用跳转函数
handleAfterSubmit({
  to: 'list-page'
})
```

## API

### afterSubmit

#### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| useTagViews | 获取标签视图 store 的函数 | `Function` | - |

#### 返回值

返回一个函数，接收以下参数：

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| opts.to | 跳转目标路由名称 | `string` | - |

### useReloadContent

#### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| useTagViews | 获取标签视图 store 的函数 | `Function` | - |
| viewRef | 视图组件的引用 | `Ref<any>` | - |

### useAfterSubmit

#### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| afterSubmitHandler | 提交后的处理函数 | `() => void` | - |

## 示例

### 基础表单提交后跳转
```typescript
import { afterSubmit } from '@qiyin/hooks'
import { useTagsViewStore } from '@/store'

export default defineComponent({
  setup() {
    const handleAfterSubmit = afterSubmit(useTagsViewStore)
    
    async function onSubmit() {
      await saveForm()
      // 提交后跳转到列表页
      handleAfterSubmit({
        to: 'list-page'
      })
    }
    
    return {
      onSubmit
    }
  }
})
```

### 使用内容重载
```typescript
import { useReloadContent } from '@qiyin/hooks'
import { useTagsViewStore } from '@/store'

export default defineComponent({
  setup() {
    const viewRef = ref()
    
    // 设置内容重载
    useReloadContent(useTagsViewStore, viewRef)
    
    return {
      viewRef
    }
  }
})
```

### 自定义提交后处理
```typescript
import { useAfterSubmit } from '@qiyin/hooks'

export default defineComponent({
  setup() {
    const formData = ref({})
    
    // 设置提交后的处理函数
    useAfterSubmit(() => {
      formData.value = {}  // 重置表单
      fetchLatestData()    // 重新获取数据
    })
    
    return {
      formData
    }
  }
})
```

### 完整的表单提交流程
```typescript
const handleAfterSubmit = afterSubmit(useTagsViewStore)

async function submitForm() {
  try {
    await formRef.value.validate()
    await saveFormData(formData.value)
    ElMessage.success('保存成功')
    
    // 提交成功后跳转
    handleAfterSubmit({
      to: 'list'
    })
  } catch (err) {
    ElMessage.error('保存失败')
  }
}
```

## 特性

- 支持提交后自动跳转
- 自动处理标签页关闭
- 支持目标页面刷新
- 可自定义提交后的处理逻辑
- 与 Vue Router 和 TagsView 集成

## 注意事项

- 需要配合 TagsView 功能使用
- 跳转后会自动关闭当前标签页
- 目标页面需要实现相应的刷新逻辑
- 使用 `useReloadContent` 时需要提供正确的视图引用
- 确保在组件实例上下文中使用 
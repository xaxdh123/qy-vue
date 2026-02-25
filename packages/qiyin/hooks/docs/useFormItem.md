# useFormItem

`useFormItem` 是一个用于快速构建和管理 Element Plus 表单的强大 Hook。它提供了声明式的表单配置、自动数据绑定、表单验证、URL 参数同步等功能。

## 基础用法

```typescript
import { useFormItem } from '@qiyin/hooks'

// 定义表单配置
const { formItem, modelForm, formRef, getFormProps } = useFormItem([
  {
    key: 'name',
    label: '姓名',
    type: 'string',
    rules: [{ required: true, message: '请输入姓名' }]
  },
  {
    key: 'age',
    label: '年龄',
    type: 'number'
  }
])

// 在模板中使用
<template>
  <el-form ref="formRef" v-bind="getFormProps()">
    <formItem v-for="item in items" :key="item.key" v-bind="item" />
  </el-form>
</template>
```

## API

### 参数

#### model

表单项配置数组，每个配置项包含以下属性：

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| key | 表单项的键名 | `string` | - |
| label | 表单项标签 | `string` | - |
| type | 表单项类型 | `FormItemType` | - |
| props | 组件属性 | `DynamicProps<Type>` | - |
| value | 默认值 | `any` | - |
| rules | 验证规则 | `FormItemRule[]` | - |
| render | 自定义渲染函数 | `ItemRender<Key>` | - |
| options | 选项配置(用于 select/radio) | `SelectOptions` | - |

#### options

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| form | 外部表单数据 | `Record<string, any>` | - |
| syncQuery | 是否同步 URL 参数 | `boolean` | false |
| compact | 是否使用紧凑布局 | `boolean` | false |
| cache | 本地缓存配置 | `{ key: string }` | - |

### 返回值

| 参数 | 说明 | 类型 |
|------|------|------|
| formItem | 表单项渲染组件 | `Component` |
| modelForm | 表单数据对象 | `Record<string, any>` |
| formRef | 表单引用 | `Ref<FormInstance>` |
| getFormProps | 获取表单属性 | `() => FormProps` |
| reset | 重置表单 | `() => void` |

### 表单项类型

支持以下表单项类型：

- `string`: 文本输入框
- `number`: 数字输入框
- `select`: 下拉选择框
- `date`: 日期选择器
- `inputNumber`: 数字输入框
- `radio`: 单选框组

## 示例

### 基础表单
```typescript
const { formItem, modelForm, formRef, getFormProps } = useFormItem([
  {
    key: 'name',
    label: '姓名',
    type: 'string',
    rules: [{ required: true, message: '请输入姓名' }]
  },
  {
    key: 'age',
    label: '年龄',
    type: 'inputNumber',
    props: {
      min: 0,
      max: 100
    }
  }
])
```

### 选择器表单项
```typescript
const { formItem } = useFormItem([
  {
    key: 'type',
    label: '类型',
    type: 'select',
    options: [
      { label: '类型1', value: 1 },
      { label: '类型2', value: 2 }
    ],
    props: {
      clearable: true,
      placeholder: '请选择类型'
    }
  }
])
```

### 动态选项
```typescript
const options = ref([
  { label: '选项1', value: 1 },
  { label: '选项2', value: 2 }
])

const { formItem } = useFormItem([
  {
    key: 'category',
    label: '分类',
    type: 'select',
    options: {
      ref: options,
      label: 'label',
      value: 'value'
    }
  }
])
```

### 自定义渲染
```typescript
const { formItem } = useFormItem([
  {
    key: 'custom',
    label: '自定义',
    render: (h, { modelForm }) => {
      return h('div', {
        class: 'custom-item'
      }, [
        h('span', modelForm.custom),
        h('el-button', {
          onClick: () => {
            modelForm.custom = 'new value'
          }
        }, '更新')
      ])
    }
  }
])
```

### URL 参数同步
```typescript
const { formItem, modelForm } = useFormItem(
  [
    {
      key: 'keyword',
      label: '关键词',
      type: 'string'
    }
  ],
  {
    syncQuery: true
  }
)
```

### 表单缓存
```typescript
const { formItem, modelForm } = useFormItem(
  [
    {
      key: 'remember',
      label: '记住选择',
      type: 'radio',
      options: [
        { label: '是', value: 1 },
        { label: '否', value: 0 }
      ]
    }
  ],
  {
    cache: {
      key: 'form-cache'
    }
  }
)
```

## 特性

- 声明式表单配置
- 自动数据绑定
- 表单验证
- URL 参数同步
- 本地缓存支持
- 自定义渲染
- 动态选项
- 紧凑布局
- 多种表单项类型

## 注意事项

- 使用 `formRef` 前必须先绑定 `getFormProps`
- URL 参数同步支持多选和日期类型的特殊处理
- 自定义渲染时可以访问表单数据和默认属性
- 选项可以是静态数组或响应式引用
- 缓存功能需要提供唯一的缓存键
- 表单重置会恢复到初始默认值 
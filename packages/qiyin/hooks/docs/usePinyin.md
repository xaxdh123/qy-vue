# usePinyin

`usePinyin` 是一个用于获取中文字符串拼音首字母的自定义 Hook。它通过 API 请求获取拼音信息，并支持自动去除空格。

## 基础用法

```typescript
import { usePinyin } from '@qiyin/hooks'
import { ref } from 'vue'

const chineseText = ref('你好世界')
const pinyin = usePinyin(chineseText)

// pinyin.value 将会是 'NHSJ'
```

## API

### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| str | 需要转换的中文字符串 | `Ref<string>` | - |
| replaceSpace | 是否去除空格 | `boolean` | `true` |

### 返回值

| 类型 | 说明 |
|------|------|
| `Ref<string>` | 拼音首字母字符串 |

## 示例

### 基础使用
```typescript
const name = ref('张三')
const pinyinCode = usePinyin(name)

// 当 name.value 改变时，pinyinCode.value 会自动更新
name.value = '李四'  // pinyinCode.value 将会更新为 'LS'
```

### 保留空格
```typescript
const text = ref('你 好')
const pinyinWithSpace = usePinyin(text, false)
// pinyinWithSpace.value 将会保留空格
```

### 在表单中使用
```typescript
const form = reactive({
  name: '',
  code: ''
})

const nameRef = toRef(form, 'name')
const pinyinCode = usePinyin(nameRef)

// 自动更新表单中的 code 字段
watch(pinyinCode, (value) => {
  form.code = value
})
```

## 特性

- 支持响应式更新
- 内置 500ms 防抖
- 自动错误处理
- 可配置空格处理

## 注意事项

- 依赖后端 API `/permission-api/common/getAlpha`
- 使用 `await-to-js` 进行错误处理
- 内置防抖以优化性能
- 网络请求失败时会在控制台输出错误信息 
# Qiyin 自定义指令

## v-number-input

限制输入框只能输入数字和小数点的指令。

### 使用方法

```vue
<template>
  <el-input v-number-input="options" v-model="value" />
</template>

<script setup>
import { vNumberInput } from '@qiyin/directives'
</script>
```

### 配置选项

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| allowDecimal | 是否允许输入小数点 | boolean | true |
| allowNegative | 是否允许输入负号 | boolean | false |
| maxLength | 最大长度限制 | number | - |

### 功能特性

1. 实时过滤非数字字符
2. 支持粘贴操作的数字格式化
3. 自动处理多余的小数点和负号
4. 保持光标位置
5. 支持v-model双向绑定
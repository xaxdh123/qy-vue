# qy-vue 项目 Bug 报告

**日期**: 2026-02-25
**作者**: Manus AI

## Bug 列表

### Bug 1: `input-number.vue` - 内部 `value` 不随 `props.value` 同步更新

**文件**: `packages/qiyin/components/productPreview/components/controls/input-number.vue`
**严重性**: 高
**描述**: 组件内部的 `value` 通过 `ref(+props.value || 0)` 初始化后，没有 `watch` 监听 `props.value` 的变化。当父组件更新 `props.value` 时，子组件的显示值不会更新，导致数据不一致。
**修复方案**: 添加 `watch` 监听 `() => props.value`，在变化时同步更新内部 `value`。

### Bug 2: `QuillEditor/index.vue` - 事件监听器内存泄漏

**文件**: `packages/qiyin/components/QuillEditor/index.vue`
**严重性**: 中
**描述**: 在 `onMounted` 中注册了 `paste`, `mouseover`, `mouseout`, `mouseenter`, `mouseleave` 等事件监听器，但在 `onBeforeUnmount` 中仅尝试移除 `paste` 监听器，且使用了匿名函数 `() => {}` 作为参数，导致实际上没有移除任何监听器。`mouseover` 和 `mouseout` 监听器完全没有被移除。
**修复方案**: 将所有事件处理函数保存为命名引用，在 `onBeforeUnmount` 中逐一移除。

### Bug 3: `qyQueryForm/index.vue` - 浅拷贝导致取消操作无效

**文件**: `packages/qiyin/components/qyQueryForm/index.vue`
**严重性**: 中
**描述**: `originalActiveModel.value = activeModel.value` 是浅拷贝（引用赋值），导致 `originalActiveModel` 和 `activeModel` 指向同一个数组。当用户拖拽排序后点击"取消"时，`handleCancel` 中的恢复操作实际上是将已修改的数组赋回给自身，取消操作无效。
**修复方案**: 使用 `[...activeModel.value]` 进行浅拷贝，或使用 `JSON.parse(JSON.stringify(...))` 进行深拷贝。

### Bug 4: `SideMenu/index.vue` - `useRouter()` 赋值给 `route` 变量

**文件**: `packages/erp/src/components/SideMenu/index.vue`
**严重性**: 低（当前未使用该变量）
**描述**: 第 59 行 `const route = useRouter()` 将 `useRouter()` 的返回值赋给了名为 `route` 的变量。虽然目前该变量未被使用（仅在注释中出现），但这是一个命名错误，容易在后续开发中引起混淆。`route` 通常对应 `useRoute()`，`router` 对应 `useRouter()`。
**修复方案**: 将变量名改为 `router`，或如果不需要则删除该行。

### Bug 5: `input-number.vue` - `parseToNumber` 函数无返回值

**文件**: `packages/qiyin/components/productPreview/components/controls/input-number.vue`
**严重性**: 中
**描述**: `parseToNumber` 函数在处理完字符串后没有 `return` 语句，导致函数始终返回 `undefined`。虽然当前该函数未被直接调用（使用的是 `parseValue`），但这是一个明显的代码缺陷。
**修复方案**: 在 `val = val.replace(...)` 后添加 `return val`。

### Bug 6: 大量 `v-for` 缺少 `:key` 绑定

**文件**: 多个组件（详见扫描结果）
**严重性**: 中
**描述**: 项目中有大量 `v-for` 指令没有配合 `:key` 使用。虽然 Vue 3 不强制要求 `key`，但缺少 `key` 会导致 Vue 在列表更新时无法高效地复用和重排 DOM 元素，可能引发渲染错误或性能问题。
**修复方案**: 为所有 `v-for` 添加唯一的 `:key` 绑定。

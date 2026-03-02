# usePermission

`usePermission` 是一个用于权限检查的自定义 Hook。它提供了基于权限字符串和角色的权限验证功能。

## 基础用法

```typescript
import { usePermission } from '@qiyin/hooks'
import type { PermissionTemplate } from '@qiyin/hooks'

const permissions: PermissionTemplate[] = ['system:user:add', 'system:user:edit']
const { hasPermission, getPermission, hasRole } = usePermission(permissions)

// 检查是否有权限
if (hasPermission) {
  // 有权限的操作
}
```

## API

### 参数

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| permissionsList | 需要验证的权限列表 | `PermissionTemplate[]` | `[]` |

### 类型定义

```typescript
type PermissionTemplate = `${string}:${string}:${string}`
```

### 返回值

| 名称 | 说明 | 类型 |
|------|------|------|
| hasPermission | 是否拥有指定的权限 | `boolean` |
| getPermission | 检查指定权限列表的函数 | `(permissions: PermissionTemplate[]) => boolean` |
| hasRole | 检查是否拥有指定角色 | `(role: string) => boolean` |

## 示例

### 基础权限检查
```typescript
const { hasPermission } = usePermission(['system:user:add'])

// 在模板中使用
<template>
  <el-button v-if="hasPermission">
    添加用户
  </el-button>
</template>
```

### 动态权限检查
```typescript
const { getPermission } = usePermission()

// 动态检查权限
function checkPermission(action: string) {
  return getPermission([`system:user:${action}`])
}

// 使用示例
if (checkPermission('delete')) {
  // 执行删除操作
}
```

### 角色检查
```typescript
const { hasRole } = usePermission()

// 检查是否是管理员
if (hasRole('admin')) {
  // 管理员操作
}

// 在模板中使用
<template>
  <div v-if="hasRole('admin')">
    管理员专属内容
  </div>
</template>
```

### 组合使用
```typescript
const { hasPermission, hasRole } = usePermission(['system:user:manage'])

function canManageUsers() {
  return hasPermission && (hasRole('admin') || hasRole('manager'))
}
```

### 权限指令使用
```typescript
const { getPermission } = usePermission()

// 创建自定义指令
const vPermission = {
  mounted(el: HTMLElement, binding: any) {
    const hasPermission = getPermission([binding.value])
    if (!hasPermission) {
      el.parentNode?.removeChild(el)
    }
  }
}

// 在组件中使用
<el-button v-permission="'system:user:add'">添加用户</el-button>
```

## 特性

- 支持通配符权限 `*:*:*`
- 支持角色和权限的组合验证
- 使用 TypeScript 模板字面量类型确保权限格式
- 与用户状态管理集成

## 注意事项

- 权限格式必须符合 `module:feature:action` 的格式
- 通配符权限 `*:*:*` 表示拥有所有权限
- 权限验证基于用户的权限列表进行匹配
- 角色验证基于用户的角色列表进行匹配
- 建议配合 Vue 自定义指令使用，实现声明式的权限控制 
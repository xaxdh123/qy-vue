/** BaseEntity */
export interface BaseEntity {
  code?: string
  createBy?: string
  /** @format date-time */
  createTime?: string
  params?: any
  remark?: string
  updateBy?: string
  /** @format date-time */
  updateTime?: string
}

/** LoginBody */
export interface LoginBody {
  code?: string
  password?: string
  username?: string
  uuid?: string
}

/** R«List«UserEntity»» */
export interface RListUserEntity {
  /** @format int32 */
  code?: number
  data?: UserEntity[]
  msg?: string
}

/** R«UserEntity» */
export interface RUserEntity {
  /** @format int32 */
  code?: number
  /** 用户实体 */
  data?: UserEntity
  msg?: string
}

/** R«string» */
export interface RString {
  /** @format int32 */
  code?: number
  data?: string
  msg?: string
}

/** SysDept */
export interface SysDept {
  ancestors?: string
  children?: SysDept[]
  code?: string
  createBy?: string
  /** @format date-time */
  createTime?: string
  delFlag?: string
  /** @format int64 */
  deptId?: number
  /**
   * @minLength 0
   * @maxLength 30
   */
  deptName: string
  /**
   * @minLength 0
   * @maxLength 50
   */
  email?: string
  leader?: string
  /** @format int32 */
  orderNum: number
  params?: any
  /** @format int64 */
  parentId?: number
  parentName?: string
  /**
   * @minLength 0
   * @maxLength 11
   */
  phone?: string
  remark?: string
  status?: string
  updateBy?: string
  /** @format date-time */
  updateTime?: string
  wxworkId?: string
}

/** SysMenu */
export interface SysMenu {
  activeName?: string
  appCode?: string
  children?: SysMenu[]
  code?: string
  /**
   * @minLength 0
   * @maxLength 200
   */
  component?: string
  createBy?: string
  /** @format date-time */
  createTime?: string
  icon?: string
  isCache?: string
  isFrame?: string
  /** @format int64 */
  menuId?: number
  /**
   * @minLength 0
   * @maxLength 50
   */
  menuName: string
  menuType: string
  /** @format int32 */
  orderNum: number
  params?: any
  /** @format int64 */
  parentId?: number
  parentName?: string
  /**
   * @minLength 0
   * @maxLength 200
   */
  path?: string
  /**
   * @minLength 0
   * @maxLength 100
   */
  perms?: string
  query?: string
  remark?: string
  status?: string
  updateBy?: string
  /** @format date-time */
  updateTime?: string
  visible?: string
}

/** SysRole */
export interface SysRole {
  code?: string
  createBy?: string
  /** @format date-time */
  createTime?: string
  dataScope?: string
  delFlag?: string
  deptCheckStrictly?: boolean
  deptIds?: number[]
  flag?: boolean
  menuCheckStrictly?: boolean
  menuIds?: number[]
  params?: any
  /** @uniqueItems true */
  permissions?: string[]
  remark?: string
  /** @format int64 */
  roleId?: number
  /**
   * @minLength 0
   * @maxLength 100
   */
  roleKey: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  roleName: string
  roleSort: string
  status?: string
  updateBy?: string
  /** @format date-time */
  updateTime?: string
}

/** SysRoleReq */
export interface SysRoleReq {
  code?: string
  createBy?: string
  /** @format date-time */
  createTime?: string
  dataScope?: string
  delFlag?: string
  deptCheckStrictly?: boolean
  deptIds?: number[]
  flag?: boolean
  menuCheckStrictly?: boolean
  menuIds?: number[]
  params?: any
  /** @uniqueItems true */
  permissions?: string[]
  remark?: string
  /** @format int64 */
  roleId?: number
  /**
   * @minLength 0
   * @maxLength 100
   */
  roleKey: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  roleName: string
  roleSort: string
  status?: string
  updateBy?: string
  /** @format date-time */
  updateTime?: string
}

/** SysRoleRes */
export interface SysRoleRes {
  admin?: boolean
  code?: string
  createBy?: string
  /** @format date-time */
  createTime?: string
  dataScope?: string
  delFlag?: string
  deptCheckStrictly?: boolean
  deptIds?: number[]
  flag?: boolean
  menuCheckStrictly?: boolean
  menuIds?: number[]
  params?: any
  /** @uniqueItems true */
  permissions?: string[]
  remark?: string
  /** @format int64 */
  roleId?: number
  /**
   * @minLength 0
   * @maxLength 100
   */
  roleKey: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  roleName: string
  roleSort: string
  status?: string
  updateBy?: string
  /** @format date-time */
  updateTime?: string
}

/** SysUser */
export interface SysUser {
  avatar?: string
  code?: string
  createBy?: string
  /** @format date-time */
  createTime?: string
  delFlag?: string
  dept?: SysDept
  /** @format int64 */
  deptId?: number
  diansanMacAddr?: string
  diansanPassword?: string
  diansanUsername?: string
  /**
   * @minLength 0
   * @maxLength 50
   */
  email?: string
  /** @format date-time */
  loginDate?: string
  loginIp?: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  nickName?: string
  params?: any
  password?: string
  /**
   * @minLength 0
   * @maxLength 11
   */
  phonenumber?: string
  postIds?: number[]
  remark?: string
  /** @format int64 */
  roleId?: number
  roleIds?: number[]
  roles?: SysRole[]
  sex?: string
  status?: string
  updateBy?: string
  /** @format date-time */
  updateTime?: string
  /** @format int64 */
  userId?: number
  userMac?: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  userName: string
  wxworkId?: string
}

/** SysUserReq */
export interface SysUserReq {
  avatar?: string
  code?: string
  createBy?: string
  /** @format date-time */
  createTime?: string
  delFlag?: string
  dept?: SysDept
  /** @format int64 */
  deptId?: number
  diansanMacAddr?: string
  diansanPassword?: string
  diansanUsername?: string
  /**
   * @minLength 0
   * @maxLength 50
   */
  email?: string
  /** @format date-time */
  loginDate?: string
  loginIp?: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  nickName?: string
  params?: any
  password?: string
  /**
   * @minLength 0
   * @maxLength 11
   */
  phonenumber?: string
  postIds?: number[]
  remark?: string
  /** @format int64 */
  roleId?: number
  roleIds?: number[]
  roles?: SysRoleReq[]
  sex?: string
  status?: string
  updateBy?: string
  /** @format date-time */
  updateTime?: string
  /** @format int64 */
  userId?: number
  userMac?: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  userName: string
  wxworkId?: string
}

/** SysUserRes */
export interface SysUserRes {
  admin?: boolean
  avatar?: string
  code?: string
  createBy?: string
  /** @format date-time */
  createTime?: string
  delFlag?: string
  dept?: SysDept
  /** @format int64 */
  deptId?: number
  diansanMacAddr?: string
  diansanPassword?: string
  diansanUsername?: string
  /**
   * @minLength 0
   * @maxLength 50
   */
  email?: string
  /** @format date-time */
  loginDate?: string
  loginIp?: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  nickName?: string
  params?: any
  password?: string
  /**
   * @minLength 0
   * @maxLength 11
   */
  phonenumber?: string
  postIds?: number[]
  remark?: string
  /** @format int64 */
  roleId?: number
  roleIds?: number[]
  roles?: SysRoleRes[]
  sex?: string
  status?: string
  updateBy?: string
  /** @format date-time */
  updateTime?: string
  /** @format int64 */
  userId?: number
  userMac?: string
  /**
   * @minLength 0
   * @maxLength 30
   */
  userName: string
  wxworkId?: string
}

/** SysUserRole */
export interface SysUserRole {
  /** @format int64 */
  roleId?: number
  /** @format int64 */
  userId?: number
}

/** TableDataInfo */
export interface TableDataInfo {
  /** @format int32 */
  code?: number
  msg?: string
  rows?: any[]
  /** @format int64 */
  total?: number
}

/**
 * UserEntity
 * 用户实体
 */
export interface UserEntity {
  /** 用户手机 */
  mobile?: string
  /** 用户密码 */
  password?: string
  /**
   * 用户ID
   * @format int32
   */
  userId?: number
  /** 用户名称 */
  username?: string
}

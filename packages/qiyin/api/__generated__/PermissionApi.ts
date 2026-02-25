import type {
  BaseEntity,
  LoginBody,
  RListUserEntity,
  RString,
  RUserEntity,
  SysDept,
  SysMenu,
  SysRole,
  SysUser,
  SysUserReq,
  SysUserRes,
  SysUserRole,
  TableDataInfo,
  UserEntity
} from './data-contracts'
import request from './http-client'

class PermissionApiAPI {
  /**
   * No description
   *
   * @tags common-controller
   * @name GetAddressUsingGet
   * @summary 地址识别
   * @request GET:/permission-api/common/getAddress
   * @secure
   */
  getAddressUsingGet = (
    query: {
      /** address */
      address: string
      /** province */
      province?: string
      /** city */
      city?: string
      /** district */
      district?: string
    },
    configs = {}
  ) =>
    request<Record<string, any>, void>({
      url: `/permission-api/common/getAddress`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-config-controller
   * @name ListUsingGet
   * @summary 获取参数配置列表
   * @request GET:/permission-api/system/config/list
   * @secure
   */
  listUsingGet = (
    query: {
      code?: string
      /** @format int64 */
      configId?: number
      /**
       * @min 0
       * @max 100
       * @minLength 0
       * @maxLength 100
       */
      configKey: string
      /**
       * @min 0
       * @max 100
       * @minLength 0
       * @maxLength 100
       */
      configName: string
      configType?: string
      /**
       * @min 0
       * @max 500
       * @minLength 0
       * @maxLength 500
       */
      configValue: string
      createBy?: string
      /** @format date-time */
      createTime?: string
      params?: any
      remark?: string
      searchValue?: string
      updateBy?: string
      /** @format date-time */
      updateTime?: string
    },
    configs = {}
  ) =>
    request<TableDataInfo, void>({
      url: `/permission-api/system/config/list`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-dept-controller
   * @name EditUsingPut
   * @summary 修改部门
   * @request PUT:/permission-api/system/dept
   * @secure
   */
  editUsingPut = (data: SysDept, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/dept`,
      method: 'PUT',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-dept-controller
   * @name AddUsingPost
   * @summary 新增部门
   * @request POST:/permission-api/system/dept
   * @secure
   */
  addUsingPost = (data: SysDept, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/dept`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-dept-controller
   * @name ListUsingGet
   * @summary 获取部门列表
   * @request GET:/permission-api/system/dept/list
   * @secure
   */
  listUsingGET = (
    query: {
      ancestors?: string
      code?: string
      createBy?: string
      /** @format date-time */
      createTime?: string
      delFlag?: string
      /** @format int64 */
      deptId?: number
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      deptName: string
      /**
       * @min 0
       * @max 50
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
       * @min 0
       * @max 11
       * @minLength 0
       * @maxLength 11
       */
      phone?: string
      remark?: string
      searchValue?: string
      status?: string
      updateBy?: string
      /** @format date-time */
      updateTime?: string
      wxworkId?: string
    },
    configs = {}
  ) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/dept/list`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-dept-controller
   * @name ExcludeChildUsingGet
   * @summary 查询部门列表
   * @request GET:/permission-api/system/dept/list/exclude/{deptId}
   * @secure
   */
  excludeChildUsingGet = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/dept/list/exclude/${deptId}`,
      method: 'GET',
      ...configs
    })

  /**
   * No description
   *
   * @tags sys-dept-controller
   * @name GetInfoUsingGet
   * @summary 根据部门编号获取详细信息
   * @request GET:/permission-api/system/dept/{deptId}
   * @secure
   */
  getInfoUsingGet = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/dept/${deptId}`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags sys-dept-controller
   * @name RemoveUsingDelete
   * @summary 删除部门
   * @request DELETE:/permission-api/system/dept/{deptId}
   * @secure
   */
  removeUsingDelete = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/dept/${deptId}`,
      method: 'DELETE',
      ...configs
    })
  /**
   * No description
   *
   * @tags sys-login-controller
   * @name GetInfoUsingGet
   * @summary getInfo
   * @request GET:/permission-api/getInfo
   * @secure
   */
  getInfoUsingGET = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/getInfo`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags sys-login-controller
   * @name GetInfoUsingGet
   * @summary getInfo
   * @request GET:/permission-api/getMergeInfo
   * @secure
   */
  getMergeInfo = (query?: {}, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/updateInfo/getMergeInfo`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-login-controller
   * @name GetInfoV2UsingGet
   * @summary getInfoV2
   * @request GET:/permission-api/getInfoV2
   * @secure
   */
  getInfoV2UsingGet = (
    query?: {
      /** appCode */
      appCode?: string
    },
    configs = {}
  ) =>
    request<Record<string, any>, void>({
      url: `/permission-api/getInfoV2`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-login-controller
   * @name GetRoutersUsingGet
   * @summary getRouters
   * @request GET:/permission-api/getRouters
   * @secure
   */
  getRoutersUsingGet = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/getRouters`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags sys-login-controller
   * @name GetRoutersV2UsingGet
   * @summary getRoutersV2
   * @request GET:/permission-api/getRoutersV2
   * @secure
   */
  getRoutersV2UsingGet = (
    query?: {
      /** appCode */
      appCode?: string
    },
    configs = {}
  ) =>
    request<Record<string, any>, void>({
      url: `/permission-api/getRoutersV2`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-login-controller
   * @name LoginUsingPost
   * @summary login
   * @request POST:/permission-api/login
   * @secure
   */
  loginUsingPost = (data: LoginBody, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/login`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-login-controller
   * @name LoginMacUsingPost
   * @summary loginMac
   * @request POST:/permission-api/loginMac
   * @secure
   */
  loginMacUsingPost = (data: LoginBody, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/loginMac`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-login-controller
   * @name LoginQyMacUsingGet
   * @summary loginQyMac
   * @request GET:/permission-api/loginQyMac
   * @secure
   */
  loginQyMacUsingGet = (
    query?: {
      /** mac */
      mac?: string
    },
    configs = {}
  ) =>
    request<Record<string, any>, void>({
      url: `/permission-api/loginQyMac`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-login-controller
   * @name LoginWxUsingPost
   * @summary loginWx
   * @request POST:/permission-api/loginWx
   * @secure
   */
  loginWxUsingPost = (data: LoginBody, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/loginWx`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-menu-controller
   * @name EditUsingPut
   * @summary 修改菜单
   * @request PUT:/permission-api/system/menu
   * @secure
   */
  editUsingPUT = (data: SysMenu, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/menu`,
      method: 'PUT',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-menu-controller
   * @name AddUsingPost
   * @summary 新增菜单
   * @request POST:/permission-api/system/menu
   * @secure
   */
  addUsingPOST = (data: SysMenu, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/menu`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-menu-controller
   * @name ListUsingGet2
   * @summary 获取菜单列表
   * @request GET:/permission-api/system/menu/list
   * @originalName listUsingGET
   * @duplicate
   * @secure
   */
  listUsingGET2 = (
    query: {
      activeName?: string
      appCode?: string
      code?: string
      /**
       * @min 0
       * @max 200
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
       * @min 0
       * @max 50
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
       * @min 0
       * @max 200
       * @minLength 0
       * @maxLength 200
       */
      path?: string
      /**
       * @min 0
       * @max 100
       * @minLength 0
       * @maxLength 100
       */
      perms?: string
      query?: string
      remark?: string
      searchValue?: string
      status?: string
      updateBy?: string
      /** @format date-time */
      updateTime?: string
      visible?: string
    },
    configs = {}
  ) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/menu/list`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-menu-controller
   * @name RoleMenuTreeselectUsingGet
   * @summary 加载对应角色菜单列表树
   * @request GET:/permission-api/system/menu/roleMenuTreeselect/{roleId}
   * @secure
   */
  roleMenuTreeselectUsingGet = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/menu/roleMenuTreeselect/${roleId}`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags sys-menu-controller
   * @name TreeselectUsingGet
   * @summary 获取菜单下拉树列表
   * @request GET:/permission-api/system/menu/treeselect
   * @secure
   */
  treeselectUsingGet = (
    query: {
      activeName?: string
      appCode?: string
      code?: string
      /**
       * @min 0
       * @max 200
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
       * @min 0
       * @max 50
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
       * @min 0
       * @max 200
       * @minLength 0
       * @maxLength 200
       */
      path?: string
      /**
       * @min 0
       * @max 100
       * @minLength 0
       * @maxLength 100
       */
      perms?: string
      query?: string
      remark?: string
      searchValue?: string
      status?: string
      updateBy?: string
      /** @format date-time */
      updateTime?: string
      visible?: string
    },
    configs = {}
  ) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/menu/treeselect`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-menu-controller
   * @name GetInfoUsingGet2
   * @summary 根据菜单编号获取详细信息
   * @request GET:/permission-api/system/menu/{menuId}
   * @originalName getInfoUsingGET
   * @duplicate
   * @secure
   */
  getInfoUsingGET2 = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/menu/${menuId}`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags sys-menu-controller
   * @name RemoveUsingDelete
   * @summary 删除菜单
   * @request DELETE:/permission-api/system/menu/{menuId}
   * @secure
   */
  removeUsingDELETE = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/menu/${menuId}`,
      method: 'DELETE',
      ...configs
    })
  /**
   * No description
   *
   * @tags sys-profile-controller
   * @name ProfileUsingGet
   * @summary 个人信息
   * @request GET:/permission-api/system/user/profile
   * @secure
   */
  profileUsingGet = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user/profile`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags sys-profile-controller
   * @name UpdateProfileUsingPut
   * @summary 修改用户
   * @request PUT:/permission-api/system/user/profile
   * @secure
   */
  updateProfileUsingPut = (data: SysUser, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user/profile`,
      method: 'PUT',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-profile-controller
   * @name AvatarUsingPost
   * @summary 头像上传
   * @request POST:/permission-api/system/user/profile/avatar
   * @secure
   */
  avatarUsingPost = (data: File, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user/profile/avatar`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-profile-controller
   * @name UpdatePwdUsingPut
   * @summary 重置密码
   * @request PUT:/permission-api/system/user/profile/updatePwd
   * @secure
   */
  updatePwdUsingPut = (
    query?: {
      /** oldPassword */
      oldPassword?: string
      /** newPassword */
      newPassword?: string
    },
    configs = {}
  ) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user/profile/updatePwd`,
      method: 'PUT',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name EditUsingPut2
   * @summary 修改保存角色
   * @request PUT:/permission-api/system/role
   * @originalName editUsingPUT
   * @duplicate
   * @secure
   */
  editUsingPUT2 = (data: SysRole, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/role`,
      method: 'PUT',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name AddUsingPost2
   * @summary 新增角色
   * @request POST:/permission-api/system/role
   * @originalName addUsingPOST
   * @duplicate
   * @secure
   */
  addUsingPOST2 = (data: SysRole, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/role`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name AllocatedListUsingGet
   * @summary 查询已分配用户角色列表
   * @request GET:/permission-api/system/role/authUser/allocatedList
   * @secure
   */
  allocatedListUsingGet = (
    query: {
      admin?: boolean
      avatar?: string
      code?: string
      createBy?: string
      /** @format date-time */
      createTime?: string
      delFlag?: string
      deptAncestors?: string
      deptCode?: string
      deptCreateBy?: string
      /** @format date-time */
      deptCreateTime?: string
      deptDelFlag?: string
      /** @format int64 */
      deptDeptId?: number
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      deptDeptName: string
      /**
       * @min 0
       * @max 50
       * @minLength 0
       * @maxLength 50
       */
      deptEmail?: string
      deptLeader?: string
      /** @format int32 */
      deptOrderNum: number
      deptParams?: any
      /** @format int64 */
      deptParentId?: number
      deptParentName?: string
      /**
       * @min 0
       * @max 11
       * @minLength 0
       * @maxLength 11
       */
      deptPhone?: string
      deptRemark?: string
      deptSearchValue?: string
      deptStatus?: string
      deptUpdateBy?: string
      /** @format date-time */
      deptUpdateTime?: string
      deptWxworkId?: string
      /** @format int64 */
      deptId?: number
      diansanMacAddr?: string
      diansanPassword?: string
      diansanUsername?: string
      /**
       * @min 0
       * @max 50
       * @minLength 0
       * @maxLength 50
       */
      email?: string
      /** @format date-time */
      loginDate?: string
      loginIp?: string
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      nickName?: string
      params?: any
      password?: string
      /**
       * @min 0
       * @max 11
       * @minLength 0
       * @maxLength 11
       */
      phonenumber?: string
      postIds?: number[]
      remark?: string
      /** @format int64 */
      roleId?: number
      roleIds?: number[]
      roles0Admin?: boolean
      roles0Code?: string
      roles0CreateBy?: string
      /** @format date-time */
      roles0CreateTime?: string
      roles0DataScope?: string
      roles0DelFlag?: string
      roles0DeptCheckStrictly?: boolean
      roles0DeptIds?: number[]
      roles0Flag?: boolean
      roles0MenuCheckStrictly?: boolean
      roles0MenuIds?: number[]
      roles0Params?: any
      /** @uniqueItems true */
      roles0Permissions?: string[]
      roles0Remark?: string
      /** @format int64 */
      roles0RoleId?: number
      /**
       * @min 0
       * @max 100
       * @minLength 0
       * @maxLength 100
       */
      roles0RoleKey: string
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      roles0RoleName: string
      roles0RoleSort: string
      roles0SearchValue?: string
      roles0Status?: string
      roles0UpdateBy?: string
      /** @format date-time */
      roles0UpdateTime?: string
      searchValue?: string
      sex?: string
      status?: string
      updateBy?: string
      /** @format date-time */
      updateTime?: string
      /** @format int64 */
      userId?: number
      userMac?: string
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      userName: string
      wxworkId?: string
    },
    configs = {}
  ) =>
    request<TableDataInfo, void>({
      url: `/permission-api/system/role/authUser/allocatedList`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name CancelAuthUserUsingPut
   * @summary 取消授权用户
   * @request PUT:/permission-api/system/role/authUser/cancel
   * @secure
   */
  cancelAuthUserUsingPut = (data: SysUserRole, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/role/authUser/cancel`,
      method: 'PUT',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name CancelAuthUserAllUsingPut
   * @summary 批量取消授权用户
   * @request PUT:/permission-api/system/role/authUser/cancelAll
   * @secure
   */
  cancelAuthUserAllUsingPut = (
    query?: {
      /**
       * roleId
       * @format int64
       */
      roleId?: number
      /**
       * userIds
       * @format int64
       */
      userIds?: number
    },
    configs = {}
  ) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/role/authUser/cancelAll`,
      method: 'PUT',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name SelectAuthUserAllUsingPut
   * @summary 批量选择用户授权
   * @request PUT:/permission-api/system/role/authUser/selectAll
   * @secure
   */
  selectAuthUserAllUsingPut = (
    query?: {
      /**
       * roleId
       * @format int64
       */
      roleId?: number
      /**
       * userIds
       * @format int64
       */
      userIds?: number
    },
    configs = {}
  ) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/role/authUser/selectAll`,
      method: 'PUT',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name SelectUserByRoleKeyUsingGet
   * @summary 查询已分配用户角色列表
   * @request GET:/permission-api/system/role/authUser/selectUserByRoleKey
   * @secure
   */
  selectUserByRoleKeyUsingGet = (
    query: {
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
       * @min 0
       * @max 100
       * @minLength 0
       * @maxLength 100
       */
      roleKey: string
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      roleName: string
      roleSort: string
      searchValue?: string
      status?: string
      updateBy?: string
      /** @format date-time */
      updateTime?: string
    },
    configs = {}
  ) =>
    request<TableDataInfo, void>({
      url: `/permission-api/system/role/authUser/selectUserByRoleKey`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name UnallocatedListUsingGet
   * @summary 查询未分配用户角色列表
   * @request GET:/permission-api/system/role/authUser/unallocatedList
   * @secure
   */
  unallocatedListUsingGet = (
    query: {
      admin?: boolean
      avatar?: string
      code?: string
      createBy?: string
      /** @format date-time */
      createTime?: string
      delFlag?: string
      deptAncestors?: string
      deptCode?: string
      deptCreateBy?: string
      /** @format date-time */
      deptCreateTime?: string
      deptDelFlag?: string
      /** @format int64 */
      deptDeptId?: number
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      deptDeptName: string
      /**
       * @min 0
       * @max 50
       * @minLength 0
       * @maxLength 50
       */
      deptEmail?: string
      deptLeader?: string
      /** @format int32 */
      deptOrderNum: number
      deptParams?: any
      /** @format int64 */
      deptParentId?: number
      deptParentName?: string
      /**
       * @min 0
       * @max 11
       * @minLength 0
       * @maxLength 11
       */
      deptPhone?: string
      deptRemark?: string
      deptSearchValue?: string
      deptStatus?: string
      deptUpdateBy?: string
      /** @format date-time */
      deptUpdateTime?: string
      deptWxworkId?: string
      /** @format int64 */
      deptId?: number
      diansanMacAddr?: string
      diansanPassword?: string
      diansanUsername?: string
      /**
       * @min 0
       * @max 50
       * @minLength 0
       * @maxLength 50
       */
      email?: string
      /** @format date-time */
      loginDate?: string
      loginIp?: string
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      nickName?: string
      params?: any
      password?: string
      /**
       * @min 0
       * @max 11
       * @minLength 0
       * @maxLength 11
       */
      phonenumber?: string
      postIds?: number[]
      remark?: string
      /** @format int64 */
      roleId?: number
      roleIds?: number[]
      roles0Admin?: boolean
      roles0Code?: string
      roles0CreateBy?: string
      /** @format date-time */
      roles0CreateTime?: string
      roles0DataScope?: string
      roles0DelFlag?: string
      roles0DeptCheckStrictly?: boolean
      roles0DeptIds?: number[]
      roles0Flag?: boolean
      roles0MenuCheckStrictly?: boolean
      roles0MenuIds?: number[]
      roles0Params?: any
      /** @uniqueItems true */
      roles0Permissions?: string[]
      roles0Remark?: string
      /** @format int64 */
      roles0RoleId?: number
      /**
       * @min 0
       * @max 100
       * @minLength 0
       * @maxLength 100
       */
      roles0RoleKey: string
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      roles0RoleName: string
      roles0RoleSort: string
      roles0SearchValue?: string
      roles0Status?: string
      roles0UpdateBy?: string
      /** @format date-time */
      roles0UpdateTime?: string
      searchValue?: string
      sex?: string
      status?: string
      updateBy?: string
      /** @format date-time */
      updateTime?: string
      /** @format int64 */
      userId?: number
      userMac?: string
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      userName: string
      wxworkId?: string
    },
    configs = {}
  ) =>
    request<TableDataInfo, void>({
      url: `/permission-api/system/role/authUser/unallocatedList`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name ChangeStatusUsingPut
   * @summary 状态修改
   * @request PUT:/permission-api/system/role/changeStatus
   * @secure
   */
  changeStatusUsingPut = (data: SysRole, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/role/changeStatus`,
      method: 'PUT',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name DataScopeUsingPut
   * @summary 修改保存数据权限
   * @request PUT:/permission-api/system/role/dataScope
   * @secure
   */
  dataScopeUsingPut = (data: SysRole, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/role/dataScope`,
      method: 'PUT',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name DeptTreeUsingGet
   * @summary 获取对应角色部门树列表
   * @request GET:/permission-api/system/role/deptTree/{roleId}
   * @secure
   */
  deptTreeUsingGet = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/role/deptTree/${roleId}`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name ExportUsingPost
   * @summary export
   * @request POST:/permission-api/system/role/export
   * @secure
   */
  exportUsingPost = (
    query: {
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
       * @min 0
       * @max 100
       * @minLength 0
       * @maxLength 100
       */
      roleKey: string
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      roleName: string
      roleSort: string
      searchValue?: string
      status?: string
      updateBy?: string
      /** @format date-time */
      updateTime?: string
    },
    configs = {}
  ) =>
    request<void, void>({
      url: `/permission-api/system/role/export`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name GetUserIsMarketUsingGet
   * @summary getUserIsMarket
   * @request GET:/permission-api/system/role/getUserIsMarket
   * @secure
   */
  getUserIsMarketUsingGet = (
    query?: {
      /**
       * userId
       * @format int64
       */
      userId?: number
    },
    configs = {}
  ) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/role/getUserIsMarket`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name GetUserSysRoleUsingPost
   * @summary getUserSysRole
   * @request POST:/permission-api/system/role/getUserSysRole
   * @secure
   */
  getUserSysRoleUsingPost = (data: number[], configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/role/getUserSysRole`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name ListUsingGet3
   * @summary list
   * @request GET:/permission-api/system/role/list
   * @originalName listUsingGET
   * @duplicate
   * @secure
   */
  listUsingGET3 = (
    query: {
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
       * @min 0
       * @max 100
       * @minLength 0
       * @maxLength 100
       */
      roleKey: string
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      roleName: string
      roleSort: string
      searchValue?: string
      status?: string
      updateBy?: string
      /** @format date-time */
      updateTime?: string
    },
    configs = {}
  ) =>
    request<TableDataInfo, void>({
      url: `/permission-api/system/role/list`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name OptionselectUsingGet
   * @summary 获取角色选择框列表
   * @request GET:/permission-api/system/role/optionselect
   * @secure
   */
  optionselectUsingGet = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/role/optionselect`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name RemoveUsingDelete2
   * @summary 删除角色
   * @request DELETE:/permission-api/system/role/{roleIds}
   * @originalName removeUsingDELETE
   * @duplicate
   * @secure
   */
  removeUsingDELETE2 = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/role/${roleIds}`,
      method: 'DELETE',
      ...configs
    })
  /**
   * No description
   *
   * @tags sys-role-controller
   * @name GetInfoUsingGet3
   * @summary getInfo
   * @request GET:/permission-api/system/role/{roleId}
   * @originalName getInfoUsingGET
   * @duplicate
   * @secure
   */
  getInfoUsingGET3 = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/role/${roleId}`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name EditUsingPut3
   * @summary 修改用户
   * @request PUT:/permission-api/system/user
   * @originalName editUsingPUT
   * @duplicate
   * @secure
   */
  editUsingPUT3 = (data: SysUserReq, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user`,
      method: 'PUT',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name AddUsingPost3
   * @summary 新增用户
   * @request POST:/permission-api/system/user
   * @originalName addUsingPOST
   * @duplicate
   * @secure
   */
  addUsingPOST3 = (data: SysUserReq, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name GetInfoUsingGet4
   * @summary 根据用户编号获取详细信息
   * @request GET:/permission-api/system/user/
   * @originalName getInfoUsingGET
   * @duplicate
   * @secure
   */
  getInfoUsingGET4 = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user/`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name InsertAuthRoleUsingPut
   * @summary 用户授权角色
   * @request PUT:/permission-api/system/user/authRole
   * @secure
   */
  insertAuthRoleUsingPut = (
    query?: {
      /**
       * userId
       * @format int64
       */
      userId?: number
      /**
       * roleIds
       * @format int64
       */
      roleIds?: number
    },
    configs = {}
  ) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user/authRole`,
      method: 'PUT',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name AuthRoleUsingGet
   * @summary 根据用户编号获取授权角色
   * @request GET:/permission-api/system/user/authRole/{userId}
   * @secure
   */
  authRoleUsingGet = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user/authRole/${userId}`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name ChangeStatusUsingPut
   * @summary 状态修改
   * @request PUT:/permission-api/system/user/changeStatus
   * @secure
   */
  changeStatusUsingPUT = (data: SysUserReq, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user/changeStatus`,
      method: 'PUT',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name DeptTreeUsingGet
   * @summary 获取部门树列表
   * @request GET:/permission-api/system/user/deptTree
   * @secure
   */
  deptTreeUsingGET = (
    query: {
      ancestors?: string
      code?: string
      createBy?: string
      /** @format date-time */
      createTime?: string
      delFlag?: string
      /** @format int64 */
      deptId?: number
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      deptName: string
      /**
       * @min 0
       * @max 50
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
       * @min 0
       * @max 11
       * @minLength 0
       * @maxLength 11
       */
      phone?: string
      remark?: string
      searchValue?: string
      status?: string
      updateBy?: string
      /** @format date-time */
      updateTime?: string
      wxworkId?: string
    },
    configs = {}
  ) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user/deptTree`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name ExportUsingPost
   * @summary export
   * @request POST:/permission-api/system/user/export
   * @secure
   */
  exportUsingPOST = (
    query: {
      admin?: boolean
      avatar?: string
      code?: string
      createBy?: string
      /** @format date-time */
      createTime?: string
      delFlag?: string
      deptAncestors?: string
      deptCode?: string
      deptCreateBy?: string
      /** @format date-time */
      deptCreateTime?: string
      deptDelFlag?: string
      /** @format int64 */
      deptDeptId?: number
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      deptDeptName: string
      /**
       * @min 0
       * @max 50
       * @minLength 0
       * @maxLength 50
       */
      deptEmail?: string
      deptLeader?: string
      /** @format int32 */
      deptOrderNum: number
      deptParams?: any
      /** @format int64 */
      deptParentId?: number
      deptParentName?: string
      /**
       * @min 0
       * @max 11
       * @minLength 0
       * @maxLength 11
       */
      deptPhone?: string
      deptRemark?: string
      deptSearchValue?: string
      deptStatus?: string
      deptUpdateBy?: string
      /** @format date-time */
      deptUpdateTime?: string
      deptWxworkId?: string
      /** @format int64 */
      deptId?: number
      diansanMacAddr?: string
      diansanPassword?: string
      diansanUsername?: string
      /**
       * @min 0
       * @max 50
       * @minLength 0
       * @maxLength 50
       */
      email?: string
      /** @format date-time */
      loginDate?: string
      loginIp?: string
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      nickName?: string
      params?: any
      password?: string
      /**
       * @min 0
       * @max 11
       * @minLength 0
       * @maxLength 11
       */
      phonenumber?: string
      postIds?: number[]
      remark?: string
      /** @format int64 */
      roleId?: number
      roleIds?: number[]
      roles0Admin?: boolean
      roles0Code?: string
      roles0CreateBy?: string
      /** @format date-time */
      roles0CreateTime?: string
      roles0DataScope?: string
      roles0DelFlag?: string
      roles0DeptCheckStrictly?: boolean
      roles0DeptIds?: number[]
      roles0Flag?: boolean
      roles0MenuCheckStrictly?: boolean
      roles0MenuIds?: number[]
      roles0Params?: any
      /** @uniqueItems true */
      roles0Permissions?: string[]
      roles0Remark?: string
      /** @format int64 */
      roles0RoleId?: number
      /**
       * @min 0
       * @max 100
       * @minLength 0
       * @maxLength 100
       */
      roles0RoleKey: string
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      roles0RoleName: string
      roles0RoleSort: string
      roles0SearchValue?: string
      roles0Status?: string
      roles0UpdateBy?: string
      /** @format date-time */
      roles0UpdateTime?: string
      searchValue?: string
      sex?: string
      status?: string
      updateBy?: string
      /** @format date-time */
      updateTime?: string
      /** @format int64 */
      userId?: number
      userMac?: string
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      userName: string
      wxworkId?: string
    },
    configs = {}
  ) =>
    request<void, void>({
      url: `/permission-api/system/user/export`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name GetRealFileServerUsingGet
   * @summary getRealFileServer
   * @request GET:/permission-api/system/user/getRealFileServer
   * @secure
   */
  getRealFileServerUsingGet = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user/getRealFileServer`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name GetUserByIdUsingPost
   * @summary getUserById
   * @request POST:/permission-api/system/user/getUserById
   * @secure
   */
  getUserByIdUsingPost = (data: BaseEntity, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user/getUserById`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name GetUserByIdsUsingPost
   * @summary getUserByIds
   * @request POST:/permission-api/system/user/getUserByIds
   * @secure
   */
  getUserByIdsUsingPost = (data: number[], configs = {}) =>
    request<SysUserRes[], void>({
      url: `/permission-api/system/user/getUserByIds`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name GetUserTypeUsingPost
   * @summary 根据角色权限字符串获取用户类型
   * @request POST:/permission-api/system/user/getUserType
   * @secure
   */
  getUserTypeUsingPost = (data: string[], configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user/getUserType`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name ImportDataUsingPost
   * @summary importData
   * @request POST:/permission-api/system/user/importData
   * @secure
   */
  importDataUsingPost = (
    data: File,
    query?: {
      /** updateSupport */
      updateSupport?: boolean
    },
    configs = {}
  ) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user/importData`,
      method: 'POST',
      ...configs,
      params: query,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name ImportTemplateUsingPost
   * @summary importTemplate
   * @request POST:/permission-api/system/user/importTemplate
   * @secure
   */
  importTemplateUsingPost = (configs = {}) =>
    request<void, void>({
      url: `/permission-api/system/user/importTemplate`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name ListUsingGet4
   * @summary list
   * @request GET:/permission-api/system/user/list
   * @originalName listUsingGET
   * @duplicate
   * @secure
   */
  listUsingGET4 = (
    query: {
      admin?: boolean
      avatar?: string
      code?: string
      createBy?: string
      /** @format date-time */
      createTime?: string
      delFlag?: string
      deptAncestors?: string
      deptCode?: string
      deptCreateBy?: string
      /** @format date-time */
      deptCreateTime?: string
      deptDelFlag?: string
      /** @format int64 */
      deptDeptId?: number
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      deptDeptName: string
      /**
       * @min 0
       * @max 50
       * @minLength 0
       * @maxLength 50
       */
      deptEmail?: string
      deptLeader?: string
      /** @format int32 */
      deptOrderNum: number
      deptParams?: any
      /** @format int64 */
      deptParentId?: number
      deptParentName?: string
      /**
       * @min 0
       * @max 11
       * @minLength 0
       * @maxLength 11
       */
      deptPhone?: string
      deptRemark?: string
      deptSearchValue?: string
      deptStatus?: string
      deptUpdateBy?: string
      /** @format date-time */
      deptUpdateTime?: string
      deptWxworkId?: string
      /** @format int64 */
      deptId?: number
      diansanMacAddr?: string
      diansanPassword?: string
      diansanUsername?: string
      /**
       * @min 0
       * @max 50
       * @minLength 0
       * @maxLength 50
       */
      email?: string
      /** @format date-time */
      loginDate?: string
      loginIp?: string
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      nickName?: string
      params?: any
      password?: string
      /**
       * @min 0
       * @max 11
       * @minLength 0
       * @maxLength 11
       */
      phonenumber?: string
      postIds?: number[]
      remark?: string
      /** @format int64 */
      roleId?: number
      roleIds?: number[]
      roles0Admin?: boolean
      roles0Code?: string
      roles0CreateBy?: string
      /** @format date-time */
      roles0CreateTime?: string
      roles0DataScope?: string
      roles0DelFlag?: string
      roles0DeptCheckStrictly?: boolean
      roles0DeptIds?: number[]
      roles0Flag?: boolean
      roles0MenuCheckStrictly?: boolean
      roles0MenuIds?: number[]
      roles0Params?: any
      /** @uniqueItems true */
      roles0Permissions?: string[]
      roles0Remark?: string
      /** @format int64 */
      roles0RoleId?: number
      /**
       * @min 0
       * @max 100
       * @minLength 0
       * @maxLength 100
       */
      roles0RoleKey: string
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      roles0RoleName: string
      roles0RoleSort: string
      roles0SearchValue?: string
      roles0Status?: string
      roles0UpdateBy?: string
      /** @format date-time */
      roles0UpdateTime?: string
      searchValue?: string
      sex?: string
      status?: string
      updateBy?: string
      /** @format date-time */
      updateTime?: string
      /** @format int64 */
      userId?: number
      userMac?: string
      /**
       * @min 0
       * @max 30
       * @minLength 0
       * @maxLength 30
       */
      userName: string
      wxworkId?: string
    },
    configs = {}
  ) =>
    request<TableDataInfo, void>({
      url: `/permission-api/system/user/list`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name ResetPwdUsingPut
   * @summary 重置密码
   * @request PUT:/permission-api/system/user/resetPwd
   * @secure
   */
  resetPwdUsingPut = (data: SysUserReq, configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user/resetPwd`,
      method: 'PUT',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name RemoveUsingDelete3
   * @summary 删除用户
   * @request DELETE:/permission-api/system/user/{userIds}
   * @originalName removeUsingDELETE
   * @duplicate
   * @secure
   */
  removeUsingDELETE3 = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user/${userIds}`,
      method: 'DELETE',
      ...configs
    })
  /**
   * No description
   *
   * @tags sys-user-controller
   * @name GetInfoUsingGet5
   * @summary 根据用户编号获取详细信息
   * @request GET:/permission-api/system/user/{userId}
   * @originalName getInfoUsingGET
   * @duplicate
   * @secure
   */
  getInfoUsingGET5 = (configs = {}) =>
    request<Record<string, any>, void>({
      url: `/permission-api/system/user/${userId}`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags test-controller
   * @name UserListUsingGet
   * @summary 获取用户列表
   * @request GET:/permission-api/test/user/list
   * @secure
   */
  userListUsingGet = (configs = {}) =>
    request<RListUserEntity, void>({
      url: `/permission-api/test/user/list`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags test-controller
   * @name SaveUsingPost
   * @summary 新增用户
   * @request POST:/permission-api/test/user/save
   * @secure
   */
  saveUsingPost = (
    query?: {
      /** 用户手机 */
      mobile?: string
      /** 用户密码 */
      password?: string
      /**
       * 用户id
       * @format int32
       */
      userId?: number
      /** 用户名称 */
      username?: string
    },
    configs = {}
  ) =>
    request<RString, void>({
      url: `/permission-api/test/user/save`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags test-controller
   * @name UpdateUsingPut
   * @summary 更新用户
   * @request PUT:/permission-api/test/user/update
   * @secure
   */
  updateUsingPut = (data: UserEntity, configs = {}) =>
    request<RString, void>({
      url: `/permission-api/test/user/update`,
      method: 'PUT',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags test-controller
   * @name GetUserUsingGet
   * @summary 获取用户详细
   * @request GET:/permission-api/test/user/{userId}
   * @secure
   */
  getUserUsingGet = (configs = {}) =>
    request<RUserEntity, void>({
      url: `/permission-api/test/user/${userId}`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags test-controller
   * @name DeleteUsingDelete
   * @summary 删除用户信息
   * @request DELETE:/permission-api/test/user/{userId}
   * @secure
   */
  deleteUsingDelete = (configs = {}) =>
    request<RString, void>({
      url: `/permission-api/test/user/${userId}`,
      method: 'DELETE',
      ...configs
    })
  /**
   * No description
   *
   * @tags test-controller
   * @name getUserShortCut
   * @summary 获取链接列表
   * @request GET:/permission-api/system/user/getUserShortCut
   * @secure
   */
  getUserShortCut = (configs = {}) =>
    request<RString, void>({
      url: `/permission-api/system/user/getUserShortCut`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags test-controller
   * @name delShortCut
   * @secure
   */
  delShortCut = (data: any, configs = {}) =>
    request<RString, void>({
      url: `/permission-api/system/user/delShortCut`,
      method: 'POST',
      ...configs,
      data
    })
}

export default new PermissionApiAPI()

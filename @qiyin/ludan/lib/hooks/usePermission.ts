// //@ts-ignore
// import useUserStore from '@/store/modules/user'

// export type PermissionTemplate = `${string}:${string}:${string}`

// export default function (permissionsList: PermissionTemplate[] = []) {
//   const userPermissions = useUserStore().permissions
//   const roles = useUserStore().roles
//   const allPermission = '*:*:*'
//   function getPermission(permissions: PermissionTemplate[]) {
//     const hasPermission = userPermissions.some((permission) => {
//       return allPermission === permission || permissions.includes(permission)
//     })
//     return hasPermission
//   }

//   return {
//     hasPermission: getPermission(permissionsList),
//     getPermission,
//     hasRole: (role) => roles.includes(role)
//   }
// }
export default function () {

  return {
    // hasPermission:  //getPermission(permissionsList),
    // getPermission,
    // hasRole: (role) => roles.includes(role)
  }
}
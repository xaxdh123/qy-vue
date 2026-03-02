import PermissionApi from '../api/PermissionApi'
import to from 'await-to-js'

export async function addressParse(addr) {
  
  const [err, res] = await to(
    PermissionApi.getAddressUsingGet({
      address: addr
    })
  )
  if (err) {
    throw new Error(err as any)
  } else {
    return res
  }
}

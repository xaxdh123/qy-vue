import router from './router'
import routeGuard from '@qiyin/frame/permission'
import Cookies from 'js-cookie'
import { ElMessage } from 'element-plus'
import to from 'await-to-js'
import { getToken } from './utils/auth'

export default async function () {
  if (location.pathname === '/quotation/shuzibiao') {
    const [err, res] = await to(
      fetch(
        '/quotation-api/loginQyMac?mac=92ace8fd-ad4c-4a6e-85a5-54cfea'
      ).then((res) => res.json())
    )

    if (!err && res.code === 200) {
      Cookies.set('Admin-Token', res.token)
    } else {
      ElMessage.error(res.msg)
    }
  }

  routeGuard(router)
}

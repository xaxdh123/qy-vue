import PermissionApi from '@qiyin/api/__generated__/PermissionApi'
import to from 'await-to-js'

/**
 * app挂载后移除loader
 */
export function removeLoader() {
  const imgEl = document.querySelector('#loader-wrapper img')
  const loaderEl = document.querySelector('#loader')
  imgEl.classList.remove('pings')
  imgEl.classList.add('scaleUp')
  loaderEl.classList.add('loaderOpacity')
  loaderEl.addEventListener('animationend', () => {
    loaderEl.remove()
  })
}

export function isQTEnv() {
  return !!(window as any).QObject
}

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

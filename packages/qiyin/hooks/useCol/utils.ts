import { useRoute } from 'vue-router'
import type { Refable, ColumnProps, ElementPropsType } from './index'
import { unref, h } from 'vue'
import { useId } from '@qiyin/hooks'

export function isColVisible(col: ColumnProps) {
  if (!col) return false
  return !Reflect.has(col, 'visible') || col.visible === true
}

export function getVNodeTextContext(vnode, content = []) {
  if (vnode.children) {
    if (typeof vnode.children === 'string') {
      content.push(vnode.children)
    } else if (Array.isArray(vnode.children)) {
      vnode.children.forEach((child) => getVNodeTextContext(child, content))
    } else {
      content.push('')
    }
  }
  return content.join('')
}

export function getUniqColsId(colsRef: Refable<ColumnProps[]>) {
  const route = useRoute()
  const { scopeId } = useId()
  const colProps = unref(colsRef)
    .map((col) => col?.prop ?? col?.label ?? '')
    .filter((col) => col)
    .join(',')

  return cyrb53(route.path + colProps + scopeId)
}

export function cyrb53(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed,
    h2 = 0x41c6ce57 ^ seed
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507)
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507)
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909)

  return 4294967296 * (2097151 & h2) + (h1 >>> 0)
}

export function isArrayEqual(a: string[], b: string[]) {
  if (a.length !== b.length) return false

  return a.every((value, index) => b.includes(value))
}

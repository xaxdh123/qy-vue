import { h, ref, toValue, unref } from 'vue'
import type { VNode, Ref } from 'vue'
import type { TableColumnCtx } from 'element-plus'
import type { MenuOpts, ImageOpts, ProfileOpts, DateOpts } from './option.types'
import { isArrayEqual, getVNodeTextContext } from './utils'
import { Slot } from './slots'
import './styling.scss'
import { useKey, useMessage, useUserCache } from '..'
import ColumnList from './columnList.vue'
import { useBreakpoints } from '@vueuse/core'
import { isNil } from 'lodash-es'

type RowType<K extends string = string> = Record<K, any> & Record<string, any>

type ColRender<K extends string> = (
  renderFunc: typeof h,
  context: ElementPropsType<K>
) => any //VNode | string | number | Element

type ColTypes =
  | 'default'
  | 'index'
  | 'selection'
  | 'expand'
  | 'image'
  | 'profile'
  | 'edit-input'
  | 'edit-select'
  | 'edit-date'
  | 'edit-checkbox'
  | 'edit-autocomplete'
  | 'menu'
  | 'menu-horizontal'
  | 'setup'

type SelectOption = {
  label: any
  value: any
}

export type SerializedCol = {
  type: ColTypes
  label: string
  prop: string
  visible: boolean
  width: string | number
  fixed: 'left' | 'right' | false
}

export type ElementPropsType<K extends string = string> = {
  row: RowType<K>
  $index: number
} & Record<string, any>

export type Refable<T> = T | Ref<T>

export type ColumnOptions = {
  setup?: boolean
  id?: string | number
  mobileClearFixed?: boolean
}

export type ColumnProps<T = any, K extends string = any, R = any> = Partial<
  TableColumnCtx<T>
> & {
  render?: ColRender<K>
  group?: Refable<ColumnProps<T, K, R>[]>
  type?: ColTypes
  visible?: boolean
  /**
   * 因为setup中对比col是通过label来进行对比的，
   * 如果label是动态的则传入唯一的setupKey
   */
  setupKey?: string
  prop?: R extends object ? K : keyof R
  defaultValue?: string
  options?:
    | Refable<SelectOption[]>
    | ((props: ElementPropsType<K>) => SelectOption[] | Promise<SelectOption[]>)
  copy?: boolean
  autocompleteOptions?: Refable<
    {
      value: any
    }[]
  >
  onSelect?: (props: ElementPropsType<K>, val: any) => void
  onInput?: (props: ElementPropsType<K>) => void
  onDateChange?: (props: ElementPropsType<K>, val: any) => void
  controlProps?:
    | ((props: ElementPropsType<K>) => Record<string, any>)
    | Record<string, any>
  image?: ImageOpts
  menus?: MenuOpts[] | ((props: ElementPropsType<K>) => MenuOpts[])
  date?: DateOpts
  profiles?:
    | ProfileOpts
    | ProfileOpts[]
    | ((props: ElementPropsType<K>) => ProfileOpts[])
}

export const unSettableColTypes = ['index', 'selection', 'expand', 'setup']

/**
 * hooks风格获取el-table-column元素
 * @example
 * ```html
 * <template>
 *  <el-table><cols /></el-table>
 * </template>
 * ...
 * ```
 * ```javascript
 * const { cols } = useCol(
 *  computed(() =>
 *    [{ label: 'id', prop: 'id' }]
 *  )
 * )
 * ```
 * 或者
 * ```javascript
 * const { cols } = useCol([{ label: 'id', prop: 'id' }])
 * ```
 */
export default function useCol<
  R = any,
  K extends string = any,
  T extends Record<K, any> = any
>(
  cols: Refable<ColumnProps<T, K, R>[]>,
  commonProps: ColumnProps<T, K, R> & ColumnOptions = {}
) {
  cols = improveCols(cols)
  const colsId = `colsetup:${commonProps.id}`
  const msg = useMessage()
  const colsRef = ref([])
  const breakpoints = useBreakpoints({
    tablet: 640,
    laptop: 1024,
    desktop: 1280
  })
  const isMobile = breakpoints.isSmaller('tablet')

  const { data, setCache, getCache, loading } = useUserCache(colsId, {
    manual: true,
    onLoad(data) {
      console.log(data, 'data')
      const colCache = data[0]
      colsRef.value = getColSetup(unref(cols), colCache?.setCols, colsId, {
        setCache
      })
      if (unref(cols).some((col) => col.type === 'setup') && !colsId) {
        throw new Error('[useCol]每个表格必须要有id')
      }
    }
  })

  if (commonProps.id && unref(cols).some((col) => col.type === 'setup')) {
    getCache()
  } else {
    colsRef.value = getColSetup(unref(cols), [], colsId, {
      setCache
    })
  }

  const [key, updateKey] = useKey()

  const forceUpdate = updateKey
  /**
   * 
   * @deprecated 不要使用updateCol，需要响应式col只需传入computed返回值即可
   * @example
   * ```
  * updateCol((cols, forceUpdate) => {
        const col = cols.find((i) => i.prop === 'taskOrderActualAmount')
        col.type = 'edit-select'
        col.options = [
          { label: '3', value: 3 },
          { label: '4', value: 4 }
        ]
        forceUpdate()
      })
   * ```
   */
  function updateCol(
    fn: (cols: Refable<ColumnProps[]>, forceUpdate: () => void) => void
  ) {
    fn(colsRef, forceUpdate)
  }

  function ColumnRender() {
    return h(ColumnList, {
      key: key.value,
      cols: colsRef.value,
      commonProps,
      colsId,
      msg,
      forceUpdate
    })
  }

  if (commonProps.mobileClearFixed && isMobile) {
    colsRef.value.forEach((col) => {
      col.fixed = false
    })
  }

  return { cols: ColumnRender, updateCol, forceUpdate, rawCols: cols }
}

function improveCols(cols: Refable<ColumnProps[]>) {
  const colValue = toValue(cols).filter((col) => !isNil(col))
  const selectIndex = colValue.findIndex((col) => col.type === 'selection')
  const setupIndex = colValue.findIndex((col) => col.type === 'setup')
  const tmpCols = []
  ;[setupIndex, selectIndex].forEach((index) => {
    if (index <= -1) return
    const [col] = colValue.splice(index, 1)
    col.fixed = 'left'
    tmpCols.push(col)
  })

  return [...tmpCols, ...colValue]
}

export function getColSetup(
  cols: ColumnProps[],
  storageCols: SerializedCol[],
  colsId,
  { setCache }
) {
  if (!storageCols?.length) return cols

  const formatCols = cols.map((col) => {
    return {
      ...col,
      label: col.renderHeader
        ? getVNodeTextContext((col.renderHeader as any)())
        : col.label
    }
  })

  if (
    !isArrayEqual(
      formatCols.map((col) => col.label ?? col.type),
      storageCols.map((col) => col.label ?? col.type)
    )
  ) {
    // 不再自动清空缓存，避免每次打包后用户自定义顺序被重置
    // 保持旧缓存，直接回退使用代码顺序
    return cols
  }

  const ret = []
  for (const col of storageCols) {
    const index = formatCols.findIndex((item) =>
      item.label
        ? item.label === col.label
        : item.type
          ? item.type === col.type
          : item.prop === col.prop
    )

    if (index <= -1) continue

    const addCol = {
      ...cols[index],
      ...col,
      fixed: col.fixed ?? false,
      visible: col.visible ?? true
    }

    if (!col.width) {
      delete addCol.width
    }

    ret.push(addCol)
  }

  return ret
}

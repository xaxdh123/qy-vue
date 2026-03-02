import { useRoute } from 'vue-router'
//@ts-ignore
import useTagsViewStore from '@/store/modules/tagsView'
import { useUrlSearchParams } from '@vueuse/core'
import { isEmpty, isNil } from 'lodash-es'
import { nextTick, onMounted, type Reactive, watch, type Ref } from 'vue'
import { YYYYMMDD } from '@qiyin/utils'

export interface CustomSetterGetter<T = any> {
  /**
   * 设置url params时调用的方法
   * @param val
   * @returns
   */
  get: (val: string) => T
  /**
   * 设置modelForm的值的时候调用的方法
   * @param val
   * @returns
   */
  set: (val: T) => void
}

type PresetSerializerType = 'date' | 'multipleSelect'

export default function (
  queryParams: Ref<any> | Reactive<any>,
  opts: {
    customSetterGetter?: Record<
      string,
      CustomSetterGetter | PresetSerializerType
    >
  } = {}
) {
  const route = useRoute()

  watch(queryParams, () => {
    const params = useUrlSearchParams('history')
    for (const key in queryParams) {
      if (!isNil(queryParams[key]) && queryParams[key] !== '') {
        params[key] = serializeQueryParam(
          queryParams[key],
          opts.customSetterGetter?.[key],
          queryParams[key]
        )
      } else {
        Reflect.deleteProperty(params, key)
      }
      useTagsViewStore().updateVisitedView({
        path: route.path,
        query: Object.fromEntries(
          Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
        )
      })
    }
  })

  initQueryParams()

  function initQueryParams() {
    const params = useUrlSearchParams('history')
    for (const key in queryParams) {
      if (!isNil(params[key])) {
        queryParams[key] = deserializeQueryParam(
          params[key],
          opts.customSetterGetter?.[key],
          queryParams[key]
        )
      }
    }
  }
}

function serializeQueryParam(
  value,
  setterGetter: CustomSetterGetter | PresetSerializerType,
  queryParamsValue: any
) {
  if (!setterGetter) {
    if (Array.isArray(queryParamsValue)) return value.join(',')
    return value
  }
  if (setterGetter === 'multipleSelect') {
    return value?.length ? value.join(',') : null
  } else if (setterGetter === 'date') {
    return value
      ? [new Date(value[0]).getTime(), new Date(value[1]).getTime()].join(',')
      : null
  } else {
    return setterGetter.get(value)
  }
}

function deserializeQueryParam(
  value,
  setterGetter: CustomSetterGetter | PresetSerializerType,
  queryParamsValue: any
) {
  if (!value) return null
  if (!setterGetter) {
    if (Array.isArray(queryParamsValue)) return value.split(',')
    return typeof queryParamsValue === 'number' ? +value : value
  }
  if (setterGetter === 'multipleSelect') {
    return value ? value.split(',') : []
  } else if (setterGetter === 'date') {
    return value.split(',').map((val) => YYYYMMDD(new Date(+val)))
  } else {
    return setterGetter.set(value)
  }
}

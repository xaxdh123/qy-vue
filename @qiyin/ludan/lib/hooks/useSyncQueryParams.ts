// import { useRoute } from 'vue-router'
//@ts-ignore
// import useTagsViewStore from '@/store/modules/tagsView'
import { useUrlSearchParams } from '@vueuse/core'
import { isNil } from 'lodash-es'
import { nextTick, onMounted, type Reactive, watch, type Ref } from 'vue'

export interface CustomSetterGetter<T = any> {
  get: (val: string) => T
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
  // const route = useRoute()

  watch(queryParams, () => {
    const params = useUrlSearchParams('history')
    for (const key in queryParams) {
      if (!isNil(queryParams[key])) {
        params[key] = serializeQueryParam(
          queryParams[key],
          opts.customSetterGetter?.[key]
        )
      } else {
        Reflect.deleteProperty(params, key)
      }
      // useTagsViewStore().updateVisitedView({
      //   path: route.path,
      //   query: Object.fromEntries(
      //     Object.entries(params).filter(([key, value]) => value)
      //   )
      // })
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
  setterGetter: CustomSetterGetter | PresetSerializerType
) {
  if (!setterGetter) return value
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
  if (!setterGetter)
    return typeof queryParamsValue === 'number' ? +value : value
  if (setterGetter === 'multipleSelect') {
    return value ? value.split(',') : []
  } else if (setterGetter === 'date') {
    return value.split(',').map((val) => new Date(+val))
  } else {
    return setterGetter.set(value)
  }
}

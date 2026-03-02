import {
  ElForm,
  ElFormItem,
  ElInput,
  ElDatePicker,
  ElUpload,
  ElOption,
  ElSelect,
  ElRadio,
  ElInputNumber,
  ElRadioGroup,
  ElButton,
  ElMessage,
  ElButtonGroup
} from 'element-plus'
import type {
  FormItemProps,
  FormItemRule,
  InputProps,
  SelectV2Context,
  InputNumberProps,
  FormProps,
  RadioGroupProps
} from 'element-plus'

import QyDialog from '@lib/ludan/components/qyDialog'
import { clone } from 'lodash-es'
import {
  unref,
  reactive,
  computed,
  watch,
  h,
  ref,
  toRefs,
  customRef,
  type VNode,
  type Ref,
  type HTMLAttributes,
  type UnwrapRef,
  toRef,
  isRef,
  onMounted
} from 'vue'
import { unwrapperObjectRefs } from '@lib/utils'
import { useUrlSearchParams } from '@vueuse/core'
import clsx from 'clsx'
import useSyncQueryParams, { CustomSetterGetter } from '../useSyncQueryParams'
import { useCreateInstance } from '..'
import useSave from './useSave'

type FormItemType =
  | 'string'
  | 'number'
  | 'select'
  | 'date'
  | 'inputNumber'
  | 'radio'

type DynamicProps<T extends FormItemType> = T extends 'string' | 'number'
  ? InputProps & { rows: number }
  : T extends 'select'
    ? SelectV2Context['props']
    : T extends 'date'
      ? Record<string, any>
      : T extends 'inputNumber'
        ? InputNumberProps
        : T extends 'radio'
          ? RadioGroupProps
          : any

type ModelFormType<Key extends string> = Record<Key, any>

type ItemRender<Key extends string> = (
  renderFunc: typeof h,
  context: {
    modelForm: ModelFormType<Key>
    defaultProps: Record<string, any>
  } & Record<string, any>
) => VNode

/**
 * 如果是select或radio类型则填写options
 * 如果数组是动态获取的，直接传数组的ref
 */
type SelectOptions =
  | {
      value: any
      label: any
      disabled?: boolean
    }[]
  | {
      ref: Ref<any[]>
      label: string
      value: any
    }

type Refabled<T> = { [P in keyof T]?: Ref<T[P]> | T[P] }

export type FormItemSet<Key extends string> = {
  [Type in FormItemType]: {
    label?: string
    type?: Type
    /**
     * 传递给组件本身的props
     */
    props?: Refabled<DynamicProps<Type>>
    /**
     * 默认值
     */
    value?: any
    rules?: FormItemRule[]
    render?: ItemRender<Key>
    options?: SelectOptions
  } & (
    | {
        type: Type
        render?: never
      }
    | {
        type?: never
        render: ItemRender<Key>
      }
  )
}[FormItemType] &
  (
    | {
        /**
         * 对应ElFormItem的prop属性，作为modelForm的key
         */
        key: Key
        /**
         * 如果没有key(比如在表单里增加一个按钮)
         * 则必须传asKey
         */
        asKey?: never
      }
    | {
        key?: never
        asKey: string
      }
  ) &
  Partial<FormItemProps>

function formatSelectOptionNumber(value) {
  return isNaN(value) ? value : Number(value)
}

function SelectItem(
  props: FormItemSet<string>,
  modelForm: ModelFormType<string>
) {
  const { options, props: controlProps } = props
  return (
    <ElSelect {...(unref(controlProps) ?? {})}>
      {Array.isArray(options)
        ? options?.map((opt) => {
            return (
              <ElOption
                label={opt.label}
                value={formatSelectOptionNumber(opt.value)}
              ></ElOption>
            )
          })
        : isRef(options)
          ? options.value?.map((opt) => {
              return (
                <ElOption
                  label={opt.label}
                  value={formatSelectOptionNumber(opt.value)}
                ></ElOption>
              )
            })
          : options?.ref.value?.map((opt) => {
              return (
                <ElOption
                  label={opt[options.label]}
                  value={formatSelectOptionNumber(opt.value)}
                ></ElOption>
              )
            })}
    </ElSelect>
  )
}

function RadioItem(
  props: FormItemSet<string>,
  modelForm: ModelFormType<string>
) {
  const { options } = props
  return (
    <ElRadioGroup>
      {Array.isArray(options)
        ? options?.map((opt) => {
            return (
              <ElRadio label={formatSelectOptionNumber(opt.value)}>
                {opt.label}
              </ElRadio>
            )
          })
        : options?.ref.value.map((opt) => {
            return (
              <ElRadio label={formatSelectOptionNumber(opt.value)}>
                {opt[options.label]}
              </ElRadio>
            )
          })}
    </ElRadioGroup>
  )
}

/**
 * hook风格获取ElFormItem
 */
export default function useFormItem<Key extends string, K extends string>(
  model: FormItemSet<Key>[],
  options: {
    form?: Record<K, any>
    /**
     * 是否与url query同步
     */
    syncQuery?: Boolean
    /**
     * 是否紧凑布局
     */
    compact?: Boolean
    /**
     * localStorage缓存配置
     */
    cache?: {
      /**
       * 缓存的key
       */
      key: string
    }
    customSetterGetter?: Record<string, CustomSetterGetter>
    /**
     * 唯一id
     */
    id?: string
  } = {}
) {
  const modelRef = isRef<FormItemSet<Key>[]>(model) ? model : ref(model)
  const params = useUrlSearchParams('history')
  const createInstance = useCreateInstance()

  const formRef = customRef((track, trigger) => {
    let value: any
    return {
      get() {
        track()
        if (!value)
          throw new Error(
            '[useFormItem]使用formRef前请先确保form绑定了getFormProps'
          )
        return value
      },
      set(newValue) {
        value = newValue
        trigger()
      }
    }
  })

  const modelForm = reactive<ModelFormType<Key>>({
    ...getDefaultValue(),
    ...(options.form ?? {})
  })
  if (options.syncQuery) {
    const selects = (modelRef.value as FormItemSet<Key>[]).filter(
      (i) => i.type === 'select'
    )

    const dates = (modelRef.value as FormItemSet<Key>[]).filter(
      (i) => i.type === 'date'
    )

    useSyncQueryParams(modelForm, {
      customSetterGetter: {
        ...selects.reduce(
          (acc, cur) => ({
            ...acc,
            [cur.key]: {
              set: (val: string) => {
                return cur.props?.multiple
                  ? val.split(',').map((i) => formatSelectOptionNumber(i))
                  : formatSelectOptionNumber(val)
              },
              get: (val: any) => {
                return cur.props?.multiple ? val.join(',') : val
              }
            }
          }),
          {}
        ),
        ...dates.reduce(
          (acc, cur) => ({
            ...acc,
            [cur.key]: 'date'
          }),
          {}
        ),
        ...(options?.customSetterGetter ?? {})
      }
    })
  }

  function getDefaultValue() {
    const defaultValue = {
      inputNumber: 0
    }
    const keys = modelRef.value.map((m) => m.key).filter(Boolean) as Key[]
    const ret = {} as ModelFormType<Key>

    // 如果启用了缓存，尝试从localStorage读取
    if (options.cache?.key) {
      const cached = localStorage.getItem(options.cache.key)
      if (cached) {
        try {
          return JSON.parse(cached)
        } catch (e) {
          console.warn('Failed to parse cached form data:', e)
        }
      }
    }

    // 原有的默认值逻辑
    for (const key of keys) {
      const target = modelRef.value.find((i) => i.key === key)

      if (target.value !== void 0) {
        ret[key] = target.value
        continue
      }
      ret[key] = Reflect.has(defaultValue, target.type)
        ? defaultValue[target.type]
        : null
    }
    return ret
  }

  // 监听表单变化并更新缓存
  if (options.cache?.key) {
    watch(
      () => modelForm,
      (newValue) => {
        localStorage.setItem(options.cache.key, JSON.stringify(newValue))
      },
      { deep: true }
    )
  }

  const reset = () => {
    const val = getDefaultValue()
    for (const key in val) {
      // @ts-ignore
      modelForm[key] = val[key]
    }

    // 清除缓存
    if (options.cache?.key) {
      localStorage.removeItem(options.cache.key)
    }
  }

  const rules = computed(() => {
    const rulesObj: {
      [K: string]: FormItemRule[]
    } = {}
    for (const item of modelRef.value) {
      if (item.rules) rulesObj[item.key as Key] = item.rules
    }
    return rulesObj
  })

  const formProps = computed(() => ({
    rules
  }))

  const getFormProps = (): Partial<FormProps & any> => ({
    rules: rules.value,
    model: modelForm
  })

  const formItems = ref([])

  watch(
    modelRef,
    () => {
      formItems.value = modelRef.value.map(getFormItem)
    },
    { immediate: true }
  )

  const formItemMap = computed(() => {
    const map = {} as Record<string, any>
    modelRef.value.forEach(
      (i) => (map[(i.key || i.asKey) as string] = getFormItem(i))
    )
    return map
  })

  function getFormItem(props: FormItemSet<Key>) {
    const { type, key, label, render, props: innerProps } = props
    const Control = ((type) => {
      switch (type) {
        case 'string':
        case 'number':
          return ElInput
        case 'select':
          return SelectItem(props, modelForm)
        case 'date':
          return ElDatePicker
        case 'inputNumber':
          return ElInputNumber
        case 'radio':
          return RadioItem(props, modelForm)
        default:
          return ElInput
      }
    })(type)

    let comp: (...args: any[]) => VNode
    const defaultProps = (modelForm: ModelFormType<Key>) => ({
      modelValue: modelForm[key],
      'onUpdate:modelValue': (value: any) => {
        if (type === 'date') {
          if (innerProps?.type === 'datetimerange') {
            if (value) {
              modelForm[key] = value.map((val) => new Date(val).getTime())
            } else {
              modelForm[key] = null
            }
          } else {
            modelForm[key] = value
          }
        } else {
          modelForm[key] = value
        }
      }
    })

    const Component = (modelForm: ModelFormType<Key>) =>
      h(Control as VNode, {
        style: { '--el-date-editor-width': '100%' },
        ...defaultProps(modelForm),
        ...unwrapperObjectRefs(props.props)
      })

    if (render) {
      comp = (modelForm: ModelFormType<Key>) =>
        render(h, {
          defaultProps: defaultProps(modelForm),
          modelForm,
          Component: Component(modelForm)
        })
    } else {
      comp = Component
    }

    return h(
      ElFormItem,
      {
        label,
        prop: key,
        class: clsx(options.compact && '!mr-[6px] !mb-[2px]')
      },
      () => comp(modelForm)
    )
  }

  function formItem({
    itemKey,
    prop,
    ...props
  }: {
    itemKey?: string
    prop?: string
  }) {
    if (itemKey) return h(formItemMap.value[itemKey], props)
    if (prop) return h(formItemMap.value[prop], props)
    return null
  }

  // 删除原有的 save 和 apply 方法

  // 使用 useSave hook
  const { save, apply, SaveComponent } = useSave({
    id: options.id,
    modelForm
  })

  return {
    model,
    modelForm,
    formProps,
    getModelForm: () => clone(modelForm),
    formItem,
    formItems: (
      props: HTMLAttributes &
        Partial<FormItemProps> & {
          includes?: string
          excludes?: string
        }
    ) => {
      const { includes, excludes } = props
      let items = formItems.value
      if (includes) {
        const includesList = includes.split(',')
        items = formItems.value.filter((item) =>
          includesList.includes(item.props.prop)
        )
      }
      if (excludes) {
        const excludesList = excludes.split(',')
        items = formItems.value.filter(
          (item) => !excludesList.includes(item.props.prop)
        )
      }
      return items.map((item) => h(item, props))
    },
    reset,
    getFormProps,
    save,
    apply,
    SaveComponent
  }
}

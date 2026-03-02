import {
  ElFormItem,
  ElInput,
  ElDatePicker,
  ElInputNumber,
  ElSelect
} from 'element-plus'
import type {
  FormItemProps,
  FormItemRule,
  InputProps,
  InputNumberProps,
  FormProps,
  RadioGroupProps
} from 'element-plus'
import type { ISelectProps } from 'element-plus/es/components/select/src/token'
import { camelCase, clone, get, isNil } from 'lodash-es'
import {
  unref,
  reactive,
  computed,
  watch,
  h,
  ref,
  type VNode,
  type Ref,
  type HTMLAttributes,
  type MaybeRefOrGetter
} from 'vue'
import { unwrapperObjectRefs } from '@qiyin/utils'
import { useUrlSearchParams } from '@vueuse/core'
import clsx from 'clsx'
import useSyncQueryParams, { CustomSetterGetter } from '../useSyncQueryParams'
import useSave from './useSave'
import { formatSelectOptionNumber } from './utils'
import { RadioItem, SelectItem, InputImage } from './controls'
import dayjs from 'dayjs'
type FormItemType =
  | 'string'
  | 'imageInput'
  | 'number'
  | 'select'
  | 'date'
  | 'inputNumber'
  | 'radio'

// 为每种类型定义具体的 props 类型
type StringProps = InputProps & { rows?: number }
type NumberProps = InputProps & { rows?: number }
type ImageInputProps = InputProps & { rows?: number }
type SelectPropsType = ISelectProps
type DateProps = Record<string, any>
type InputNumberPropsType = InputNumberProps
type RadioProps = RadioGroupProps

type DynamicPropsMap = {
  string: StringProps
  number: NumberProps
  imageInput: ImageInputProps
  select: SelectPropsType
  date: DateProps
  inputNumber: InputNumberPropsType
  radio: RadioProps
}

type DynamicProps<T extends FormItemType> = DynamicPropsMap[T]

export type ModelFormType<Key extends string> = Record<Key, any>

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

// 基础表单项配置
type BaseFormItem = {
  label?: string
  /**
   * 默认值
   */
  value?: any
  /**
   * 是否为备用字段
   */
  spare?: boolean
  rules?: FormItemRule[]
  options?: SelectOptions
} & Partial<FormItemProps>

// 带 type 的表单项
type TypedFormItem<Type extends FormItemType> = BaseFormItem & {
  type: Type
  /**
   * 传递给组件本身的props
   */
  props?: MaybeRefOrGetter<DynamicProps<Type>>
  render?: never
}

// 带 render 的表单项
type RenderedFormItem = BaseFormItem & {
  type?: never
  props?: MaybeRefOrGetter<Record<string, any>>
  render: ItemRender<string>
}

// 有 key 的表单项
type KeyedFormItem<Key extends string> = (
  | TypedFormItem<'string'>
  | TypedFormItem<'number'>
  | TypedFormItem<'imageInput'>
  | TypedFormItem<'select'>
  | TypedFormItem<'date'>
  | TypedFormItem<'inputNumber'>
  | TypedFormItem<'radio'>
  | RenderedFormItem
) & {
  key: Key
  asKey?: never
}

// 有 asKey 的表单项
type AsKeyedFormItem = (
  | TypedFormItem<'string'>
  | TypedFormItem<'number'>
  | TypedFormItem<'imageInput'>
  | TypedFormItem<'select'>
  | TypedFormItem<'date'>
  | TypedFormItem<'inputNumber'>
  | TypedFormItem<'radio'>
  | RenderedFormItem
) & {
  key?: never
  asKey: string
}

// 联合所有类型的表单项
export type FormItemSet<Key extends string = string> =
  | KeyedFormItem<Key>
  | AsKeyedFormItem

export interface Options {
  form?: Record<string, any>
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
  /**
   * 是否使用备用字段
   * 如果是备用则自动放进展开后的drawer中
   */
  spare?: boolean
  /**
   * 是否直接在外面展示已保存的表单筛选项
   */
  showFilter?: boolean
}

interface FormItemProp {
  itemKey?: string
  prop?: string
}

/**
 * hook风格获取ElFormItem
 */
export default function useFormItem<Key extends string>(
  model: FormItemSet<Key>[],
  options: Options = {}
) {
  const modelRef = ref(model)
  const dOpts: Options = {
    showFilter: true
  }
  Object.assign(options, dOpts)
  const modelForm = reactive<ModelFormType<Key>>({
    ...getDefaultValue(),
    ...(options.form ?? {})
  })

  const { save, apply, SaveComponent } = useSave({
    id: options.id,
    modelForm,
    showFilter: options.showFilter
  })

  const filterModel = <T extends FormItemType>(type: T) => {
    const items = modelRef.value as FormItemSet<Key>[]
    return items.filter((i) => {
      return i.type === type && !!i.key
    }) as Array<FormItemSet<Key> & { type: T; key: Key }>
  }

  if (options.syncQuery) {
    const selects = filterModel('select')
    const dates = filterModel('date')

    useSyncQueryParams(modelForm, {
      customSetterGetter: {
        ...selects.reduce(
          (acc, cur) => {
            if (!cur.key) return acc
            const props = unref(cur.props) as SelectPropsType | undefined
            return {
              ...acc,
              [cur.key]: {
                set: (val: string) => {
                  return props?.multiple
                    ? val.split(',').map((i) => formatSelectOptionNumber(i))
                    : formatSelectOptionNumber(val)
                },
                get: (val: any) => {
                  return props?.multiple ? val.join(',') : val
                }
              }
            }
          },
          {} as Record<string, CustomSetterGetter>
        ),
        ...dates.reduce(
          (acc, cur) => {
            if (!cur.key) return acc
            return {
              ...acc,
              [cur.key]: 'date' as const
            }
          },
          {} as Record<string, CustomSetterGetter>
        ),
        ...(options?.customSetterGetter ?? {})
      }
    })
  }

  function getDefaultValue(): ModelFormType<Key> {
    const defaultValue: Partial<Record<FormItemType, any>> = {
      inputNumber: 0
    }
    const keys: Key[] = []
    const items: FormItemSet<Key>[] = modelRef.value as any
    for (const m of items) {
      if (m.key) {
        keys.push(m.key as Key)
      }
    }
    const ret = {} as ModelFormType<Key>

    // 如果启用了缓存，尝试从localStorage读取
    if (options.cache?.key) {
      const cached = localStorage.getItem(options.cache.key)
      if (cached) {
        try {
          const parsed = JSON.parse(cached)
          // 验证缓存的数据结构
          if (parsed && typeof parsed === 'object') {
            return parsed as ModelFormType<Key>
          }
        } catch (e) {
          console.warn('Failed to parse cached form data:', e)
        }
      }
    }

    const itemMap = new Map(items.map((item) => [item.key, item]))

    for (const key of keys) {
      const target = itemMap.get(key)
      if (!target) continue
      if (!isNil(target.value)) {
        ret[key] = target.value
      } else {
        const typeValue =
          target.type && Reflect.has(defaultValue, target.type)
            ? defaultValue[target.type]
            : null
        ret[key] = typeValue
      }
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
      const itemKey = item.key || item.asKey
      if (item.rules && itemKey) {
        rulesObj[itemKey] = item.rules
      }
    }
    return rulesObj
  })

  const formProps = computed(() => ({
    rules
  }))

  const getFormProps = () => ({
    rules: rules.value,
    model: modelForm
  })

  const formItemVNodes = computed<VNode[]>(() => {
    const items = modelRef.value as FormItemSet<Key>[]
    return items.map((item) => getFormItemVNode(item))
  })

  function getFormItemVNode(props: FormItemSet<Key>) {
    const { type, key, asKey, label, render, props: innerProps } = props
    // 处理没有 key 的情况
    if (!key && !asKey) {
      console.warn('FormItem must have either key or asKey')
      return h('div')
    }

    const itemKey = key ?? asKey!
    const unwrappedProps = innerProps ? unwrapperObjectRefs(innerProps) : {}

    const Control = ((type) => {
      switch (type) {
        case 'string':
        case 'number':
          return ElInput
        case 'imageInput':
          return InputImage(props as any, modelForm as any)
        case 'select':
          return SelectItem(props as any, modelForm as any)
        case 'date':
          return ElDatePicker
        case 'inputNumber':
          return ElInputNumber
        case 'radio':
          return RadioItem(props as any, modelForm as any)
        default:
          return ElInput
      }
    })(type)

    let comp: (modelForm: ModelFormType<Key>) => VNode

    const defaultProps = (modelForm: ModelFormType<Key>) => {
      const baseProps: Record<string, any> = {
        modelValue: key ? modelForm[key] : undefined,
        'onUpdate:modelValue': (value: any) => {
          if (!key) return
          if (type === 'date') {
            const dateProps = unwrappedProps as DateProps
            if (dateProps?.type === 'datetimerange') {
              if (value) {
                console.log(value, 'value')
                modelForm[key] = value.map((val: any, index: number) => {
                  let str = dayjs(val).format('YYYY-MM-D HH:mm:ss')
                  if (index == 1 && str.includes(' 00:00:00')) {
                    str = str.replace(' 00:00:00', ' 23:59:59')
                  }

                  return str
                })
              } else {
                modelForm[key] = null
              }
            } else {
              modelForm[key] = value ?? null
            }
          } else {
            modelForm[key] = value
          }
        }
      }

      // 只有特定类型才有 placeholder
      if (
        !type ||
        ['string', 'number', 'imageInput', 'select', 'inputNumber'].includes(
          type
        )
      ) {
        const inputProps = unwrappedProps as
          | StringProps
          | SelectPropsType
          | InputNumberPropsType
        baseProps.placeholder =
          inputProps?.placeholder ??
          `请${type === 'select' ? '选择' : '输入'}${label}`
      }

      // 只有 date 类型才有 defaultTime
      if (type === 'date') {
        Object.assign(baseProps, {
          'start-placeholder': '开始时间',
          'end-placeholder': '结束时间'
        })
      }

      return baseProps
    }

    const Component = (modelForm: ModelFormType<Key>) =>
      h(Control as any, {
        style: { '--el-date-editor-width': '100%' },
        ...defaultProps(modelForm),
        ...unwrappedProps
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
        label: label ?? '　',
        prop: itemKey,
        class: clsx(options.compact && '!mb-[2px]')
      },
      () => comp(modelForm as ModelFormType<Key>)
    )
  }

  function getFormItemDefinedKey(props: FormItemProp) {
    const key = ['prop', 'itemKey'].find((key) => props[key])
    return key
  }

  function formItem(props: FormItemProp) {
    const key = getFormItemDefinedKey(props)
    const Component = formItemVNodes.value.find(
      (VNode) => VNode.props[key] === props[key]
    )
    return Component
  }

  function getAllFormItems() {
    return function (
      props: HTMLAttributes &
        Partial<FormItemProps> & {
          includes?: string | string[]
          excludes?: string | string[]
        }
    ) {
      const { includes, excludes } = props
      const items = includes
        ? getIncludeItems(includes)
        : excludes
        ? getExcludeItems(excludes)
        : formItemVNodes.value
      return items.map((item) => h(item, props))
    }
  }

  function getIncludeItems(includes: string | string[]) {
    const includesList =
      typeof includes === 'string' ? includes.split(',') : includes
    return formItemVNodes.value.filter((item) =>
      includesList.includes(item.props.prop)
    )
  }

  function getExcludeItems(excludes: string | string[]) {
    const excludesList =
      typeof excludes === 'string' ? excludes.split(',') : excludes
    return formItemVNodes.value.filter(
      (item) => !excludesList.includes(item.props.prop)
    )
  }

  return {
    model,
    modelForm,
    formProps,
    getModelForm: () => clone(modelForm),
    formItem,
    formItems: getAllFormItems(),
    reset,
    getFormProps,
    save,
    apply,
    SaveComponent,
    getFormItemVNode
  }
}

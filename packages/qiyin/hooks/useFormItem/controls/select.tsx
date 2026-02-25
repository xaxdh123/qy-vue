import { ElOption, ElRadio, ElRadioGroup, ElSelect } from 'element-plus'
import { formatSelectOptionNumber } from '../utils'
import { FormItemSet, ModelFormType } from '../useFormItem'
import { isRef, unref } from 'vue'

export function SelectItem(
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
          ? options.value.map((opt) => {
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
import { ElRadio, ElRadioGroup } from 'element-plus'
import { formatSelectOptionNumber } from '../utils'
import { FormItemSet, ModelFormType } from '../useFormItem'

export function RadioItem(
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

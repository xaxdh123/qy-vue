import type { FormItemSet } from '@qiyin/hooks/useFormItem'
import type { ComputedRef, MaybeRefOrGetter } from 'vue'

type MaybeRefOrGetterOrComputed<T> = MaybeRefOrGetter<T> | ComputedRef<T>

export function defineFormModel(
  formModel: MaybeRefOrGetterOrComputed<FormItemSet[]>
) {
  return formModel
}

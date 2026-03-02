import { ElRadio, ElRadioGroup } from 'element-plus'
import { formatSelectOptionNumber } from '../utils'
import { FormItemSet, ModelFormType } from '../useFormItem'
import { parseRemarkText } from '@qiyin/components/remarkImage'
import InputWithImage from '@qiyin/components/remarkImage/index.vue'
import { get, set } from 'lodash-es'


export function InputImage(
  props: FormItemSet<string>,
  modelForm: ModelFormType<string>
) {
  const { text, imageUrl } = parseRemarkText(get(modelForm, props.key))
  return (
    <InputWithImage
      {...props}
      defaultValue={text}
      defaultImage={imageUrl}
      onChange={(data) => {
        set(modelForm, props.key, data)
      }}
    ></InputWithImage>
  )
}

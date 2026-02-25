<template>
  <qy-dialog
    title="填写切纸信息"
    width="800px"
    :model-value="open"
    @cancel="open = false"
    @confirm="
      async () => {
        const valid = await innerFormRef.validate()
        if (!valid) return
        emit('confirm', modelForm)
        open = false
      }
    "
  >
    <FormContent></FormContent>
  </qy-dialog>
</template>
<script setup lang="jsx">
import { RequestAPI } from '@/api/__generated__'
import { useFormItem } from '@qiyin/hooks'
import to from 'await-to-js'
import {
  ElDescriptions,
  ElDescriptionsItem,
  ElForm,
  ElRadioGroup,
  ElSkeleton
} from 'element-plus'
import { isNil } from 'lodash-es'
import { defineComponent } from 'vue'

const open = defineModel({ default: true })
const emit = defineEmits(['confirm'])
const props = defineProps({
  row: {
    type: Object,
    default: () => ({})
  },
  typeset: {
    type: Object,
    default: null
  }
})

const initLoading = ref(true)
const radioSelect = ref()
const innerFormRef = ref()
const data = ref({ data: [] })

init()

async function init() {
  initLoading.value = true
  const match = props.row?.sourceRemark?.match(
    /【卷筒宽幅:([\u4e00-\u9fa5]{1})([\d]+)】/
  )
  if (props.row?.sourceLength && props.row?.sourceWidth) {
    const [err, res] = await to(
      RequestAPI.getRepositoryBySku({
        skuList: [props.row.sourceCode],
        specLength: props.row.sourceLength,
        specWidth: props.row.sourceWidth,
        isLength: isNil(match) ? null : match[1] === '长' ? 1 : 0
      })
    )

    if (!err) {
      res.data ??= []
      data.value = res
    }
  } else {
    data.value.data = []
  }

  initLoading.value = false
}

const { formItems, modelForm, getFormProps } = useFormItem([
  {
    label: '买纸规格(长)',
    key: 'pagerLength',
    rules: [
      {
        required: true,
        trigger: 'change',
        message: '请填写买纸规格(长)'
      }
    ]
  },
  {
    label: '买纸规格(宽)',
    key: 'pagerWidth',
    rules: [
      {
        required: true,
        trigger: 'change',
        message: '请填写买纸规格(宽)'
      }
    ]
  },
  {
    label: '补料数量',
    key: 'pagerCount',
    rules: [
      {
        required: true,
        trigger: 'change',
        message: '请填写补料数量'
      }
    ]
  },
  {
    label: '纸张开数',
    key: 'pagerCutCount',
    rules: [
      {
        required: true,
        trigger: 'change',
        message: '请填写纸张开数'
      }
    ]
  },
  {
    label: '库存',
    key: 'huowei'
  },
  {
    label: '地址',
    key: 'dizhi'
  },
  {
    label: '剩余数量',
    key: 'sourceCount'
  },
  {
    label: '供应商',
    key: 'gongyingshang'
  }
])

const FormContent = defineComponent(() => {
  return () => {
    return (
      <div>
        {initLoading.value ? (
          <ElSkeleton animated rows={12}></ElSkeleton>
        ) : (
          <div>
            {props.typeset && (
              <ElDescriptions class="margin-top" column={2} border>
                <ElDescriptionsItem label="材料名称">
                  {props.row.sourceName}
                </ElDescriptionsItem>
                <ElDescriptionsItem label="需求数量">
                  {props.row.sourceNeedCount}
                </ElDescriptionsItem>
                <ElDescriptionsItem label="大版号">
                  {props.typeset.typesetNo}
                </ElDescriptionsItem>
                <ElDescriptionsItem label="尺寸[长 X 宽]">
                  {(props.typeset.length ?? '?') +
                    ' x ' +
                    (props.typeset.width ?? '?')}
                </ElDescriptionsItem>
                {/* <ElDescriptionsItem label="尺寸(宽)">
                    {props.typeset.width}
                  </ElDescriptionsItem> */}
                <ElDescriptionsItem label="部件拼数" span={2}>
                  {props.typeset.typesettingWidgetList.map((i) => {
                    return (
                      <div>
                        {i.typesettingWidgetName}:{i.widgetCountEachTypesetting}
                        拼
                      </div>
                    )
                  })}
                </ElDescriptionsItem>
                <ElDescriptionsItem label="文件名" span={2}>
                  {props.typeset.typesettingNewFileList.map((i) => {
                    return <div>{i.fileName}</div>
                  })}
                </ElDescriptionsItem>
                <ElDescriptionsItem label="备注" span={2}>
                  {props.typeset.remark}
                </ElDescriptionsItem>
              </ElDescriptions>
            )}

            <div class="my-2">
              {data.value.data.length ? (
                <ElRadioGroup
                  v-model={radioSelect.value}
                  class="grid grid-cols-5 gap-y-2"
                  onChange={(val) => {
                    val = data.value.data.find(
                      (i) => i.factorySpecificationCode === val
                    )

                    if (val.specLength) {
                      modelForm.pagerLength = val.specLength
                      modelForm.pagerWidth = val.specWidth
                      modelForm.pagerCutCount = Math.max(
                        ...val.specificationChildList.map((i) => i.specCutNum)
                      )
                    } else {
                      const match = props.row.sourceRemark?.match(
                        /【卷筒宽幅:([\u4e00-\u9fa5]{1})([\d]+)】/
                      )

                      let isLength
                      if (match) {
                        isLength = match[1] === '横'
                      } else {
                        isLength =
                          val.specWidth % props.row.sourceLength <
                          val.specWidth % props.row.sourceWidth
                      }

                      if (isLength) {
                        modelForm.pagerLength = props.row.sourceWidth
                        modelForm.pagerWidth = val.specWidth
                        modelForm.pagerCutCount = props.row.sourceLength
                          ? Math.floor(val.specWidth / props.row.sourceLength)
                          : null
                      } else {
                        modelForm.pagerLength = props.row.sourceLength
                        modelForm.pagerWidth = val.specWidth
                        modelForm.pagerCutCount = props.row.sourceWidth
                          ? Math.floor(val.specWidth / props.row.sourceWidth)
                          : null
                      }
                    }

                    modelForm.pagerCount = modelForm.pagerCutCount
                      ? Math.ceil(
                          props.row.sourceNeedCount / modelForm.pagerCutCount
                        )
                      : null
                  }}
                >
                  {data.value.data.map((i) => (
                    <ElRadio border label={i.factorySpecificationCode}>
                      {i.factorySpecificationName}
                    </ElRadio>
                  ))}
                </ElRadioGroup>
              ) : (
                <el-empty descriptions=""></el-empty>
              )}
            </div>
            <ElForm
              ref={(el) => (innerFormRef.value = el)}
              {...getFormProps()}
              label-width={120}
              class="mt-2 grid grid-cols-2 gap-x-2"
              labelPosition="top"
            >
              <formItems />
            </ElForm>
          </div>
        )}
      </div>
    )
  }
})
</script>

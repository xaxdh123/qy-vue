import {
  ElButton,
  ElMessage,
  ElSelect,
  ElInput,
  ElOption,
  ElButtonGroup
} from 'element-plus'
// @ts-ignore
import QyDialog from '@qiyin/components/qyDialog'
import { clone } from 'lodash-es'
import { h, Ref, ref } from 'vue'
import { useCreateInstance } from '..'

/**
 * 表单保存和应用的 hook
 */
export default function useSave(options: {
  /**
   * 唯一id，用于在localStorage中存储表单状态
   */
  id?: string
  /**
   * 表单数据
   */
  modelForm: Record<string, any>
}) {
  const { id, modelForm } = options
  const createInstance = useCreateInstance()
  /**
   * 保存表单状态按钮
   */
  function save(buttonProps: Record<string, any> = {}) {
    if (!id) {
      return console.error('[useSave]id不能为空')
    }
    const opts = JSON.parse(
      localStorage.getItem('use-form-item-cache-' + id) ?? '[]'
    )
    return h(
      ElButton,
      {
        onClick: () => {
          createInstance((destroy) => {
            const conditionName = ref('')
            return (
              <QyDialog
                title="保存表单"
                width="400"
                onCancel={() => destroy()}
                onConfirm={() => {
                  if (!conditionName.value) {
                    ElMessage.error('请输入条件名称')
                    return
                  }

                  const formData = JSON.stringify(clone(modelForm))
                  opts.push({
                    name: conditionName.value,
                    data: formData
                  })
                  localStorage.setItem(
                    'use-form-item-cache-' + id,
                    JSON.stringify(opts)
                  )
                  ElMessage.success('表单状态已保存')
                  destroy()
                }}
              >
                <ElInput
                  v-model={conditionName.value}
                  placeholder="请输入条件名称"
                ></ElInput>
              </QyDialog>
            )
          })
        },
        ...buttonProps
      },
      () => (
        <div
          class="icon-[material-symbols--save]"
          role="img"
          aria-hidden="true"
        ></div>
      )
    )
  }

  /**
   * 应用表单状态按钮
   */
  function apply(buttonProps: Record<string, any> = {}) {
    if (!id) {
      return console.error('[useSave]id不能为空')
    }
    return h(
      ElButton,
      {
        onClick: () => {
          createInstance((destroy) => {
            const opts = ref(
              JSON.parse(
                localStorage.getItem('use-form-item-cache-' + id) ?? '[]'
              )
            ) as Ref<any[]>
            if (opts.value.length === 0) {
              ElMessage.warning('没有保存的表单状态')
              destroy()
              return
            }

            const selectedItem = ref('')

            return (
              <QyDialog
                title="应用表单状态"
                width="500"
                onCancel={() => destroy()}
                onConfirm={() => {}}
              >
                <div class="flex flex-col gap-4">
                  <ElSelect
                    v-model={selectedItem.value}
                    placeholder="选择要应用的表单状态"
                    style={{ width: '100%' }}
                    onChange={() => {
                      const selected = opts.value.find(
                        (item) => item.name === selectedItem.value
                      )
                      if (selected) {
                        try {
                          const formData = JSON.parse(selected.data)
                          Object.keys(formData).forEach((key) => {
                            if (key in modelForm) {
                              modelForm[key] = formData[key]
                            }
                          })
                          destroy()
                        } catch (e) {
                          console.error('解析表单数据失败', e)
                          ElMessage.error('应用表单状态失败')
                        }
                      }
                    }}
                  >
                    {opts.value.map((item) => (
                      <ElOption
                        key={item.name}
                        label={item.name}
                        value={item.name}
                      >
                        <div class="flex justify-between">
                          <span>{item.name}</span>{' '}
                          <ElButton
                            type="danger"
                            text
                            onClick={(e) => {
                              e.stopPropagation()
                              const newOpts = opts.value.filter(
                                (i) => i.name !== item.name
                              )
                              localStorage.setItem(
                                'use-form-item-cache-' + id,
                                JSON.stringify(newOpts)
                              )
                              opts.value = newOpts
                              ElMessage.success('删除成功')
                            }}
                          >
                            删除
                          </ElButton>
                        </div>
                      </ElOption>
                    ))}
                  </ElSelect>
                </div>
              </QyDialog>
            )
          })
        },
        ...buttonProps
      },
      () => (
        <div
          class="icon-[material-symbols--settings-backup-restore]"
          role="img"
          aria-hidden="true"
        ></div>
      )
    )
  }

  /**
   * 保存和应用按钮组
   */
  function SaveComponent() {
    return (
      <ElButtonGroup>
        <save></save>
        <apply></apply>
      </ElButtonGroup>
    )
  }

  return {
    save,
    apply,
    SaveComponent
  }
}

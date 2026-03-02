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
import { defineComponent, h, Ref, ref, defineEmits } from 'vue'
import { useCreateInstance } from '..'
import type { Options } from './useFormItem'

/**
 * 表单保存和应用的 hook
 */

type UseSaveOptions = Pick<Options, 'id' | 'showFilter'> & {
  modelForm: Record<string, any>
}
export default function useSave(options: UseSaveOptions) {
  const { id, modelForm, showFilter } = options
  const createInstance = useCreateInstance()
  const opts = ref([])
  _getOptions()
  /**
   * 保存表单状态按钮
   */
  function save(buttonProps: Record<string, any> = {}) {
    if (!id) {
      return console.error('[useSave]id不能为空')
    }
    return h(
      ElButton,
      {
        title: '保存表单数据',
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
                  opts.value.push({
                    name: conditionName.value,
                    data: formData
                  })
                  localStorage.setItem(
                    'use-form-item-cache-' + id,
                    JSON.stringify(opts.value)
                  )
                  ElMessage.success('表单状态已保存')
                  _getOptions()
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
        title: '应用表单状态',
        onClick: () => {
          createInstance((destroy) => {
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
                        _selectOption(selected)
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

  function FilterPresets({ onSelect }) {
    return (
      <div class="flex gap-1 ml-2">
        {opts.value.map((opt) => {
          return (
            <div
              class="text-xs h-[24px] border border-solid border-blue-600 bg-blue-50 text-blue-600 flex items-center px-2 hover:cursor-pointer hover:shadow"
              onClick={() => {
                _selectOption(opt, onSelect)
              }}
            >
              {opt.name}
            </div>
          )
        })}
      </div>
    )
  }

  function _selectOption(opt, cb?) {
    try {
      const formData = JSON.parse(opt.data)
      Object.keys(formData).forEach((key) => {
        if (key in modelForm) {
          modelForm[key] = formData[key]
        }
      })
      cb?.()
    } catch (e) {
      console.error('解析表单数据失败', e)
      ElMessage.error('应用表单状态失败')
    }
  }

  function _getOptions() {
    opts.value = JSON.parse(
      localStorage.getItem('use-form-item-cache-' + id) ?? '[]'
    )
  }

  /**
   * 保存和应用按钮组
   */
  const SaveComponent = defineComponent(
    (props) => {
      return () => (
        <div class="inline-flex ml-2">
          <ElButtonGroup>
            <save></save>
            <apply></apply>
          </ElButtonGroup>
          {showFilter && (
            <FilterPresets onSelect={() => props.onSelect?.()}></FilterPresets>
          )}
        </div>
      )
    },
    {
      props: {
        onSelect: Function
      }
    }
  )

  return {
    save,
    apply,
    SaveComponent
  }
}

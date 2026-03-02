import type { ColumnProps, ElementPropsType, ColumnOptions } from './index'
import useCol, { getColSetup, unSettableColTypes } from './index'
import {
  defineComponent,
  h,
  nextTick,
  ref,
  unref,
  type Ref,
  type VNode
} from 'vue'
import ImageRender from './render/imageRender.vue'
//@ts-ignore
import ProfileRender from './render/profileRender'
import EditRender from './render/editRender.vue'
import EditSelect from './render/editSelectRender.vue'
import EditDate from './render/editDate.vue'
import menuRender from './render/menu.vue'
import EditAutocomplete from './render/editAutocompleteRender.vue'
import setup from './render/setup.vue'
import { get } from 'lodash-es'
import { useTimeoutFn, useElementBounding } from '@vueuse/core'
import { copy, isEmpty } from '@qiyin/utils'
import { useCreateInstance } from '..'
import { useMessage } from '../'
import { ElTableColumn } from 'element-plus'
import EditCheckbox from './render/editCheckbox.vue'

export type Context = {
  commonProps: ColumnProps & ColumnOptions
  colsId: string | number
  cols: Ref<ColumnProps[]>
  msg: (...args: any) => any
  updateCols: (cols: ColumnProps[]) => void
}

abstract class ColCombineSlot {
  constructor(public context: Context) {}

  abstract getSlot(
    slots,
    cols: ColumnProps
  ): {
    default: (props: ElementPropsType) => VNode
  }
}

export class Slot {
  col: ColumnProps
  context: Context

  constructor(col, context) {
    this.col = col
    this.context = context
  }

  private slotRender({
    col,
    props
  }: {
    col: ColumnProps
    props: ElementPropsType
  }) {
    return col.render(h, props)
  }

  public getSlotRender() {
    const { col, context } = this
    const renderProps = (props) => {
      return {
        col,
        props
      }
    }
    let slots
    if (col.group) {
      slots = {
        default: (props: ElementPropsType) => {
          const { cols } = useCol(col.group, {
            ...this.context.commonProps,
            id: null
          })
          return h(cols)
        }
      }
    } else {
      if (col.render) {
        slots = {
          default: (props: ElementPropsType) => {
            return this.slotRender(renderProps(props))
          }
        }
      } else {
        if (Reflect.has(col, 'type') && col.type !== 'default') {
          if (col.type === 'image') {
            slots = {
              default: (props: ElementPropsType) => {
                return h(
                  'div',
                  { class: 'flex space-x-1' },
                  h(ImageRender, renderProps(props))
                )
              }
            }
          }
          if (col.type === 'profile') {
            slots = {
              default: (props: ElementPropsType) => {
                return h(ProfileRender, renderProps(props))
              }
            }
          }
          if (col.type === 'edit-input') {
            slots = {
              default: (props: ElementPropsType) => {
                return h(EditRender, renderProps(props))
              }
            }
          }
          if (col.type === 'edit-select') {
            slots = {
              default: (props: ElementPropsType) => {
                return h(EditSelect, renderProps(props))
              }
            }
          }
          if (col.type === 'edit-checkbox') {
            slots = {
              default: (props: ElementPropsType) => {
                return h(EditCheckbox, renderProps(props))
              }
            }
          }
          if (col.type === 'edit-date') {
            slots = {
              default: (props: ElementPropsType) => {
                return h(EditDate, renderProps(props))
              }
            }
          }
          if (col.type === 'edit-autocomplete') {
            slots = {
              default: (props: ElementPropsType) => {
                return h(EditAutocomplete, renderProps(props))
              }
            }
          }
          if (col.type === 'menu' || col.type === 'menu-horizontal') {
            slots = {
              default: (props: ElementPropsType) => {
                return h(menuRender, renderProps(props))
              }
            }
          }
          if (col.type === 'setup') {
            slots = {
              header: (props: ElementPropsType) => {
                return h(setup, {
                  ...renderProps(props),
                  cols: context.cols.value,
                  colsId: context.colsId,
                  onSetup: (cols, setCache) => {
                    const { cols: contextCols } = context
                    context.updateCols(
                      getColSetup(contextCols.value, cols, context.colsId, {
                        setCache
                      })
                    )
                  }
                })
              },
              default: (props: ElementPropsType) => {
                return <div class="text-center">{props.$index + 1}</div>
              }
            }
          }
        }
      }
    }

    const slotsList: ColCombineSlot[] = [new DefaultSlot(context)]
    if (col.copy) slotsList.push(new CopySlot(context))

    slotsList.forEach(
      (slotProcessor) => (slots = slotProcessor.getSlot(slots, col))
    )

    return slots
  }
}

class CopySlot extends ColCombineSlot {
  constructor(context) {
    super(context)
  }

  public getSlot(slots, col) {
    const slotsRef = ref()
    const { msg } = this.context
    const CopyBtn = (props: ElementPropsType) => {
      const Copy = defineComponent(
        (props) => {
          const copied = ref(false)
          const copyBtnRef = ref()
          const { start } = useTimeoutFn(
            (destroy: Function) => {
              copied.value = false
              destroy()
            },
            1000,
            { immediate: false }
          )

          return () =>
            h(
              'div',
              {
                ref: (el) => (copyBtnRef.value = el),
                class:
                  'qiyinCol__combineSlot w-[12px] h-[12px] rounded bg-white p-[10px] flex items-center jusify-center absolute right-0',
                style: {
                  top: '50%',
                  transform: 'translateY(-50%)'
                }
              },
              copied.value
                ? h('span', {
                    class:
                      'icon-[clarity--success-line] absolute right-[0.2rem] text-green-600',
                    role: 'img',
                    title: '复制成功',
                    'aria-hidden': true
                  })
                : h('span', {
                    class:
                      'icon-[bi--copy] absolute right-[0.2rem] hover:text-primary cursor-pointer',
                    role: 'img',
                    title: '复制',
                    'aria-hidden': true,
                    onClick(e) {
                      const value = get(props.row, col.prop)
                      copy(
                        typeof value === 'string' || typeof value === 'number'
                          ? value
                          : slotsRef.value?.innerText
                      )
                      const { destroy } = msg(e.target, '复制成功')
                      copied.value = true
                      // @ts-ignore
                      start(destroy)
                    }
                  })
            )
        },
        { props: ['row'] }
      )
      return <Copy row={props.row} />
    }
    return {
      default(props: ElementPropsType) {
        const DefaultSlot = slots.default(props)
        return (
          <div>
            <DefaultSlot ref={(el) => (slotsRef.value = el)} />
            <CopyBtn {...props} />
          </div>
        )
      }
    }
  }
}

class DefaultSlot extends ColCombineSlot {
  constructor(context) {
    super(context)
  }

  private _formatter(_row, _col, _index, qyCol) {
    const cellValue = get(_row, _col.property)
    const formatted = qyCol.formatter(_row, _col, cellValue, _index)
    if (isEmpty(formatted)) return this.context.commonProps.defaultValue ?? ''
    return formatted
  }

  public getSlot(slots, col: ColumnProps) {
    if (unSettableColTypes.includes(col.type)) {
      return slots
    }
    if (col.formatter && !col.type) {
      return {
        default: (props) => {
          return this._formatter(props.row, props.column, props.$index, col)
        }
      }
    }
    if (!slots) {
      return {
        default(props: ElementPropsType) {
          return <span>{get(props.row, col.prop)}</span>
        }
      }
    }

    return slots
  }
}

<template>
  <span
    class="flex flex-col px-2 select-none craft-item-container pc:w-[155px] pc:min-w-[155px] mobile2XL:min-w-[80px] mobile2XL:w-[80px] mobile:w-[77px] mobile:min-w-[77px]"
    :class="[
      isDisable && 'py-0',
      !!props.regularAttrs.length && 'bg-white ',
      (props.disabled || props.craftVo.curStatus === -1) &&
        'bg-gray-100 rounded-md px-1',
      isSelect ? 'select-craft rounded-md' : 'not-select',
      'bg-white border-solid border-[1px] border-gray-200 rounded-md'
    ]"
    ref="craftItemRef"
  >
    <div class="flex items-center">
      <div class="flex">
        <div>
          <el-popover
            :key="popoverKey"
            width="auto"
            trigger="click"
            :visible="isOpen"
            :hide-after="0"
            @before-enter="handleBeforeEnter"
            :popper-options="{
              boundariesElement: 'viewport',
              removeOnDestroy: true
            }"
            :aria-label="`工艺名称:${props.craftVo.effectCraftName}`"
            ref="popoverRef"
            :popper-class="[
              isOpen ? 'opened-popover' : null,
              'border-solid border-[1px] border-gray-400 product-preview product-container overflow-hidden'
            ]"
            :popper-style="{
              border: '1px solid #CDD0D6',
              backgroundColor: '#FAFAFA',
              minWidth: '170px',
              maxWidth: '50%',
              width: hasOwnAttr ? '' : '170px',
              minHeight: '100px',
              maxHeight: '300px',
              overflow: 'auto',
              padding: '15px'
            }"
            :data-popover-id="popoverRefId"
            v-if="isSelect"
          >
            <template #reference>
              <!-- 选择框 及 工艺名称 -->
              <input-checkbox
                :is-multi="props.isMulti"
                v-model="isSelect"
                :disabled="isDisable"
                @label-click="handleLabelClick"
                @button-click="handleButtonClick"
                @blank-click="handleLabelClick"
                @handle-check="handleButtonClick"
                @dblclick="handelDblClick"
                :label="selectValue"
                class="!min-h-[28px] h-[28px]"
                :class="{
                  'select-component': isOpen
                }"
                :customCheckClass="'pc:w-[140px] mobile2XL:w-[65px] mobile:w-[60px] overflow-hidden'"
              >
              </input-checkbox>
            </template>
            <template #default>
              <!-- <div class="flex justify-end mt-[-12px]">
                <span
                  class="icon-[icon-park-outline--close] text-sm hover:text-[#0240c7] cursor-pointer"
                  role="img"
                  aria-hidden="true"
                  @click="closePopover"
                ></span>
              </div> -->
              <div class="relative flex mb-1.5" v-if="hasOwnAttr">
                <input-text
                  ref="remarkRef"
                  placeholder="备注/粘贴图片上传"
                  label="备注"
                  type="textarea"
                  autosize
                  size="small"
                  class="w-full"
                  :readonly
                  :value="remark"
                  :formatter="remarkFormatter"
                  :parser="remarkParser"
                  @change="handleRemarkChange"
                  @paste-image="handlePasteImage"
                />
                <el-popover
                  placement="top-start"
                  :width="400"
                  trigger="hover"
                  :disabled="!remarkImg"
                >
                  <template #reference>
                    <el-upload
                      :disabled="imgUploading"
                      class="text-gray-500 cursor-pointer hover:text-blue-500 transition-color flex justify-center items-center absolute top-1 right-1"
                      :show-file-list="false"
                      :http-request="(opts) => uploadImage(opts)"
                    >
                      <span
                        v-if="imgUploading"
                        class="icon-[line-md--loading-twotone-loop]"
                        role="img"
                        aria-hidden="true"
                      ></span>
                      <div v-else-if="!remarkImg">
                        <span
                          title="上传图片"
                          class="icon-[ion--cloud-upload-outline]"
                          role="img"
                          aria-hidden="true"
                        ></span>
                      </div>
                      <div v-else>
                        <span
                          class="icon-[ph--images-thin]"
                          role="img"
                          aria-hidden="true"
                        ></span>
                      </div>
                    </el-upload>
                  </template>
                  <template #default>
                    <div class="p-2">
                      <img :src="remarkImg" class="w-full" />
                      <div class="bg-gray-100 px-4 py-2 rounded">
                        <div class="flex justify-between items-center">
                          <span class="text-gray-500 text-xs"
                            >再次点击按钮修改图片</span
                          >
                          <el-button
                            link
                            size="small"
                            type="danger"
                            @click="deleteImage"
                            >删除图片</el-button
                          >
                        </div>
                      </div>
                    </div>
                  </template>
                </el-popover>
              </div>
              <div
                class="leading-none text-sm flex flex-col"
                v-click-outside="handleAfterLeave"
              >
                <!-- 表单内容 -->
                <div class="flex flex-wrap w-full">
                  <!-- 必填项 双开门礼盒有案例 -->
                  <div
                    v-if="props.craftVo.requiredAttrRel"
                    v-show="
                      getRegularAttr(props.craftVo.requiredAttrRel)?.isShow !==
                      0
                    "
                  >
                    <template v-if="isRequireAttrItemReady">
                      <from-attr-item
                        :attr-content="props.craftVo.requiredAttrRel"
                        :default-value="
                          getTargetAttr(
                            props.defaultValue,
                            props.craftVo.requiredAttrRel.attrCode,
                            'required_attr'
                          )
                        "
                        ref="attrInputRef"
                        :attr-item="
                          getTargetAttr(
                            props.craftItem,
                            props.craftVo.requiredAttrRel.attrCode,
                            'required_attr'
                          )
                        "
                        @input-change="handleInput"
                        size="small"
                      />
                    </template>
                  </div>

                  <!-- 工艺的属性列表  -->
                  <div
                    class="flex flex-col w-full"
                    v-if="
                      props.craftVo.proprietaryCraftAttrRels &&
                      props.craftVo.proprietaryCraftAttrRels.length
                    "
                  >
                    <div
                      v-for="attr in props.craftVo.proprietaryCraftAttrRels"
                      v-show="getRegularAttr(attr)?.isShow !== 0"
                      :key="attr.attrCode"
                      :class="[
                        (attr.attrKeyType === KEY_TYPE_ENUM.FROM_PRODUCT ||
                          attr.attrKeyType === KEY_TYPE_ENUM.FROM_ATTRS) &&
                        !!(attr.curStatus + 1)
                          ? ''
                          : 'craft-items'
                      ]"
                    >
                      <template v-if="isAttrItemReady(attr)">
                        <from-attr-item
                          :attr-content="attr"
                          :default-value="
                            getTargetAttr(
                              props.defaultValue,
                              attr.attrCode,
                              'own_attr'
                            )
                          "
                          ref="attrInputRef"
                          :attr-item="
                            getTargetAttr(
                              props.craftItem,
                              attr.attrCode,
                              'own_attr'
                            )
                          "
                          @input-change="handleInput"
                          size="small"
                          class="w-full mb-0.5"
                        />
                      </template>
                    </div>
                  </div>

                  <!-- 材质 -->
                  <div
                    class="flex"
                    v-if="
                      props.craftVo.materialCraftAttrRels &&
                      props.craftVo.materialCraftAttrRels.length
                    "
                  >
                    <div
                      v-for="attr in props.craftVo.materialCraftAttrRels"
                      class="mr-1"
                      v-show="getRegularAttr(attr)?.isShow !== 0"
                      :key="attr.attrCode"
                    >
                      <template v-if="isMaterialAttrItemReady(attr)">
                        <attr-input
                          :attr-content="attr"
                          :default-value="
                            getTargetAttr(
                              props.defaultValue,
                              attr.attrCode,
                              'mate_attr'
                            )
                          "
                          :attr-item="
                            getTargetAttr(
                              props.craftItem,
                              attr.attrCode,
                              'mate_attr'
                            )
                          "
                          @input-change="handleInput"
                          size="small"
                        />
                      </template>
                    </div>
                  </div>
                </div>

                <!-- 备注信息输入框 -->
                <div class="relative flex" v-if="!hasOwnAttr">
                  <input-text
                    ref="remarkRef"
                    placeholder="备注/粘贴图片上传"
                    label="备注"
                    type="textarea"
                    autosize
                    size="small"
                    class="w-full"
                    :value="remark"
                    :readonly
                    :formatter="remarkFormatter"
                    :parser="remarkParser"
                    @change="handleRemarkChange"
                    @paste-image="handlePasteImage"
                  />
                  <el-popover
                    placement="top-start"
                    :width="400"
                    trigger="hover"
                    :disabled="!remarkImg"
                  >
                    <template #reference>
                      <el-upload
                        :disabled="imgUploading"
                        class="text-gray-500 cursor-pointer hover:text-blue-500 transition-color flex justify-center items-center absolute top-1 right-1"
                        :show-file-list="false"
                        :http-request="(opts) => uploadImage(opts)"
                      >
                        <span
                          v-if="imgUploading"
                          class="icon-[line-md--loading-twotone-loop]"
                          role="img"
                          aria-hidden="true"
                        ></span>
                        <div v-else-if="!remarkImg && !readonly">
                          <span
                            title="上传图片"
                            class="icon-[ion--cloud-upload-outline]"
                            role="img"
                            aria-hidden="true"
                          ></span>
                        </div>
                        <div v-else-if="remarkImg">
                          <span
                            class="icon-[ph--images-thin]"
                            role="img"
                            aria-hidden="true"
                          ></span>
                        </div>
                      </el-upload>
                    </template>
                    <template #default>
                      <div class="p-2">
                        <img :src="remarkImg" class="w-full" />
                        <div class="bg-gray-100 px-4 py-2 rounded">
                          <div class="flex justify-between items-center">
                            <span class="text-gray-500 text-xs"
                              >再次点击按钮修改图片</span
                            >
                            <el-button
                              link
                              size="small"
                              type="danger"
                              @click="deleteImage"
                              >删除图片</el-button
                            >
                          </div>
                        </div>
                      </div>
                    </template>
                  </el-popover>
                </div>
              </div>
            </template>
          </el-popover>
          <div v-else class="flex">
            <input-checkbox
              :is-multi="props.isMulti"
              v-model="isSelect"
              :disabled="isDisable"
              @label-click="handleLabelClick"
              @button-click="handleButtonClick"
              @blank-click="handleLabelClick"
              @handle-check="handleButtonClick"
              class="!min-h-[28px] h-[28px]"
              @dblclick="handelDblClick"
              :label="selectValue"
              :customCheckClass="'pc:w-[140px] mobile2XL:w-[65px] mobile:w-[60px] overflow-hidden'"
            >
            </input-checkbox>
          </div>
        </div>

        <!-- 放大镜图标 打开图片(不干胶现货里面有案例) -->
        <el-popover
          v-if="props.craftLimit?.image"
          placement="top-start"
          :width="300"
          trigger="click"
        >
          <template #reference>
            <span
              class="text-blue-600 cursor-pointer text-xs icon-[material-symbols--highlight-mouse-cursor] -mr-[4px] -ml-[4px] mobile:mr-[4px] mobile:-ml-[5px] mobile2XL:-mr-[25px] mobile2XL:ml-[-5px]"
              role="img"
              aria-hidden="true"
            ></span>
          </template>
          <template #default>
            <img class="w-full" :src="props.craftLimit.image" />
          </template>
        </el-popover>
      </div>
    </div>
  </span>
</template>

<script setup name="CraftItem">
import { ElMessage, ClickOutside as vClickOutside } from 'element-plus'
import { Edit, Close, Picture } from '@element-plus/icons-vue'
import inputText from '../components/controls/input-text'
import inputSelect from '../components/controls/input-select'
import InputCheckbox from '../components/controls/input-checkbox.vue'
import attrInput from '../components/attr-input'
import { useStore } from '../context'
import { getTargetAttr, getShortPath, formatAttrValueToString } from '../utils'
import fromForm from '../components/from'
import { nextTick, onMounted, unref, watch } from 'vue'
import useTrigger from '../useTrigger'
import to from 'await-to-js'
import {
  EMITTER_EVENTS,
  KEY_TYPE_ENUM,
  PARAMS_LABEL,
  productInjectSymbol
} from '../constants'
import usePopperMessage from '@qiyin/hooks/usePopperMessage'
import clsx from 'clsx'
import { request } from '@qiyin/utils'
import { cloneDeep } from 'lodash-es'
import FromAttrItem from '../components/from/craft-from/from-attr-item'

const props = defineProps({
  product: {
    type: Object,
    default: () => ({})
  },
  craftVo: {
    type: Object,
    default: () => ({})
  },
  craftLimit: {
    type: Object,
    default: null
  },
  isMulti: {
    type: Boolean,
    default: true
  },
  groupSelectCrafts: {
    type: Array,
    default: () => []
  },
  craftItem: {
    type: Object,
    default: null
  },
  defaultValue: {
    type: Object,
    default: null
  },
  craftName: {
    type: String,
    default: ''
  },
  disabled: {
    type: Boolean,
    default: false
  },
  selectType: {
    type: String,
    default: 'horizontal'
  },
  regularAttrs: {
    type: Array,
    default: () => []
  },
  // 互斥信息
  mutexCrafts: {
    type: Array,
    default: () => []
  },
  opened: {
    type: Boolean,
    default: false
  }
})

const msg = usePopperMessage()

const {
  context: { regularAttr, isMobile, emitter, readonly }
} = useStore()

const shortPath = computed(() => {
  return props.craftItem ? getShortPath(props.craftItem).join('.') : void 0
})

const hover = ref(false)
const setRemark = ref(false)
const attrs = useAttrs()
const fromformRef = ref({})
const remarkRef = ref(null)
const remark = ref('')
const imgUploading = ref(false)
const remarkImg = ref()
const isOpen = ref(false)
const isSelect = ref(false)
const emit = defineEmits(['select-change', 'open-popover'])

const popoverRefId = `popover-${Math.random().toString(36).substr(2, 9)}`
const popoverRef = ref(null)
const craftItemRef = ref(null)
const originCraftItem = ref({})
const originCraftVo = ref({})
const popoverKey = ref(Date.now())
const selectValue = ref('')

onMounted(() => {
  emitter.on(EMITTER_EVENTS._PROPRIETARY_ATTR_INPUT_FOCUS, () => {
    isOpen.value = false
  })
})

useTrigger(() => {
  remark.value = ''
  remarkRef.value?.setValue?.('')
  remarkImg.value = ''
  emitter.emit(EMITTER_EVENTS.REMARK_CHANGE, '')
})

function updateSelectStatus() {
  // let hasValidSelectAttr = false
  // if (props.regularAttrs?.[0]?.isDisable === 0) {
  //   function checkSelectAttrList(node) {
  //     if (!node || node.attr_type !== KEY_TYPE_ENUM.FROM_ATTRS) return
  //     if (
  //       Array.isArray(node.select_attr_list) &&
  //       node.select_attr_list.length > 0
  //     ) {
  //       hasValidSelectAttr = true
  //       return
  //     }
  //     if (!node.select_attr_list || node.select_attr_list.length === 0) return
  //     node.select_attr_list.forEach((childNode) =>
  //       checkSelectAttrList(childNode)
  //     )
  //   }
  //   checkSelectAttrList(props.craftItem?.own_attr?.[0])
  // }

  // if (
  //   props.regularAttrs?.[0]?.isDisable === 0 &&
  //   !props.craftItem?.own_attr?.length
  // ) {
  //   isSelect.value = false
  //   return
  // }
  // console.log(props.craftVo.effectCraftName, props)

  const craftCodes = props.groupSelectCrafts.map(
    (craft) => craft.effectCraftCode
  )
  isSelect.value = craftCodes.includes(props.craftVo.effectCraftCode)
}

watch(
  () => [props.craftItem, props.groupSelectCrafts, props.regularAttrs],
  () => {
    updateSelectStatus()
  },
  { immediate: true }
)

// 修改工艺备注
emitter.on(EMITTER_EVENTS._SET_VALUE_REMARK, ({ attrPath, value }) => {
  if (shortPath.value !== attrPath) return
  handleRemarkChange(value)
})

function handleRemarkChange(val) {
  if (!props.craftItem) return
  props.craftItem.remark = val
  remark.value = val
  if (remark.value) {
    const match = props.craftItem.remark.match(/(\[url\:(.*)?\])(.*)/)
    if (match) {
      remarkImg.value = match[2]
    } else {
      remarkImg.value = ''
    }
  } else {
    remarkImg.value = ''
  }
  emitter.emit(EMITTER_EVENTS.REMARK_CHANGE, props.craftItem)
}

// 删除备注图片时
function deleteImage() {
  remarkImg.value = ''
  const match = props.craftItem.remark.match(/(\[url\:(.*)?\])(.*)/)
  if (match) props.craftItem.remark = match[3]
  props.craftItem.remark = props.craftItem.remark ? props.craftItem.remark : ''
  // emit('change', remark.value)
  emitter.emit(EMITTER_EVENTS.REMARK_CHANGE, props.craftItem)
}

const setSelectValue = async () => {
  await nextTick(() => {
    // let arr = getCraftItemValue(props.craftItem)

    let strList = formatAttrValueToString(props.craftItem)
    function flattenData(obj, path = []) {
      const result = []

      for (const key in obj) {
        const value = obj[key]

        // 如果没有key或value，跳过
        if (
          props.regularAttrs[0]?.isDisable === 1 &&
          (!key || (value !== 0 && !value))
        ) {
          continue
        }

        // 如果当前是对象，递归到下一层
        if (typeof value === 'object') {
          const newPath = [...path, key]
          // 如果值是一个对象，继续递归
          const nestedResult = flattenData(value, newPath, false)

          // 如果递归返回结果不为空，则将子结果合并
          if (nestedResult.length > 0) {
            if (key.includes('未命名属性')) {
              result.push(`${nestedResult.join(',')}`)
            } else {
              result.push(`${key}[${nestedResult.join(',')}]`)
            }
          }
        } else {
          // 拼接属性值 (key: value) 形式
          if (key.includes('未命名属性')) {
            if (value != '') {
              result.push(value)
            }
          } else {
            if (value === '') {
              result.push(`${key}`)
            } else {
              result.push(`${key}:${value}`)
            }
          }
        }
      }

      return result
    }
    const str = flattenData(strList)

    if (str?.length) {
      selectValue.value =
        props.craftVo.effectCraftName +
        str[0].replace(props.craftVo.effectCraftName, '').trim()
    } else {
      selectValue.value = props.craftVo.effectCraftName
    }
  })
}

watch(
  () => props.craftItem,
  async () => {
    if (props.craftItem) {
      setFormValue()
      if (props.opened) {
        isOpen.value = true
      }
    }

    setSelectValue()
  },
  { immediate: true }
)

watch(
  () => props.opened,
  (val) => {
    isOpen.value = val
  }
)
function setFormValue() {
  remark.value = props.craftItem.remark
  handleRemarkChange(props.craftItem.remark)
  if (props.craftItem.remark) {
    setRemark.value = true
    const match = props.craftItem.remark.match(/(\[url\:(.*?)\])(.*)/)
    if (match) remarkImg.value = match[2]
  }
}

function remarkFormatter(v) {
  const match = v.match(/(\[url\:.*?\])(.*)/)
  if (match) return match[2]
  return v
}

function remarkParser(v) {
  if (remarkImg.value) return `[url:${remarkImg.value}]${v}`
  return v
}

async function handlePasteImage(file, e) {
  if (readonly) return
  await uploadImage({ file })
  msg(e.target, '上传图片成功')
}

async function uploadImage(opts) {
  if (opts.file.size > 51200 * 1000) {
    return ElMessage.error('图片过大')
  }
  imgUploading.value = true
  const formData = new FormData()
  formData.append('files', opts.file)
  const [err, res] = await to(
    request({
      url: '/permission-api/common/uploads',
      method: 'POST',
      data: formData
    })
  )
  if (!err) {
    remarkImg.value = res.urls

    const remark =
      `[url:${res.urls}]` +
      (props.craftItem.remark ? remarkFormatter(props.craftItem.remark) : '')

    props.craftItem.remark = remark

    emitter.emit(EMITTER_EVENTS.REMARK_CHANGE, props.craftItem)
  }
  imgUploading.value = false
}

function multipleCheckDisabled() {
  return !!props.craftVo.craftRequired
}

function getRegularAttr(attr) {
  return regularAttr.find(
    (i) =>
      i.finishedProductCode === props.product.prod_code &&
      i.effectCraftCode === props.craftVo.effectCraftCode &&
      i.attrCode === attr.attrCode
  )
}

const isDisable = computed(() => {
  // 如果整个工艺属性或单个工艺禁用的话都返回true
  if (
    props.disabled ||
    props.craftVo.curStatus === -1 ||
    props.craftLimit.curStatus === -1
  )
    return true
  return multipleCheckDisabled()
})

function isElementInViewport(el) {
  if (!el) return false
  const rect = el.getBoundingClientRect()
  const viewHeight = window.innerHeight || document.documentElement.clientHeight
  const viewWidth = window.innerWidth || document.documentElement.clientWidth

  return (
    rect.bottom >= 0 &&
    rect.right >= 0 &&
    rect.top <= viewHeight &&
    rect.left <= viewWidth
  )
}

let clickTimer = null

const handleLabelClick = () => {
  if (selectValue.value.includes('[') && selectValue.value.includes(']')) {
    if (!isSelect.value) {
      isOpen.value = !isOpen.value
      emit('select-change', !isSelect.value, props.craftVo)
    } else {
      isOpen.value = !isOpen.value
    }
    if (isOpen.value) {
      nextTick(() => {
        attrInputRef.value[0].setFocus()
        attrInputRef.value[0].setSelectAllText()
      })
    } else {
      nextTick(() => {
        emitter.emit(EMITTER_EVENTS._PROPRIETARY_ATTR_INPUT_FOCUS)

        // const inputComp = document.querySelector('.propertyInputWrapper')
        // if (isElementInViewport(inputComp)) {
        //   emitter.emit(EMITTER_EVENTS._PROPRIETARY_ATTR_INPUT_FOCUS)
        // }
      })
    }
    clearTimeout(clickTimer)
    return
  }

  clearTimeout(clickTimer)
  clickTimer = setTimeout(() => {
    if (isOpen.value) {
      isOpen.value = false
    } else {
      emit('select-change', !isOpen.value, props.craftVo)
    }
  }, 300)
}

const attrInputRef = ref(null)

const handleButtonClick = async () => {
  emit('select-change', !isSelect.value, props.craftVo)

  if (props.craftVo?.proprietaryCraftAttrRels?.length) {
    if (!isSelect.value) {
      isOpen.value = true
      nextTick(() => {
        attrInputRef.value[0].setFocus()
        attrInputRef.value[0].setSelectAllText()
      })
    } else {
      isOpen.value = false
    }
  } else {
    nextTick(() => {
      emitter.emit(EMITTER_EVENTS._PROPRIETARY_ATTR_INPUT_FOCUS)

      // const inputComp = document.querySelector('.propertyInputWrapper')
      // if (isElementInViewport(inputComp)) {
      //   emitter.emit(EMITTER_EVENTS._PROPRIETARY_ATTR_INPUT_FOCUS)
      // }
    })
  }
}

const handelDblClick = () => {
  clearTimeout(clickTimer)
  if (!isSelect.value) return
  isOpen.value = !isOpen.value
}

/**
 * 处理点击事件后关闭 popover 的函数
 * @param {Event} event - 点击事件对象
 *
 * 逻辑说明：
 * 1. 通过 event.target.closest 查找是否点击在 select 相关区域内（.el-select, .el-select-dropdown, .el-input, .leading-none）
 * 2. 获取所有当前显示的 popover（display 不是 none），并通过 window.getComputedStyle 获取 z-index 值判断父子关系
 * 3. 如果点击在 select 区域内：
 *    - 获取点击所在的所有 popover（clickedPopovers）
 *    - 按 z-index 排序，z-index 最高的认为是最子级
 *    - 如果点击区域不在最子级 popover 内（例如点击父级的 .leading-none），则关闭当前 popover（子级）
 * 4. 如果点击不在 select 相关区域内，则关闭当前 popover
 */
const handleAfterLeave = async (event) => {
  await nextTick()
  if (!event || !event.target) return

  // popover弹出之后内部
  const isSelectContainer = event?.target?.closest('.product-container')

  // popover内部选择器
  const isSelectInput = event?.target?.closest(
    '.el-select, .el-select-dropdown, .el-input '
  )

  // popover的触发器
  const isSelectComponent = event.target.closest('.select-component')

  // popover 里面的属性来源popover
  const popperContainer = event.target.closest('.el-popper.is-light')
  const isPopper =
    popperContainer?.classList?.contains('el-popper') &&
    popperContainer?.classList?.contains('is-light') &&
    popperContainer?.classList?.length === 2

  // 当前已经打开的所有popover
  const popoverList = Array.from(document.querySelectorAll('.opened-popover'))

  // 当前点击的popover
  const clickedPopovers = popoverList.filter((p) => p.contains(event.target))

  // 如果点击的是popover的内部
  if (isSelectContainer) {
    if (clickedPopovers.length > 0) {
      // 对包含当前点击目标的 popover 按 z-index 升序排序
      const sortedPopovers = popoverList.sort((a, b) => {
        const zA = parseInt(window.getComputedStyle(a).zIndex) || 0
        const zB = parseInt(window.getComputedStyle(b).zIndex) || 0
        return zA - zB
      })

      // 最高 z-index 的 popover（即最子级）
      const childPopover = sortedPopovers[sortedPopovers.length - 1]

      // 如果点击目标不在最子级的区域内（例如点击父级 .leading-none），则关闭当前 popover
      if (!childPopover.contains(event.target)) {
        if (isPopper || isSelectInput) return
        await nextTick(() => {
          isOpen.value = false
        })
        return
      }
    }
  } else {
    const inputSelectCraftItem = event?.target?.closest(
      '.input-select-craftItem, .el-select__selected-item, .el-select__wrapper, .el-input__inner'
    )
    if (inputSelectCraftItem) {
      await nextTick(() => {
        isOpen.value = false
      })
      return
    }
    // 如果点击的是popover的外部
    // 如果点击的event.target 不在 craftItemRef 区域内，则关闭当前 popover
    if (!craftItemRef.value.contains(event.target)) {
      if (isPopper || isSelectInput) return
      await nextTick(() => {
        isOpen.value = false
      })
    }
  }
}

const closePopover = () => {
  isOpen.value = false

  Object.assign(props.craftItem, { ...originCraftItem.value })
  Object.assign(props.craftVo, { ...originCraftVo.value })

  popoverKey.value = Date.now()
  setSelectValue()
}

const handleBeforeEnter = async () => {
  emit('select-change', true, props.craftVo)
  originCraftItem.value = cloneDeep(props.craftItem)
  originCraftVo.value = cloneDeep(props.craftVo)
  // await nextTick()
  unref(popoverRef)?.popperRef?.popperInstanceRef?.update?.()
}

const handleInput = async (val1, val2, val3) => {
  setTimeout(() => {
    unref(popoverRef)?.popperRef?.popperInstanceRef?.update?.()
  }, 500)
  await setSelectValue()
}

const hasOwnAttr = ref(false)

// 添加判断attr-item是否就绪的方法
function isAttrItemReady(attr) {
  if (props.craftItem.own_attr.length) {
    props.craftItem.own_attr.forEach((item) => {
      if (
        item.select_product_list.length ||
        item.select_attr_list.length ||
        item.select_craft_list.length
      ) {
        hasOwnAttr.value = true
      }
    })
  }
  return (
    !!props.craftItem &&
    !!getTargetAttr(props.craftItem, attr.attrCode, 'own_attr')
  )
}

function isMaterialAttrItemReady(attr) {
  return (
    !!props.craftItem &&
    !!getTargetAttr(props.craftItem, attr.attrCode, 'mate_attr')
  )
}

function isRequireAttrItemReady() {
  return (
    !!props.craftItem &&
    !!getTargetAttr(
      props.craftItem,
      props.craftVo.requiredAttrRel.attrCode,
      'required_attr'
    )
  )
}

// const touchStartTime = ref(0)
// const longPressDuration = 500 // 长按时间阈值，单位毫秒

// function handleTouchStart() {
//   touchStartTime.value = Date.now()
// }

// function handleTouchEnd() {
//   const touchDuration = Date.now() - touchStartTime.value
//   if (touchDuration >= longPressDuration) {
//     handleLongPress()
//   }
// }

// function handleLongPress() {
//   if (!isOpen.value && !isSelect.value) {
//     emit('select-change', true, props.craftVo)
//     isOpen.value = !isOpen.value
//   } else {
//     isOpen.value = !isOpen.value
//     if (isOpen.value) {
//       console.log('打开了', props.craftVo)
//       emit('open-popover', props.craftVo)
//     }
//   }
// }

const handleRemarkClick = () => {
  if (isOpen.value) {
    isOpen.value = false
  } else {
    isOpen.value = true
    if (isDisable.value) {
      return
    } else {
      emit('select-change', isOpen.value, props.craftVo)
    }
  }
}
</script>

<style lang="postcss">
.product-preview .el-radio {
  @apply mr-0;
}
.product-preview .el-checkbox__label {
  @apply pl-0.5;
}
.product-preview .el-radio__label {
  @apply pl-0.5;
}
.craft-items {
  @apply w-auto;
}
.detail-wrapper > * {
  @apply mr-[4px];
}
.select-craft {
  @apply sm:max-w-full;
}
</style>
<style lang="scss" scoped>
.select__wrapper {
  height: var(--product-select-component-height);
}

/* 修复悬停背景问题 */
.custom-remark-btn {
  --el-fill-color-light: transparent;
  --el-fill-color: transparent;
}
</style>

<template>
  <input-wrapper
    v-slot="{ focus, blur }"
    :title="
      props.customLabel
        ? props.customLabel
        : !!value && props.label
        ? `${props.label}${props.multiple ? '-多选' : ''}`
        : ''
    "
    :custom-class="props.customLabelClass"
    :show="false"
    class="input-select"
  >
    <div ref="inputWrapperRef">
      <el-select
        v-model="value"
        ref="selectRef"
        :placeholder="props.label"
        :disabled="props.disabled || props.readonly"
        :multiple="props.multiple"
        v-bind="attrs"
        size="small"
        remote
        :loading="searchLoading"
        :remote-method="remoteMethod"
        :default-first-option="
          !(searchQuery ? searchList[0]?.disabled : props.options[0]?.disabled)
        "
        filterable
        @focus="focus"
        @blur="blur"
        @change="(val) => handleChange(val, { mouseEvent: true })"
        @click="handleSelectClick"
      >
        <template #footer v-if="slots.footer">
          <slot :blur="selectBlur" name="footer" />
        </template>

        <!-- 下拉里面的内容 -->

        <template #tag v-if="props.isCraftItemTag">
          <div v-for="craft in selectCraftItemAttrList" :key="craft">
            <el-popover
              placement="bottom"
              width="auto"
              trigger="click"
              content="this is content, this is content, this is content"
            >
              <template #reference>
                <div
                  class="border-solid border-[1px] border-gray-200 w-[160px] h-[28px] rounded-md flex items-center justify-between px-2 cursor-pointer tagContainer"
                  @click="handleTagClick(craft)"
                >
                  <div class="flex items-center">
                    <span
                      class="icon-[solar--close-circle-outline] mr-1"
                      role="img"
                      aria-hidden="true"
                    ></span>

                    {{ craft.label }}
                  </div>

                  <span
                    class="icon-[solar--close-circle-outline]"
                    role="img"
                    aria-hidden="true"
                  ></span>
                </div>
              </template>
              <template #default>
                <slot name="popoverContainer"></slot>
              </template>
            </el-popover>
          </div>
        </template>

        <el-option
          v-for="item in searchQuery ? searchList : props.options"
          :key="item.value"
          :label="item.label"
          :value="item.value"
          :disabled="item.disabled"
        >
          <div
            class="flex items-center justify-between w-full"
            @click="handleOptionClick(item)"
          >
            <div class="flex items-center">
              <span>
                {{ item.label }}
              </span>

              <slot name="label-suffix" :option="item"></slot>
            </div>
            <el-popover
              v-if="item.image"
              placement="top-start"
              :width="400"
              trigger="hover"
            >
              <template #reference>
                <img
                  class="h-6 w-6 object-contain border border-dashed p-0.5 border-gray-200"
                  loading="lazy"
                  :src="item.image"
                />
              </template>
              <template #default>
                <img loading="lazy" :src="item.image" class="rounded w-full" />
              </template>
            </el-popover>
          </div>
        </el-option>
      </el-select>
    </div>
  </input-wrapper>
</template>

<script setup>
import inputWrapper from './input-wrapper'
import { setAnimate } from '../../utils'
import { useSlots, unref, watch } from 'vue'
import { pinyin } from 'pinyin-pro'

const props = defineProps({
  label: {
    type: String,
    default: ''
  },
  customLabel: {
    type: String,
    default: ''
  },
  value: {
    type: [String, Number, Array],
    default: ''
  },
  // 值的类型 string | object
  valueType: {
    type: String,
    default: 'string'
  },
  options: {
    type: Array,
    default: () => []
  },
  multiple: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  customLabelClass: {
    type: String,
    default: ''
  },
  alwaysShowLabel: {
    type: Boolean,
    default: false
  },
  isCraftItemTag: {
    type: Boolean,
    default: false
  },
  readonly: {
    type: Boolean,
    default: false
  }
})

const value = ref(getValue())
const inputWrapperRef = ref()
const selectRef = ref()
const slots = useSlots()

const emit = defineEmits(['change', 'tag-click'])

const searchLoading = ref(false)
const searchList = ref([])
const searchQuery = ref('')

const attrs = useAttrs()
const selectCraftItemAttrList = ref([])

defineExpose({
  setValue,
  setAnimate() {
    setAnimate(inputWrapperRef)
  }
})

function selectBlur() {
  selectRef.value.blur()
}

watch(
  () => props.value,
  () => {
    value.value = getValue()
  }
)

function getValue() {
  if (props.valueType === 'object') {
    return props.multiple ? props.value ?? [] : props.value?.[0] ?? []
  }

  return formatValue(props.value)
}

function handleOptionClick(item) {
  if (item.disabled) return
}

function handleChange(val, params) {
  const emitData = Array.isArray(val) ? val : [val]

  if (props.isCraftItemTag) {
    selectCraftItemAttrList.value = emitData.flatMap((selectedValue) =>
      props.options
        .filter((item) =>
          Array.isArray(item.value)
            ? item.value.includes(selectedValue)
            : item.value === selectedValue
        )
        .map((item) => ({
          ...item,
          label: item.attrName || item.label,
          value: item.attrCode || item.value
        }))
    )
  }

  emit('change', emitData, params)
  // selectRef.value.blur()
  setTimeout(() => {
    unref(selectRef)?.updateTooltip?.()
  }, 500)
}

const handleSelectClick = (event) => {
  const isTagContainer = event.target.closest('.tagContainer')

  if (isTagContainer) {
    selectRef.value.blur()
  }
}

const handleTagClick = (craft) => {
  emit('tag-click', craft)
}

function formatValue(val) {
  if (!val) return null

  if (props.multiple) {
    const list = Array.isArray(val) ? val : val.split(',')
    return list.filter(Boolean)
  } else {
    return Array.isArray(val) ? val[0] : val
  }
}

/**
 * @param {*} val 多选可以是[1,2,3] 也可以是'1,2,3',单选可以是10, 也可以是[10]
 */
function setValue(val, params = { mouseEvent: false }) {
  value.value = formatValue(val)
  handleChange(value.value, params)
}

const remoteMethod = (query) => {
  // 保存当前的查询关键词
  searchQuery.value = query

  searchLoading.value = true

  if (query) {
    // 将查询字符串转换为小写，方便后续不区分大小写匹配
    const lowerCaseQuery = query.toLowerCase()

    searchList.value = props.options.filter((item) => {
      // 先将原始 label 转换为小写
      const labelLower = item.label.toLowerCase()

      // 使用 pinyin 库将 label 转换为拼音首字母数组
      const itemLabelPinyinArray = pinyin(item.label, {
        pattern: 'first', // 获取每个汉字的首字母
        type: 'array' // 返回数组形式，如 ['b', 'j']（例如 "北京"）
      })

      // 将拼音首字母数组拼接成一个字符串，例如 ['b', 'j'] => "bj"
      const itemLabelPinyin = itemLabelPinyinArray.join('').toLowerCase()

      // 如果原始 label 或拼音首字母字符串包含查询字符串，则返回 true
      return (
        labelLower.includes(lowerCaseQuery) ||
        itemLabelPinyin.includes(lowerCaseQuery)
      )
    })
  } else {
    searchList.value = []
  }
  searchLoading.value = false
}
</script>
<style lang="scss" scoped>
:deep(.el-select--small .el-select__wrapper) {
  height: 28px;
}
:deep(.el-select__selection, is-near) {
  display: flex;
  flex-wrap: nowrap;
}
</style>

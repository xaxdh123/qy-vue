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
  >
    <div class="flex items-center">
      <div class="absolute z-[99] mt-1 left-3">
        <slot name="prefix-icon"> </slot>
      </div>
      <div class="absolute z-[99] mt-1 right-2.5">
        <slot name="after-icon"> </slot>
      </div>
      <div
        ref="inputWrapperRef"
        class="w-full [&_.el-select-tags-wrapper]:!ml-0.5"
      >
        <el-select
          v-model="value"
          ref="selectRef"
          class="w-full"
          :placeholder="props.label"
          :disabled="props.disabled"
          :multiple="props.multiple"
          v-bind="attrs"
          size="small"
          remote
          :loading="searchLoading"
          :remote-method="remoteMethod"
          :default-first-option="true"
          filterable
          @focus="focus"
          @blur="blur"
          @change="(val) => handleChange(val, { mouseEvent: true })"
        >
          <template #tag>
            <slot name="tag"></slot>
          </template>
          <template #footer v-if="slots.footer">
            <slot :blur="selectBlur" name="footer" />
          </template>
          <el-option
            v-for="item in searchQuery ? searchList : props.options"
            :key="item.value"
            :label="item.label"
            :value="item.value"
            :disabled="item.disabled"
          >
            <template #default>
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
                    <img
                      loading="lazy"
                      :src="item.image"
                      class="rounded w-full"
                    />
                  </template>
                </el-popover>
              </div>
            </template>
          </el-option>
        </el-select>
      </div>
    </div>
  </input-wrapper>
</template>

<script setup>
import inputWrapper from './input-wrapper'
import { setAnimate } from '../../utils'
import { useSlots, unref } from 'vue'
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
  }
})

const value = ref(getValue())
const inputWrapperRef = ref()
const selectRef = ref()
const slots = useSlots()

const emit = defineEmits(['change'])

const searchLoading = ref(false)
const searchList = ref([])
const searchQuery = ref('')

const attrs = useAttrs()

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
  emit('change', emitData, params)

  selectBlur()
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
        type: 'array' // 返回数组形式，如 ['b', 'j']（例如 “北京”）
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

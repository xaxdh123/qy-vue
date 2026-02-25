<template>
  <span
    :class="[
      isDisable && 'bg-gray-100  mr-1 mb-0.5 rounded-md py-1 px-2',
      isSelect
        ? 'select-craft mr-1 mb-0.5 bg-indigo-50 rounded-md py-1 pl-2'
        : 'not-select mr-5',
      mutexCrafts.length ? 'bg-red-50  mr-1 mb-0.5 rounded-md py-1 px-2' : '',
      'inline-flex '
    ]"
  >
    <el-tooltip
      effect="light"
      placement="top"
      :visible="!!mutexCrafts.length && hover"
    >
      <template #content>
        <div class="space-x-1">
          <span class="mr-1">互斥工艺</span>
          <el-tag
            v-for="craft in mutexCrafts"
            :key="craft.effectCraftCode"
            size="small"
          >
            {{ craft.effectCraftName }}
          </el-tag>
        </div>
      </template>
      <select-component @mouseenter="hover = true" @mouseleave="hover = false">
        <slot />
      </select-component>
    </el-tooltip>
    <div
      v-if="isSelect"
      class="leading-none text-sm inline-flex items-center ml-1.5"
    >
      <div class="flex items-center flex-wrap detail-wrapper space-y-[4px]">
        <template v-if="props.craftDetail.requiredAttrRel">
          <div
            :class="[
              props.craftDetail.requiredAttrRel.attrKeyType ===
                KEY_TYPE_ENUM.FROM_PRODUCT ||
              props.craftDetail.requiredAttrRel.attrKeyType ===
                KEY_TYPE_ENUM.FROM_ATTRS
                ? 'w-full'
                : 'craft-items'
            ]"
          >
            <attr-input
              :attr-content="props.craftDetail.requiredAttrRel"
              :default-value="form.required_attr[0]"
              size="small"
              class="w-full"
              @input-change="handleRequiredAttrChange"
              :disabled="disabled2"
            />
            <from-form
              :attr-content="props.craftDetail.requiredAttrRel"
              :attr-item="form.required_attr[0]"
              :default-value="
                props.defaultValue &&
                props.defaultValue.required_attr &&
                props.defaultValue.required_attr.length &&
                props.defaultValue.required_attr[0]
              "
            />
          </div>
        </template>
        <template
          v-if="
            props.craftDetail.proprietaryCraftAttrRels &&
            props.craftDetail.proprietaryCraftAttrRels.length
          "
        >
          <div
            v-for="attr in props.craftDetail.proprietaryCraftAttrRels"
            :key="attr.attrCode"
            :class="[
              (attr.attrKeyType === KEY_TYPE_ENUM.FROM_PRODUCT ||
                attr.attrKeyType === KEY_TYPE_ENUM.FROM_ATTRS) &&
              !!(attr.curStatus + 1)
                ? 'w-full'
                : 'craft-items'
            ]"
          >
            <attr-input
              :attr-content="attr"
              :default-value="
                getTargetAttr(props.defaultValue, attr.attrCode, 'own_attr')
              "
              size="small"
              class="w-full"
              @input-change="handleChange"
              :disabled="disabled2"
            />
            <from-form
              :attr-content="attr"
              :attr-item="getTargetAttr(form, attr.attrCode, 'own_attr')"
              :default-value="
                getTargetAttr(props.defaultValue, attr.attrCode, 'own_attr')
              "
            />
          </div>
        </template>
        <template
          v-if="
            props.craftDetail.materialCraftAttrRels &&
            props.craftDetail.materialCraftAttrRels.length
          "
        >
          <attr-input
            v-for="attr in props.craftDetail.materialCraftAttrRels"
            :key="attr.attrCode"
            :attr-content="attr"
            :default-value="
              getTargetAttr(props.defaultValue, attr.attrCode, 'mate_attr')
            "
            size="small"
            class="w-96"
            @input-change="handleChange"
            :disabled="disabled2"
          />
        </template>
        <div v-if="!setRemark" title="添加备注">
          <el-button :icon="Edit" circle text @click="setRemark = true" />
        </div>
        <template v-else>
          <input-text
            placeholder="备注"
            label="备注"
            size="small"
            class="craft-items"
            :value="form.remark"
            @change="(val) => (form.remark = val)"
            :disabled="disabled2"
          />
          <el-button
            :icon="Close"
            circle
            size="small"
            text
            class="ml-1"
            @click=";(setRemark = false), (form.remark = '')"
            :disabled="disabled2"
          />
        </template>
      </div>
    </div>
  </span>
</template>

<script setup>
import { ElCheckbox, ElRadio } from 'element-plus'
import { Edit, Close } from '@element-plus/icons-vue'
import inputText from './components/controls/input-text'
import attrInput from './components/attr-input'
import {
  getCraftParams,
  getAttrs,
  safeParse,
  KEY_TYPE_ENUM,
  getTargetAttr,
  clone
} from './utils'
import useValueChangeHandler from './useValueChangeHandler'
import fromForm from './components/from'

const props = defineProps({
  craftDetail: {
    type: Object,
    default: () => ({})
  },
  isMulti: {
    type: Boolean,
    default: true
  },
  selectCrafts: {
    type: Array,
    default: () => []
  },
  defaultCrafts: {
    type: Array,
    default: () => []
  },
  defaultValue: {
    type: Object,
    default: null
  },
  disabled: {
    type: Boolean,
    default: false
  },
  disabled2: {
    type: Boolean,
    default: false
  }
})

const handleAttrValueChange = useValueChangeHandler()

const hover = ref(false)
const setRemark = ref(true)
const attrs = useAttrs()
const form = ref(null)
const isSelect = ref(getDefaultSelectValue())
const emit = defineEmits(['change', 'radio-change'])

const mutexCrafts = computed(() => {
  if (!props.isMulti) return []
  return props.selectCrafts.filter(
    (craft) =>
      craft.effectCraftMutexRels?.filter(
        (mutexCraft) =>
          mutexCraft.mutexCraftCode === props.craftDetail.effectCraftCode
      ).length
  )
})

function getDefaultSelectValue() {
  if (props.disabled || props.craftDetail.curStatus === -1) return false
  return props.craftDetail.craftRequired
    ? true
    : props.defaultCrafts.includes(props.craftDetail.effectCraftCode)
}

function multipleCheckDisabled() {
  if (props.disabled2) {
    return props.disabled2
  } else {
    return !!props.craftDetail.craftRequired || !!mutexCrafts.value.length
  }
}

const isDisable = computed(() => {
  // 如果整个工艺属性或单个工艺禁用的话都返回true
  if (props.disabled2) {
    return props.disabled2
  } else {
    if (props.disabled || props.craftDetail.curStatus === -1) return true
    return multipleCheckDisabled()
  }
})

watch(
  props.craftDetail,
  () => {
    form.value = props.defaultValue
      ? clone(props.defaultValue)
      : props.craftItem
        ? props.craftItem
        : {
            ...getCraftParams(props.craftDetail),
            required_attr: props.craftDetail.requiredAttrRel
              ? [getAttrs(props.craftDetail.requiredAttrRel)]
              : [],
            own_attr: safeParse(props.craftDetail.proprietaryCraftAttrRels).map(
              (attr) => ({
                ...getAttrs(attr)
              })
            ),
            mate_attr: safeParse(props.craftDetail.materialCraftAttrRels).map(
              (attr) => ({
                ...getAttrs(attr)
              })
            )
          }
  },
  { immediate: true }
)

watch(
  isSelect,
  async () => {
    if (isSelect.value) {
      emit('change', true, form.value)
    } else {
      emit('change', false, {
        effect_craft_code: props.craftDetail.effectCraftCode
      })
    }
  },
  { immediate: true }
)

// 单选工艺
watch(
  () => attrs['radio-select'],
  () => {
    if (props.isMulti) return
    isSelect.value = attrs['radio-select'] === props.craftDetail.effectCraftCode
  },
  { immediate: true }
)

function handleRequiredAttrChange(attrContent, val) {
  const { attrCode, attrKeyType } = attrContent
  const attrItem = getTargetAttr(form.value, attrCode, 'required_attr')
  if (attrItem) handleAttrValueChange(attrItem, attrContent, val)
}

function handleChange(attrContent, value) {
  // 如果是材质的checkbox传来的change事件
  if (
    attrContent.attrKeyType === KEY_TYPE_ENUM.FROM_MK &&
    typeof value === 'boolean'
  ) {
    if (value) {
      form.value.mate_attr.push(getAttrs(attrContent))
    } else {
      const index = form.value.mate_attr.findIndex(
        (i) => i.attrCode === attrContent.attrCode
      )
      form.value.mate_attr.splice(index, 1)
    }
  } else {
    const { attrCode, attrKeyType } = attrContent
    const attrItem = getTargetAttr(
      form.value,
      attrCode,
      attrKeyType === KEY_TYPE_ENUM.FROM_MK ? 'mate_attr' : 'own_attr'
    )
    if (attrItem) handleAttrValueChange(attrItem, attrContent, value)
  }
}

const selectComponent = (prop, { slots }) => {
  const component = props.isMulti ? ElCheckbox : ElRadio
  // 如果是多选 craft-item自己维护isSelect字段判断是否已选
  // 否则就craft维护radio变量判断craft-item是否已选
  let checkProps
  if (props.isMulti) {
    checkProps = {
      checked: isSelect.value,
      disabled: props.disabled2,
      onChange(val) {
        isSelect.value = val
      }
    }
  } else {
    checkProps = {
      modelValue: isSelect.value ? attrs.label : false,
      disabled: multipleCheckDisabled(),
      'onUpdate:modelValue': (value) => {
        emit('radio-change', value)
      }
    }
  }

  return h(
    component,
    {
      ...attrs,
      ...checkProps,
      disabled: isDisable.value,
      class: 'mr-0'
    },
    () => slots.default()
  )
}
</script>
<style lang="postcss">
.product-preview .el-radio {
  @apply mr-1;
}
.craft-items {
  @apply w-36;
}
.detail-wrapper > * {
  @apply mr-[4px];
}
</style>
<style>
.select-craft + .not-select {
  margin-left: 10px;
}
</style>

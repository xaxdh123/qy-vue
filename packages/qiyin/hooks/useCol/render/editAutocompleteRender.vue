<template>
  <div class="flex items-center w-full">
    <div v-show="edit === true" class="w-full">
      <el-autocomplete
        class="w-full"
        @blur="handleInput"
        @keydown.enter="handleInput"
        @select="handleOnSelect"
        :fetch-suggestions="querySearch"
        clearable
        size="small"
        ref="inputRef"
        v-model="value"
      ></el-autocomplete>
    </div>
    <span v-show="!edit" class="hover:text-primary">
      <span @click="handleEdit" class="editor-content hover:text-primary">
        {{
          (props.col.formatter &&
            props.col.formatter(
              props.props.row,
              props.col as any,
              value,
              props.props.$index
            )) ||
          value
        }}
        <ElIcon v-if="!isDisabled" title="编辑" class="editor-icon">
          <EditPen />
        </ElIcon>
      </span>
    </span>
  </div>
</template>
<script setup lang="ts">
import { h, ref, watch, computed, unref } from 'vue'
import { ElInput, ElIcon } from 'element-plus'
import { EditPen } from '@element-plus/icons-vue'
import { getValueByPath, isFunction } from '@qiyin/utils'
import type { ColumnProps, ElementPropsType as RawProps } from '../index'

type PropTypes = {
  col: ColumnProps
  props: RawProps
}
const props = defineProps<PropTypes>()
const edit = ref(false)
const inputRef = ref<InstanceType<typeof ElInput> | null>(null)
const value = ref(getValueByPath(props.props.row, props.col.prop) ?? '')

const computedValue = computed(() =>
  getValueByPath(props.props.row, props.col.prop)
)

const inputProps = computed(() => {
  if (isFunction(props.col.controlProps)) {
    return props.col.controlProps(props.props)
  } else return props.col.controlProps
})

const isDisabled = computed(() => {
  return inputProps.value?.disabled
})

watch(computedValue, () => {
  value.value = computedValue.value
})

const querySearch = (queryString, cb) => {
  const results = queryString
    ? unref(props.col.autocompleteOptions).filter(createFilter(queryString))
    : unref(props.col.autocompleteOptions)
  cb(results)
}

const handleOnSelect = () => {
  props.col.onSelect?.(props.props, value.value)
}

const createFilter = (queryString) => {
  return (option) => {
    if (option.value.includes(queryString)) {
      return option
    }
  }
}

function handleEdit() {
  if (isDisabled.value) return
  edit.value = true
  inputRef.value!.focus()
}

function handleInput() {
  edit.value = false
  const path = props.col.prop.split('.')
  const obj = path.slice(0, -1)
  if (obj.length) {
    getValueByPath(props.props.row, obj.join('.'))[path.at(-1)] = value.value
  } else {
    props.props.row[props.col.prop] = value.value
  }
  props.col.onInput?.(props.props)
}
</script>
<style scoped lang="scss">
.editor-content {
  display: flex;
  align-items: center;

  .editor-icon {
    cursor: pointer;
    transition: all 0.1s linear;
    position: absolute;
    right: 0;
    background-color: white;
    width: 22px;
    height: 22px;
    &:hover {
      color: var(--el-color-primary);
    }
  }
}
</style>

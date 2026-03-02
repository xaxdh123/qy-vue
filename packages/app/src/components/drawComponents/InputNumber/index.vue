<template>
  <el-input-number
    ref="inputNumber"
    v-model="inputValue"
    :controls="false"
    :data-content-before="getPendValue(pendEnum.PRE)"
    :data-content-after="getPendValue(pendEnum.AFTER)"
    v-bind="$attrs"
    class="c-input-number c-input-number-pend"
    :class="{
      'pend-before': hasPend(pendEnum.PRE),
      'pend-after': hasPend(pendEnum.AFTER)
    }"
    @keydown.capture.stop
    :precision="precision"
    :min="min"
    :max="max"
  >
  </el-input-number>
</template>

<script setup>
import { ref, computed } from 'vue'

const pendEnum = {
  PRE: 'pre', // 前置单位
  AFTER: 'after' // 后置单位
}

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: ''
  },
  pendAttr: {
    type: Array,
    default: () => []
  },
  precision: {
    type: Number,
    default: 0
  },
  min: {
    type: Number,
    default: 0
  },
  max: {
    type: Number,
    default: 99999
  }
})

const emit = defineEmits(['update:modelValue'])

const inputNumber = ref()

// 处理input输入框双向绑定
const inputValue = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

// 检查是否存在指定的前置或后置单位
const hasPend = (pendEnumV) => {
  return props.pendAttr.some((item) => item.pend === pendEnumV)
}

// 获取前置或后置单位的值
const getPendValue = (pendEnumV) => {
  const pendAttr = props.pendAttr.find((item) => item.pend === pendEnumV)
  return pendAttr ? pendAttr.value : ''
}

defineExpose({
  inputNumber
})
</script>

<style lang="scss" scoped>
.el-input-number {
  height: 28px;
  border-radius: 7px;

  :deep(.el-input__inner) {
    text-align: end !important;
    margin-right: 3px;
    --el-input-inner-height: 28px;
  }
}
::v-deep .el-input__wrapper {
  border-radius: 7px;
}
.c-input-number {
  position: relative;
}

.c-input-number-pend::before,
.c-input-number-pend::after {
  position: absolute;
  top: 50%;
  z-index: 1;
  display: inline-block;
  font-size: 12px;
  text-align: center;
  transform: translateY(-50%);
}

.pend-before::before {
  left: 12px;
  content: attr(data-content-before);
  color: rgb(156 163 175 / 1);
}

.pend-after::after {
  font-size: 11px;
  right: 12px;
  content: attr(data-content-after);
  color: rgb(156 163 175 / 1);
}

// 解决单位重叠
.pend-before {
  :deep(.el-input__wrapper) {
    padding-left: 32px !important;
  }
}

.pend-after {
  :deep(.el-input__wrapper) {
    padding-right: 32px !important;
  }
}
</style>

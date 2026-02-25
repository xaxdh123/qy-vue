<template>
  <el-select
    v-if="type && type.includes('select')"
    size="default"
    placement="bottom"
    @change="mittGeometryStyleToCanvas"
    v-model="computedValue"
  >
    <el-option
      v-for="item in popoverArray"
      :key="item.value"
      :label="item.label"
      :value="item.value"
    />
  </el-select>
</template>

<script setup>
import { ref, computed } from 'vue'
import { selectBtMitt } from '@/utils/draw2d/Emitter.js'

const props = defineProps({
  type: {
    type: Array,
    required: false
  },
  placeholder: {
    type: String,
    required: false
  },
  styleList: {
    type: String,
    required: false
  },
  popoverArray: {
    type: Array,
    required: false
  },
  value: {
    type: [String, Number],
    required: false
  }
})

const vValue = ref(props.value)

const computedValue = computed({
  get() {
    return vValue.value
  },
  set(newValue) {
    vValue.value = newValue
  }
})

const mittGeometryStyleToCanvas = () => {
  selectBtMitt({
    value: vValue.value,
    type: props.type[1]
  })
}
</script>

<style lang="scss" scoped>
.el-select {
  height: 28px;
  :deep(.el-input__inner) {
    text-align: end !important;
    margin-right: 3px;
    --el-input-inner-height: 28px;
    font-size: 12px;
  }

  :deep(.el-input__wrapper) {
    height: 28px;
    border-radius: 7px;
  }
}
</style>

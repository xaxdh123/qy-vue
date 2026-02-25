<template>
  <el-color-picker
    @active-change="handleFontColorChange"
    v-if="type.includes('color')"
    v-model="color"
    show-alpha
    :predefine="popoverArray"
  />
</template>

<script setup>
import { ref } from 'vue'
import { bgColorMitt } from '@/utils/draw2d/Emitter.js'

const props = defineProps({
  type: {
    type: Array,
    required: false
  },
  popoverArray: {
    type: Array,
    required: false
  }
})
const color = ref('rgba(255, 69, 0, 1)')

const handleFontColorChange = (e) => {
  color.value = e
  bgColorMitt(e)
}
</script>

<style lang="scss">
.el-color-dropdown__link-btn {
  display: none;
}
.el-color-dropdown__btn {
  display: none;
}
.el-color-dropdown__value {
  display: none;
}
.el-color-picker__trigger {
  border: 1px solid #dcdfe6;
  padding: 5px;
}
.el-popper {
  border-radius: 15px;
  font-size: 12px;
  line-height: 20px;
  min-width: 10px;
  overflow-wrap: break-word;
  padding: 15px;
  position: absolute;
  visibility: visible;
  z-index: 2000;
  border: none;
}
.el-color-alpha-slider {
  display: none;
}

.el-color-dropdown__btns {
  margin: 0px;
}
.el-color-picker__color {
  border: none;
}
.el-color-picker__color-inner {
  border-radius: 3px;
  padding: 0px;
  margin: 0px;
  svg {
    display: none;
  }
}
</style>

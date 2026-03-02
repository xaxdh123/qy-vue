<template>
  <div @click="iconClickMitt(power)" @touchstart.prevent="iconClickMitt(power)">
    <FToolTip
      v-if="selectedIcon && type.length == 0"
      :content="content"
      class="flex justify-center items-center"
    >
      <i :class="icon + menuItemStyle"></i>
    </FToolTip>
  </div>
</template>

<script setup>
import { ref } from 'vue'

import FToolTip from '@/components/drawComponents/ToolTip/index.vue'

import { iconClickMitt } from '@/utils/draw2d/Emitter.js'
import { menuItemStyle } from '@/components/drawComponents/setting'

const props = defineProps({
  content: {
    type: String
  },
  icon: {
    type: String
  },
  selectedIcon: {
    type: String
  },
  altText: {
    type: String,
    required: true
  },
  type: {
    type: Array,
    default: [],
    required: false
  },
  popoverArray: {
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
  power: {
    type: String,
    required: false
  }
})
</script>
<style lang="scss" scoped>
.disabled {
  pointer-events: none;
  opacity: 0.5;
}
</style>

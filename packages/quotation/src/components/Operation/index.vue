<template>
  <el-tooltip :placement="props.placement" :effect="props.effect">
    <template #content>
      <slot name="button"></slot>
    </template>
    <img src="@/assets/icons/svg/list.svg" class="w-3 h-3 cursor-pointer" />
  </el-tooltip>
</template>
<script setup>
import { defineProps } from 'vue'
const props = defineProps({
  //出现的位置
  placement: {
    type: String,
    default: 'left'
  },
  //主题
  effect: {
    type: String,
    default: 'light'
  }
})
</script>

<template>
  <component :is="props.view"> </component>
</template>
<script setup>
import { useId } from '@qiyin/hooks'
const props = defineProps({
  view: {
    type: Object,
    default: null
  },
  route: {
    type: Object,
    default: null
  }
})
</script>

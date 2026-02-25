<template>
  <div class="bottom-bar-wrapper bg-white fixed bottom-0">
    <render />
  </div>
</template>

<script setup>
import { h } from 'vue'
const props = defineProps({
  render: {
    type: Function,
    default: null
  }
})
const render = () => {
  return props.render ? props.render(h) : ''
}

</script>

<style lang='scss' scoped>
.bottom-bar-wrapper {
  height: 50px;
  padding: 12px;
  width: 100%;
}
</style>

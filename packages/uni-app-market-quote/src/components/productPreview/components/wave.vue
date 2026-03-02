<template>
  <div
    :style="{
      width: props.size,
      height: props.size
    }"
    class="spinner spinner--wave"
  >
    <div :style="styles" />
    <div :style="styles" />
    <div :style="styles" />
  </div>
</template>
<script setup>

const props = defineProps({
  size: {
    type: String,
    default: '30px'
  },
  background: {
    type: String,
    default: 'var(--el-color-primary)'
  }
})
const styles = computed(() => {
  return {
    border: '1px solid ' + props.background,
    width: props.size,
    height: props.size
  }
})

</script>
<style lang="scss" scoped>
  .spinner{
    * {
      line-height: 0;
      box-sizing: border-box;
    }
  }
  .spinner > div {
    background-color: transparent;
    border-radius: 100%;
    animation-fill-mode: both;
    position: absolute;
    opacity: 0;
    animation: wave-jumper 1s 0s linear infinite;
  }
  .spinner > div:nth-child(2) {
    animation-delay: 0.33333s;
  }
  .spinner > div:nth-child(3) {
    animation-delay: 0.66666s;
  }
  @keyframes wave-jumper {
    0% {
      opacity: 0;
      transform: scale(0);
    }
    5% {
      opacity: 1;
    }
    100% {
      opacity: 0;
    }
  }
</style>

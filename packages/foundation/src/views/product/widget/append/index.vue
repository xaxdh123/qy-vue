<template>
  <div>
    <append v-bind="attrs"></append>
  </div>
</template>

<script setup name="AppendWidget">
import append from '../component/index'

const attrs = useAttrs()
</script>

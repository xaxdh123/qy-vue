<template>
  <div>
    <append v-bind="attrs"></append>
  </div>
</template>

<script setup name="ProductDetail">
import append from '../component/index'

const attrs = useAttrs()
</script>
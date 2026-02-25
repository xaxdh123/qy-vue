<template>
  <div>
    <append v-bind="attrs"></append>
  </div>
</template>

<script setup name="LogisticsDotDetail">
import append from '../component/index'

const attrs = useAttrs()
</script>


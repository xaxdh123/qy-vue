<template>
  <div>
    <append v-bind="attrs"></append>
  </div>
</template>

<script setup name="WidgetDetail">
import append from '../component/index'

const attrs = useAttrs()
</script>
<template>
  <div>
    <append v-bind="attrs"></append>
  </div>
</template>

<script setup name="EditCraft">
import append from '../component/index'

const attrs = useAttrs()
</script>

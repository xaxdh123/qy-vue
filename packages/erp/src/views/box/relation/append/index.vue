<template>
  <div>
    <append v-bind="attrs" />
  </div>
</template>

<script setup lang="jsx" name="RelationAppend">
import append from '../component/newPage.vue'

const attrs = useAttrs()
</script>

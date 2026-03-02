<template>
  <div>
    <comp v-bind="attrs" />
  </div>
</template>

<script setup lang="jsx" name="CardMatchDetail">
import comp from '../edit/index'

const attrs = useAttrs()
</script>

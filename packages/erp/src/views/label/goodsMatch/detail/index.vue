<template>
  <div>
    <comp v-bind="attrs" />
  </div>
</template>

<script setup lang="jsx" name="LabelGoodsMatchDetail">
import comp from '../edit/index'

const attrs = useAttrs()
</script>

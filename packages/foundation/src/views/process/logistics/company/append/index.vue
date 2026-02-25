<template>
  <div>
   <append v-bind="attrs"></append>
  </div>
</template>

<script setup lang="jsx" name="LogisticsCompanyAppend">
import append from '../component/index'

const attrs = useAttrs()
</script>

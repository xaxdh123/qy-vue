<template>
  <c :bind="attrs" />
</template>
<script setup name="TypesettingDetail" lang="tsx">
import { useAttrs } from 'vue'
import c from '../component/index.vue'

const attrs = useAttrs()
</script>
<style lang=""></style>

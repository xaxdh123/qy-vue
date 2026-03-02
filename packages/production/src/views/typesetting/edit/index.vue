<template>
  <c :bind="attrs" type="edit" />
</template>
<script setup name="TypesettingEdit" lang="tsx">
import { useAttrs } from 'vue'
import c from '../component/index.vue'

const attrs = useAttrs()
</script>
<style lang=""></style>

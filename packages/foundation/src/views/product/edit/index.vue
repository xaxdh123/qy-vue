<template>
  <div>
    <append v-bind="attrs"></append>
  </div>
</template>

<script setup name="ProductEdit" lang="jsx">
import { useBottomBar } from '@qiyin/hooks'
import append from '../component/index'

const attrs = useAttrs()
</script>

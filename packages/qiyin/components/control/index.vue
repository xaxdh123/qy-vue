<template>
  <div>
    <el-button text @click="getRedirect">控制台</el-button>
  </div>
</template>
<script setup>
import { getSystem } from '../../utils'

function getRedirect() {
  window.open(`${getSystem('permission')}index`)
}
</script>

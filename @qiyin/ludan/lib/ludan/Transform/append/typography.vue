<template>
  <div class="flex items-center">
    <h3 class="ml-6">
      录入排版信息
    </h3>
    <el-button
      type="primary"
      class="ml-8"
      :loading="loading"
      @click="getDesign"
    >
      从点三抓取
    </el-button>
  </div>
</template> 
<script setup>
import { useRequest } from 'vue-request'

// const { run, loading } = useRequest()

function getDesign () {

}
</script>

<template>
  <div
    id="searchBox"
    class="absolute right-0 top-[50px] bg-white rounded-lg box-border p-5 w-full"
    style="box-shadow: 0 0 5px #0000001a"
  >
    <div class="mb-5">
      <div class="mb-4">
        <div class="text-xs text-[#999] mb-1">报价商品</div>
        <div
          class="text-sm px-1 py-2 cursor-pointer flex items-center hover:bg-[#f8f8f8] rounded"
          v-for="item in props.data"
          @click="toGoods(item)"
        >
          <div class="flex items-center">
            <el-image
              :src="item.sellingWareUrl"
              fit="cover"
              style="width: 32px; height: 32px; border-radius: 6px"
            />

            <span class="ml-2">{{ item.sellingWareName }}</span>
          </div>
        </div>
      </div>
    </div>
    <!-- <div class="">
      <div class="text-sm mb-1 flex items-center justify-between">
        <span>历史搜索</span
        ><button
          aria-disabled="false"
          type="button"
          class="el-button el-button--small is-text"
          @click="clearHistory"
        >
          <span class="" v-if="historyList.length"> 清除全部记录 </span>
        </button>
      </div>
      <div v-if="historyList.length">

        <div
          class="el-space el-space--horizontal"
          style="flex-wrap: wrap; align-items: center; gap: 8px"
        >
          <div class="el-space__item">
            <el-tag
              v-for="item in historyList"
              type="info"
              closable
              class="mr-2"
              @click="toSearch(item.value)"
              @close="close(item.value)"
              >{{ item.value }}</el-tag
            >
          </div>
        </div>
      </div>
      <div v-else>
        <span class="text-xs text-[#999]"> ~暂无搜索记录~ </span
        >
      </div>
    </div> -->
  </div>
</template>
<script setup>
import { defineProps, defineEmits } from 'vue'
import { useRouter, useRoute } from 'vue-router'
const props = defineProps({
  data: {
    type: Array,
    default: []
  }
})
const historyList = ref([])
const emit = defineEmits(['show', 'close'])
const router = useRouter()
const init = () => {
  if (localStorage.getItem('history')) {
    historyList.value = JSON.parse(localStorage.getItem('history'))
  }
}
const close = (val) => {
  historyList.value = historyList.value.filter((i) => i.value !== val)
  localStorage.setItem('history', JSON.stringify(historyList.value))
  emit('show')
}
const toGoods = (val) => {
  router.push({
    name: 'GoodsInfo',
    query: {
      code: val.sellingWareCode
    }
  })
  emit('close')
}
const toSearch = (val) => {
  router.push({
    path: '/search',
    query: { search: val }
  })
}
const clearHistory = () => {
  localStorage.removeItem('history')
}
init()
</script>
<style lang="scss" scoped>
:deep(.el-button) {
  &:hover {
    background: #f5f7fa !important ;
  }
}
</style>

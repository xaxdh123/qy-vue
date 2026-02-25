<template>
  <div
    class="bg-[#f5f5f5] mt-[70px] h-[calc(100%-70px)] overflow-y-auto sm:h-full"
    v-loading="loading"
    :style="{ overflowY: loading ? 'hidden' : 'auto' }"
  >
    <router-view @onLoading="onLoading" />
  </div>
</template>

<script setup name="Index" lang="jsx">
import { useRouter, useRoute } from 'vue-router'
const version = ref('3.8.4')
const router = useRouter()
const route = useRoute()
const scroll = ref()
const cateFlag = ref(false)
const divScroll = ref()

const loading = ref(false)
function goTarget(url) {
  window.open(url, '__blank')
}

const toCate = (val) => {
  router.push({
    name: 'Market',
    query: {
      cate: val.sellingWareCateCode
    }
  })
}
const reload = () => {
  if (route.name != 'Market') return
  location.href = location.href
}
// 跳转到商品详情页面
const toGoods = (val) => {
  if (route.name === GoodsInfo) {
  }
  router.push({
    name: 'GoodsInfo',
    query: {
      code: val.sellingWareCode
    }
  })
}

const onLoading = (val) => {
  loading.value = val
}

// 搜索功能
const search = (val) => {
  router.push({
    name: 'Market',
    query: {
      search: val
    }
  })
}
const toTop = () => {
  scroll.value.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}
const windowWidth = ref(window.innerWidth)
const handleResize = () => {
  windowWidth.value = window.innerWidth
}

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
const showCate = (flag) => {
  cateFlag.value = flag
}

const openGoods = () => {
  cateFlag.value = false
}
</script>
<style scoped lang="scss">
::-webkit-scrollbar {
  display: none;
}
</style>

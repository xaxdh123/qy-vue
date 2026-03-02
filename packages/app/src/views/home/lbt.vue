<template>
  <!-- 首页----为您推荐轮播图 -->
  <div class="swiper-container w-full bg-[#f8f8f8]">
    <div class="swiper-wrapper w-full">
      <div
        class="swiper-slide"
        v-for="(item, index) in dataList"
        :key="index"
        @click="push(item)"
      >
        <div class="relative cursor-pointer bg-white rounded-lg shadow-sm">
          <div class="p-4 rounded-lg bg-white">
            <div class="rounded box-border overflow-hidden"></div>
            <img :src="item.picUrl" alt="Image" />
          </div>
          <div class="px-4 pb-4">
            <div>
              <el-tag type="danger" size="small" class="mr-2">推荐</el-tag>
              <span class="text-[16px] font-bold">{{ item.picText }}</span>
            </div>
            <div
              class="min-h-[42px] mt-2 text-[#999] overflow-hidden text-[14px]"
              style="
                display: -webkit-box;
                -webkit-line-clamp: 2;
                -webkit-box-orient: vertical;
              "
            >
              {{ item.value }}
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 添加分页器、按钮等 -->
    <div class="swiper-button-next swiper-button-white"></div>
    <div class="swiper-button-prev swiper-button-white"></div>
  </div>
</template>

<script setup>
import { onMounted, defineProps } from 'vue'
import Swiper from 'swiper/bundle' // 引入 Swiper 样式和功能
import 'swiper/swiper-bundle.css'
const props = defineProps({
  data: {
    type: Array,
    default: null
  }
})
const dataList = ref([])

watch(
  () => props.data,
  () => {
    if (props.data) {
      dataList.value = props.data
      // console.log(dataList.value)
      const swiper = new Swiper('.swiper-container', {
        loop: true, // 无限循环
        slidesPerView: 'auto', // 每次显示一张图片
        spaceBetween: 20, // 图片间距

        loopedSlides: props.data.length,
        autoplay: {
          delay: 3000 // 自动播放每3秒
        },

        navigation: {
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev'
        }
      })
    }
  }
)
const push = (item) => {
  if (item.jump.jumpType == 'GC-JP-LYTZ') {
    router.push({ path: item.jump.jumpContent })
  } else if (item.jump.jumpType == 'GC-JP-TCTZ') {
    window.open(item.jump.jumpContent)
  } else if (item.jump.jumpType == 'GC-JP-WLTZ') {
    window.location.href = item.jump.jumpContent
  }
}
onMounted(() => {
  // 使用 `new Swiper()` 初始化
})
</script>

<style scoped>
.swiper-container {
  width: 100%;
  height: 448px;
}
.swiper-slide {
  width: 300px;
}
.swiper-slide img {
  width: 280px;
  height: 322px;
  object-fit: cover;
}
.swiper-button-next {
  color: #fff;
  background: rgba(0, 0, 0, 0.5);
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
  right: 0;
  &:after {
    font-size: 14px;
  }
}
.swiper-button-prev {
  color: #fff;
  background: rgba(0, 0, 0, 0.5);
  width: 50px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
  left: 0;
  &:after {
    font-size: 14px;
  }
}
</style>

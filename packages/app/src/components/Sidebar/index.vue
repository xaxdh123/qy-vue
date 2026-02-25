<template>
  <div class="fixed z-[9999] bottom-[70px] right-0">
    <div
      class="h-[90px] cursor-pointer items-center justify-center flex flex-col relative w-[82px] bg-white text-[#757575] hover:text-[#ff6700] grzx2"
      style="border: 1px solid #f5f5f5"
      @click="
        () => {
          router.push({ path: '/user/prefix' })
        }
      "
    >
      <div class="w-[30px] h-[30px] mb-[8px] grzx" />

      <span class="text-xs mt-1">个人中心</span>
    </div>
    <div
      class="h-[90px] cursor-pointer items-center justify-center flex flex-col relative w-[82px] bg-white text-[#757575] hover:text-[#ff6700] shfw2"
      style="border: 1px solid #f5f5f5"
      v-if="data['GC-PIC-GZH']"
      @mouseenter="gzhFlag = true"
      @mouseleave="gzhFlag = false"
    >
      <div class="w-[30px] h-[30px] mb-[8px] shfw" />
      <span class="text-xs mt-1">售后服务</span>
      <div
        class="absolute right-[82px] bg-black p-[1px] top-0"
        style="z-index: 99999"
        v-if="gzhFlag"
      >
        <img :src="data['GC-PIC-GZH'][0].picUrl" class="w-32 h-32" alt="" />
        <p class="text-white text-center my-2">
          {{ data['GC-PIC-GZH'][0].picText }}
        </p>
      </div>
    </div>
    <div
      class="h-[90px] cursor-pointer items-center justify-center flex flex-col w-[82px] bg-white text-[#757575] hover:text-[#ff6700] rgkf2"
      @mouseenter="fwhFlag = true"
      @mouseleave="fwhFlag = false"
      v-if="data['GC-PIC-FWDH']"
      style="border: 1px solid #f5f5f5"
    >
      <div class="w-[30px] h-[30px] mb-[8px] rgkf" />

      <span class="text-xs mt-1">人工客服</span>
      <div
        class="absolute right-[82px] bg-black p-[1px] w-[10vw] top-[180px]"
        v-if="fwhFlag"
      >
        <div class="bg-white flex justify-between p-4">
          <img class="w-[4vh] h-[4vh]" src="@/assets/images/c4.png" alt="" />
          <div class="right pl-4" style="border-left: 1px solid gray">
            <div class="text-gray-600 text-center">全国服务号</div>
            <div class="text-gray-600 mt-1">
              {{ data['GC-PIC-FWDH'][0].picText }}
            </div>
          </div>
        </div>
        <div class="text-white text-xs text-center px-2 py-1">
          在线服务时间：08:30-20:00
        </div>
      </div>
    </div>
    <div
      class="h-[90px] hover:bg-appText cursor-pointer items-center justify-center flex flex-col mt-[14px] bg-white text-[#757575] hover:text-[#ff6700] top2"
      @click="scrollToTop"
      v-if="topFlag"
      style="border: 1px solid #f5f5f5"
    >
      <div class="w-[30px] h-[30px] top" />

      <span class="text-xs mt-1">回顶部</span>
    </div>
  </div>
</template>
<script setup>
import AppAPI from '@/api/__generated__/App'
import { onMounted, ref, watch } from 'vue'
import to from 'await-to-js'
import { useRouter } from 'vue-router'
const router = useRouter()
const data = ref({})
const gzhFlag = ref(false)
const fwhFlag = ref(false)
const dhFlag = ref(false)
const topFlag = ref(false)
const top2Flag = ref(false)
const fkFlag = ref(false)

const scrollToTop = () => {
  top2Flag.value = false
  window.scrollTo({
    top: 0
  })
}
window.addEventListener('scroll', () => {
  let scrollTop = window.scrollY || document.documentElement.scrollTop

  if (scrollTop > 700) {
    topFlag.value = true
  } else {
    topFlag.value = false
  }
})

const init = async () => {
  if (window.scrollY > 700 || document.documentElement.scrollTop > 700) {
    topFlag.value = true
  } else {
    topFlag.value = false
  }
  const [err, res] = await to(
    AppAPI.getPicList({
      category: ['GC-PIC-FWDH', 'GC-PIC-GZH']
    })
  )
  if (!err) {
    data.value = res.data
  }
}

onMounted(() => {
  init()
})
</script>
<style lang="scss" scoped>
.grzx {
  background-image: url(@/assets/images/grzx.png);
  background-size: 100%;
}
.grzx2 {
  &:hover {
    .grzx {
      background-image: url(@/assets/images/grzx2.png);
    }
  }
}
.shfw {
  background-image: url(@/assets/images/shfw.png);
  background-size: 100%;
}
.shfw2 {
  &:hover {
    .shfw {
      background-image: url(@/assets/images/shfw2.png);
    }
  }
}
.rgkf {
  background-image: url(@/assets/images/rgkf.png);
  background-size: 100%;
}
.rgkf2 {
  &:hover {
    .rgkf {
      background-image: url(@/assets/images/rgkf2.png);
    }
  }
}
.top {
  background-image: url(@/assets/images/top1.png);
  background-size: 100%;
}
.top2 {
  &:hover {
    .top {
      background-image: url(@/assets/images/top2.png);
    }
  }
}
</style>

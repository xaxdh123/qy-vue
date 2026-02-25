<template>
  <div
    :class="[
      `bg-white rounded-2xl px-4 pt-6 pb-3  overflow-hidden `,
      props.title === '我最常用' ? 'w-[1130px]' : 'w-[580px]'
    ]"
  >
    <div :class="[' box-border', props.title === '我最常用' ? '' : 'p-0']">
      <div
        :class="[
          'font-bold mb-2 whitespace-nowrap ',
          props.title === '我最常用' ? '' : ''
        ]"
      >
        {{ props.title }}
      </div>
      <div class="relative overflow-hidden">
        <div>
          <div
            :class="[
              'h-[160px] flex select-none overflow-x-scroll w-full',
              props.title === '我最常用' ? '' : ''
            ]"
            ref="scrollbar"
          >
            <div class="mr-2" v-for="item in props.data" @click="toGoods(item)">
              <div
                class="w-[130px] box-border rounded-lg p-2 cursor-pointer flex flex-col items-center flex-shrink-0"
                style="border: 1px solid #e8e8e8"
              >
                <div
                  class="el-image aspect-[1] rounded w-full mb-2 hover-scale bg-white"
                >
                  <img
                    :src="item.sellingWareUrl"
                    class="el-image__inner"
                    style="object-fit: cover"
                  /><!--v-if--><!--v-if-->
                </div>
                <span
                  class="el-text is-truncated text-xs"
                  :title="item.sellingWareName"
                  >{{ item.sellingWareName }}</span
                >
              </div>
            </div>
          </div>
        </div>
        <div
          :class="[
            'absolute top-[36%] translate-y-[-50%] w-[30px] h-[30px] bg-[#0000004d] text-white rounded-full cursor-pointer flex justify-center items-center',
            sroll ? '' : 'bg-[#0000001a] text-[#999]'
          ]"
          @click="toRight(false)"
        >
          <el-icon size="16px"><ArrowLeft /></el-icon>
        </div>
        <div
          :class="[
            'absolute top-[36%] translate-y-[-50%] w-[30px] h-[30px] bg-[#0000004d] text-white rounded-full cursor-pointer flex justify-center items-center right-0',
            sroll === 512 ? 'bg-[#0000001a] text-[#999]' : ''
          ]"
          @click="toRight(true)"
        >
          <el-icon><ArrowRight /></el-icon>
        </div>

        <div class="el-scrollbar__bar is-horizontal" style="display: none">
          <div
            class="el-scrollbar__thumb"
            style="transform: translateX(58.3333%); width: 544.093px"
          ></div>
        </div>
        <div class="el-scrollbar__bar is-vertical" style="display: none">
          <div
            class="el-scrollbar__thumb"
            style="transform: translateY(0%)"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { nextTick, defineProps } from 'vue'
import { useRouter } from 'vue-router'
const props = defineProps({
  data: {
    type: Array,
    default: []
  },
  title: {
    type: String,
    default: '我最常用'
  },
  width: {
    type: Number,
    default: 900
  }
})
const router = useRouter()
const scrollbar = ref()
const sroll = ref(0)
const toRight = (flag) => {
  let num = 276
  if (props.title !== '我最常用') {
    num = 138
  }
  if (flag) {
    scrollbar.value.scrollBy({
      left: num,
      behavior: 'smooth'
    })
  } else {
    scrollbar.value.scrollBy({ left: -num, behavior: 'smooth' })
  }
  setTimeout(() => {
    sroll.value = scrollbar.value.scrollLeft
  }, 300)
}
const toGoods = (val) => {
  router.push({
    name: 'GoodsInfo',
    query: {
      code: val.sellingWareCode
    }
  })
}
</script>
<style scoped lang="scss">
::-webkit-scrollbar {
  display: none;
}
</style>

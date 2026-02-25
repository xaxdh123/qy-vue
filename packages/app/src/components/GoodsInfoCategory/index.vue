<template>
  <div
    class="w-full h-[60px] flex items-center justify-center bg-white fixed z-[102]"
    @mouseleave="hoverCategory(null)"
  >
    <div
      class="flex gap-3 w-full h-full justify-center items-center absolute z-[101]"
      style="border-bottom: 1px solid #d4d7de"
    >
      <!-- 大分类 -->
      <template v-for="item in categories">
        <div
          class="flex w-[130px] h-[36px] justify-start items-center text-sm rounded-md cursor-pointer transition-all p-2"
          @mouseenter="hoverCategory(item)"
          :class="
            selectCate && selectCate.picText == item.picText
              ? 'bg-appGreen text-white'
              : 'text-[#666]'
          "
        >
          <div
            class="w-[32px] h-[32px] mr-1 flex-shrink-0"
            :style="`background-image:url(${item.picUrl});background-size:100% auto;background-position:0 0;background-repeat:no-repeat`"
          ></div>
          <span class="truncate">
            {{ item.picText }}
          </span>
        </div>
      </template>
    </div>

    <transition name="fade">
      <div
        v-if="selectCate"
        class="absolute w-full h-[360px] top-[60px] py-8 px-[10%] bg-white flex justify-center items-center rounded-b-2xl"
      >
        <div class="h-full w-full flex">
          <div class="w-full h-full">
            <div class="grid gap-2">
              <!-- 大分类一级小分类 -->
              <div class="flex" v-if="selectCate?.sellingWare?.length">
                <div
                  class="flex items-center justify-between bg-gray-100 rounded-md text-sm font-semibold text-[#333] px-3 py-2.5 cursor-pointer min-w-[20%] mr-10"
                  @click="
                    handleSelectCate(selectCate.value, selectCate.picText)
                  "
                >
                  {{ selectCate.picText }}
                  <span
                    class="icon-[icon-park-outline--right]"
                    role="img"
                    aria-hidden="true"
                  ></span>
                </div>
                <!-- 大分类一级小分类----商品 -->
                <div
                  class="flex flex-wrap w-full text-[#666] text-sm items-center py-1.5"
                  style="border-bottom: 1px dashed #d4d7de"
                >
                  <template v-for="item in selectCate.sellingWare">
                    <div
                      class="mr-6 mb-0.5 cursor-pointer hover:text-appGreen"
                      @click="handleSelectProduct(item.sellingWareCode)"
                    >
                      {{ item.sellingWareName }}
                    </div>
                  </template>
                </div>
              </div>

              <!-- 大分类下二级分类 -->
              <template
                v-if="selectCate?.children?.length"
                v-for="item in selectCate?.children"
              >
                <div class="flex">
                  <div
                    class="flex items-center justify-between bg-gray-100 rounded-md text-sm font-semibold text-[#333] px-3 py-2.5 cursor-pointer min-w-[20%] mr-10"
                    @click="
                      handleSelectCate(item?.sellingWareCateCode, item.label)
                    "
                  >
                    {{ item.label }}
                    <span
                      class="icon-[icon-park-outline--right]"
                      role="img"
                      aria-hidden="true"
                    ></span>
                  </div>
                  <!-- 大分类下二级分类----商品 -->
                  <div
                    class="flex flex-wrap w-full text-[#666] text-sm items-center py-1.5"
                    style="border-bottom: 1px dashed #d4d7de"
                  >
                    <template v-for="item2 in item.sellingWare">
                      <div
                        class="mr-6 mb-0.5 cursor-pointer hover:text-appGreen"
                        @click="handleSelectProduct(item2?.sellingWareCode)"
                      >
                        {{ item2.sellingWareName }}
                      </div>
                    </template>
                  </div>
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </transition>
    <transition name="maskFade">
      <div
        v-if="selectCate"
        class="fixed left-0 top-[490px] w-full h-[calc(100vh-490px)] bg-black bg-opacity-40 z-[100]"
        @mouseenter="hoverCategory(null)"
      ></div>
    </transition>
  </div>
</template>

<script setup>
import AppAPI from '@/api/__generated__/App'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import to from 'await-to-js'
import { onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const categories = ref([])
const selectCate = ref()
const router = useRouter()
const form = reactive({
  category: [
    'GC-PIC-SPFLTB' // 商品分类
  ]
})

const getCategoryChildren = async () => {
  const [err, res] = await to(
    AppAPI.getSellingWareCategory({ status: parseInt('1000', 2) })
  )
  if (!err) {
    res.data.forEach((item) => {
      if (item.sellingWareIntroduce) {
        item.sellingWareIntroduce = item.sellingWareIntroduce.replace(
          /<[^>]+>/g,
          ''
        )
      }
    })
    const tree = arrayToTree(res.data, 'sellingWareCateCode')
    addPropertyToTree(tree, 'cateName', 'sellingWareCateCode')

    return tree
  }
}

const getCateList = async () => {
  const [err, res] = await to(AppAPI.getPicList(form))
  if (!err) {
    const categoryResult = res.data['GC-PIC-SPFLTB']
    const categoryChildren = await getCategoryChildren()
    // 组合数据
    categoryChildren.forEach((item1) => {
      categoryResult.forEach((item2) => {
        if (item1.value === item2.value) {
          item2.children = item1.children
          item2.sellingWare = item1.sellingWare
        }
      })
    })

    categories.value = categoryResult
    // selectCate.value = categories.value[0]

    // console.log('categories', categoryChildren, categories.value)
  }
}

const hoverCategory = (item) => {
  selectCate.value = item
}

const handleSelectCate = (item, label) => {
  router.push({
    path: '/search',
    query: { cate: item, cateName: label, search: '' }
  })
}

const handleSelectProduct = (item) => {
  console.log('商品', item)
  router.push({
    name: 'GoodsInfo',
    query: {
      code: item
    }
  })
}

onMounted(() => {
  getCateList()
})
</script>

<style lang="scss" scoped>
.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 0.3s,
    transform 0.3s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}
.fade-enter-to,
.fade-leave-from {
  opacity: 1;
  transform: translateY(0);
}

.maskFade-enter-active,
.maskFade-leave-active {
  transition: opacity 0.3s;
}

.maskFade-enter-from,
.maskFade-leave-to {
  opacity: 0;
}

.maskFade-enter-to,
.maskFade-leave-from {
  opacity: 1;
}
</style>

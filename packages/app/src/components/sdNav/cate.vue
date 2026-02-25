<template>
  <div class="flex h-full">
    <div
      class="w-[380px] flex-shrink-0 h-[100%] bg-[#fafafd] pl-[100px] pt-5 pb-5 box-border flex flex-col animate__faster"
    >
      <div class="text-[24px] font-bold pb-5">全部产品</div>
      <el-scrollbar>
        <!-- 分类栏 -->
        <div
          v-for="item in categories"
          :key="item.value"
          @mouseenter="
            () => {
              goodsList = item.sellingWare
              childrenCate = item.children
              selectCate = item
            }
          "
          :class="[
            'text-[14px] py-1 rounded px-[20px] mr-[20px] cursor-pointer flex items-center relative my-2 transition-all',
            selectCate?.value === item.value
              ? 'bg-appGreen '
              : 'hover:bg-appGreen hover:text-white'
          ]"
        >
          <div class="flex justify-center items-center gap-0.5">
            <div
              class="min-w-[32px] min-h-[32px] w-[32px] h-[32px] max-w-[32px] max-h-[32px] flex items-center justify-center rounded-md transition-all duration-300 overflow-visible"
              style="transform-origin: center"
              :style="{
                transform:
                  selectCate?.value === item.value ? 'scale(1.2)' : 'scale(1)',
                transition: 'transform 0.3s cubic-bezier(0.4,0,0.2,1)',
                transformOrigin: 'center'
              }"
            >
              <span
                class="w-full h-full"
                :style="`background-image:url(${item.picUrl});background-size:100% auto;background-position:0 0;background-repeat:no-repeat`"
              ></span>
            </div>

            <div>
              {{ item.picText }}
            </div>
          </div>
        </div>
      </el-scrollbar>
    </div>
    <div class="pl-[40px] pt-[20px] pr-[100px] flex-grow bg-white">
      <div class="h-full">
        <el-scrollbar>
          <!-- 一级分类外部容器 -->
          <div class="my-2 flex" v-if="selectCate?.sellingWare?.length">
            <!-- 分类名称 -->
            <div class="w-[100px] flex-shrink-0 mr-4 py-2 line-height-[1]">
              <el-text class="mx-1">{{ selectCate.picText }}</el-text>
            </div>

            <!-- 一级分类商品大容器 -->
            <div>
              <!-- 商品容器 -->
              <span
                class="title w-[150px] h-[60px] p-3 inline-flex items-center rounded-lg text-[14px] mx-2 mb-3 cursor-pointer hover:bg-gray-100"
                v-for="item in selectCate.sellingWare"
                @click="toGoods(item)"
              >
                <div
                  class="min-w-[40px] min-h-[40px] w-[40px] h-[40px] max-w-[40px] max-h-[40px] flex items-center justify-center rounded-md bg-white border border-gray-200"
                >
                  <el-image
                    :src="item.sellingWareUrl"
                    fit="cover"
                    class="w-full h-full object-cover rounded-md"
                  >
                    <!-- 加载中 -->
                    <template #placeholder>
                      <div
                        class="w-full h-full flex items-center justify-center bg-gray-100 animate-pulse"
                      >
                        <svg
                          class="w-6 h-6 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            class="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            stroke-width="4"
                          ></circle>
                          <path
                            class="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v8H4z"
                          ></path>
                        </svg>
                      </div>
                    </template>

                    <!-- 加载失败 -->
                    <template #error>
                      <div
                        class="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400"
                      >
                        加载失败
                      </div>
                    </template>
                  </el-image>
                </div>
                <div
                  class="mx-1 h-[40px] w-full flex items-center overflow-hidden"
                >
                  <el-text class="line-clamp-2 w-full">
                    {{ item.sellingWareName }}
                  </el-text>
                </div>
              </span>
            </div>
          </div>

          <!-- 分割线 -->
          <el-divider
            style="margin: 0"
            border-style="dashed"
            v-if="
              selectCate?.sellingWare?.length &&
              selectCate.children?.length !== 0
            "
          />

          <!-- 二级分类及以下 外部容器 -->
          <div class="mt-2" v-for="(cate, index) in selectCate.children">
            <div class="flex">
              <!-- 分类名称 -->
              <div class="w-[100px] flex-shrink-0 mr-4 py-2 line-height-[1]">
                <el-text class="mx-1">{{ cate.cateName }}</el-text>
              </div>

              <!-- 二级分类及以下商品大容器 -->
              <div>
                <!-- 商品容器 -->
                <span
                  class="title w-[150px] h-[60px] px-3 py-2 inline-flex items-center rounded-lg text-[14px] mx-2 mb-3 cursor-pointer hover:bg-gray-100"
                  v-for="item in cate.sellingWare"
                  @click="toGoods(item)"
                >
                  <div
                    class="min-w-[40px] min-h-[40px] w-[40px] h-[40px] max-w-[40px] max-h-[40px] flex items-center justify-center rounded-md bg-white border border-gray-200"
                  >
                    <el-image
                      :src="item.sellingWareUrl"
                      fit="cover"
                      class="w-full h-full object-cover rounded-md"
                    >
                      <!-- 加载中 -->
                      <template #placeholder>
                        <div
                          class="w-full h-full flex items-center justify-center bg-gray-100 animate-pulse"
                        >
                          <svg
                            class="w-6 h-6 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              class="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              stroke-width="4"
                            ></circle>
                            <path
                              class="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v8H4z"
                            ></path>
                          </svg>
                        </div>
                      </template>

                      <!-- 加载失败 -->
                      <template #error>
                        <div
                          class="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400"
                        >
                          加载失败
                        </div>
                      </template>
                    </el-image>
                  </div>
                  <div
                    class="mx-1 h-[40px] w-full flex items-center overflow-hidden"
                  >
                    <el-text class="line-clamp-2 w-full">
                      {{ item.sellingWareName }}
                    </el-text>
                  </div>
                </span>
              </div>
            </div>
            <el-divider
              style="margin: 0"
              border-style="dashed"
              v-if="index !== selectCate.children.length - 1"
            />
          </div>
        </el-scrollbar>
      </div>
    </div>
  </div>
</template>
<script setup>
import AppAPI from '@/api/__generated__/App'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import to from 'await-to-js'
import { onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
const router = useRouter()
const route = useRoute()
const categories = ref([])
const cateList = ref([])
const categories2 = ref([])
const goodsList = ref([])
const childrenCate = ref([])
const selectCate = ref({})
const form = reactive({
  category: [
    'GC-PIC-SPFLTB' // 商品分类
  ]
})
const emit = defineEmits(['openGoods'])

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
    selectCate.value = categories.value[0]

    // console.log('categories', categoryChildren, categories.value)
  }
}

const toGoods = (val) => {
  emit('openGoods')
  router.push({
    name: 'GoodsInfo',
    query: {
      code: val.sellingWareCode
    }
  })
}
onMounted(() => {
  getCateList()
})
</script>

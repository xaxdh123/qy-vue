<template>
  <div class="min-h-screen flex flex-col">
    <div class="flex-1 px-[200px] my-10">
      <div class="text-xs">
        根据您搜索的关键字“
        <span class="text-appGreen">{{
          route?.query?.cateName ? route.query.cateName : route.query.search
        }}</span>
        ”，为您查找到以下相关信息
      </div>
      <!-- 搜索结果 -->
      <div v-if="goodsList.length">
        <div v-for="cate in goodsList">
          <div class="relative mt-5">
            <div class="el-tabs el-tabs--top custom-tabs">
              <div class="el-tabs__content">
                <div
                  id="pane-1"
                  class="el-tab-pane"
                  role="tabpanel"
                  aria-hidden="false"
                  aria-labelledby="tab-1"
                ></div>
              </div>
              <div class="el-tabs__header is-top">
                <div class="el-tabs__nav-wrap is-top">
                  <!---->
                  <div class="el-tabs__nav-scroll">
                    <div
                      class="el-tabs__nav is-top"
                      role="tablist"
                      style="transform: translateX(0px)"
                    >
                      <div
                        class="el-tabs__active-bar is-top"
                        style="width: 72px; transform: translateX(0px)"
                      ></div>
                      <div
                        class="el-tabs__item is-top is-active"
                        id="tab-1"
                        aria-controls="pane-1"
                        role="tab"
                        aria-selected="true"
                        tabindex="0"
                      >
                        {{ cate[0].sellingWareCateName
                        }}<!---->
                      </div>
                    </div>
                  </div>
                </div>
                <!---->
              </div>
            </div>
            <span class="text-xs absolute bottom-[20px] right-0">
              共找到 <span class="color-danger">{{ cate.length }}</span> 个产品
            </span>
          </div>
          <div class="grid gap-5" style="grid-template-columns: repeat(5, 1fr)">
            <div
              class="bg-white p-4 box-border cursor-pointer goods flex flex-col items-center"
              style="border: 1px solid #e8e8e8"
              v-for="item in cate"
              @click="toGoods(item)"
            >
              <div class="w-full aspect-square mb-2 overflow-hidden">
                <el-image
                  class="w-full h-full object-cover rounded-xl"
                  :src="item.sellingWareUrl"
                  fit="cover"
                />
              </div>
              <div class="text-center text-sm">{{ item.sellingWareName }}</div>
            </div>
          </div>
          <!----><!---->
        </div>
      </div>
      <div v-else class="flex justify-center items-center py-[80px]">
        <div>
          <img
            src="@/assets/images/icon-search.png"
            alt=""
            class="w-[174px] h-[174px]"
          />
          <div class="mt-5 text-gray-400 text-center">未查询到结果</div>
        </div>
      </div>
    </div>
    <!-- <bottom class="w-full"></bottom> -->
  </div>
</template>
<script setup>
import AppAPI from '@/api/__generated__/App'
import bottom from '@/components/sdBottom/index.vue'
import { useRouter, useRoute } from 'vue-router'
import to from 'await-to-js'
import { watch } from 'vue'

const route = useRoute()
const router = useRouter()
const goodsList = ref([])
const form = reactive({
  page: 1,
  pageSize: 20,
  conditions: '',
  code: '',
  category: [],
  type: '',
  togetherType: '',
  orgCode: '',
  sellingWareIntroduce: '',
  sellingWareTypeCode: ''
})
const init = async () => {
  getGoods()
}
const getGoods = async () => {
  // 如果搜索的内容是空的 直接给空的goodsList
  if (
    route?.query?.search?.trim() === '' &&
    route?.query?.cate?.trim() === ''
  ) {
    goodsList.value = []
    return
  }
  const body = {
    ...form,
    category: route.query.cate ? [route.query.cate] : [],
    conditions: route.query.search.trim(),
    curStatus: parseInt('1000', 2)
  }
  const [err, res] = await to(AppAPI.getSellingWareList(body))
  if (!err) {
    const groupedData = res.data.records.reduce((acc, item) => {
      const key = item.sellingWareCateCode
      if (!acc[key]) {
        acc[key] = []
      }
      acc[key].push(item)
      return acc
    }, {})
    goodsList.value = Object.values(groupedData)
    // console.log(goodsList.value)
  }
}
const toGoods = (val) => {
  router.push({
    name: 'GoodsInfo',
    query: {
      code: val.sellingWareCode
    }
  })
}
watch(
  () => route.query.search,
  () => {
    getGoods()
  }
)
init()
</script>
<style lang="scss" scoped>
.goods {
  &:hover {
    box-shadow: 0 0 5px #0000001a;
  }
}
</style>

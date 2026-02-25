<template>
  <div class="bg-white h-[100px]">
    <div class="w-[1226px] mx-auto flex justify-between sm:w-full">
      <div>
        <img
          src="@/assets/images/LOGO2.png"
          class="w-[56px] mt-[22px] h-[56px]"
          alt=""
        />
      </div>
      <div class="w-[850px] flex pl-[30px] h-[88px] pt-[12px] sm:w-full">
        <div
          class="w-[127px] text-center cursor-pointer px-[10px] pt-[26px] pb-[38px] relative h-[88px]"
          @mouseenter="cateFlag = true"
          @mouseleave="cateFlag = false"
          v-if="props.isAll"
        >
          全部商品分类
          <div
            class="absolute top-[88px] -left-[100px] z-[999999]"
            v-if="cateFlag"
          >
            <HoverCategory @cateCode="toCate"></HoverCategory>
          </div>
        </div>
        <div
          v-else
          class="w-[127px] text-center cursor-pointer px-[10px] pt-[26px] pb-[38px] relative h-[88px]"
        ></div>
        <div
          v-for="item in categories2"
          class="text-[16px] hover:text-[#ff6700] cursor-pointer px-[10px] pt-[26px] pb-[38px] relative"
          @mouseenter="
            () => {
              cateGoods = item.sellingWare
              hoverCate = true
            }
          "
          @mouseleave="hoverCate = false"
        >
          {{ item.cateName }}
        </div>
      </div>
      <div class="w-[296px] mt-[25px] h-[50px]">
        <el-input
          v-model="conditions"
          placeholder="请输入商品名称"
          class="input-with-select"
          style="width: 296px; height: 50px"
          @keydown.enter="search"
        >
          <template #append>
            <el-button
              class="search"
              :icon="Search"
              style="width: 52px"
              @click="search"
            />
          </template>
        </el-input>
      </div>
    </div>
  </div>
  <div
    class="absolute top-[128px] w-full bg-white z-[999999999] text-[12px] h-[229px] overflow-hidden"
    v-if="hoverCate"
    @mouseleave="hoverCate = false"
    @mouseenter="hoverCate = true"
    style="border-top: solid 1px #e0e0e0"
  >
    <div class="w-[1226px] mx-auto overflow-hidden">
      <div
        v-for="(item, index) in cateGoods"
        class="w-[204px] pt-[35px] px-[12px] text-center relative inline-block cursor-pointer"
        @click="toGoods(item)"
      >
        <div class="w-[160px] mx-auto mb-[16px] h-[110px]">
          <img
            :src="item.sellingWareUrl"
            alt=""
            class="w-full h-full object-contain"
          />
        </div>
        <div class="h-[20px] leading-[20px] text-[#333]">
          {{ item.sellingWareName }}
        </div>
        <div class="h-[20px] leading-[20px] text-[#ff6700]">
          定制品需前往详情查看价格
        </div>
        <div
          class="w-[1px] absolute top-[35px] left-0 bg-[#e0e0e0] h-[100px]"
          v-if="index != 0"
        ></div>
      </div>
    </div>
  </div>
</template>
<script setup>
import AppAPI from '@/api/__generated__/App'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import HoverCategory from '@/components/hoverCategory'
import { defineEmits, defineProps, onMounted } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { useRoute, useRouter } from 'vue-router'
import to from 'await-to-js'

const route = useRoute()
const router = useRouter()
const props = defineProps({
  isAll: {
    type: Boolean,
    default: true
  }
})
const emit = defineEmits(['search', 'toCate', 'toGoods'])
const categories = ref([])
const categories2 = ref([])
const cateList = ref([])
const conditions = ref('')
const hoverCate = ref(false)
const cateFlag = ref(false)
const cateGoods = ref([])
const logo = ref('')
const getCateList = async () => {
  const [err, res] = await to(
    AppAPI.getSellingWareCategory({ status: parseInt('1000', 2) })
  )
  if (!err) {
    cateList.value = res.data
    const tree = arrayToTree(res.data, 'sellingWareCateCode')
    addPropertyToTree(tree, 'cateName', 'sellingWareCateCode')
    categories.value = tree
    categories2.value = []
    res.data.forEach((item, index) => {
      if (item.sellingWare?.length > 6 && categories2.value.length < 6) {
        categories2.value.push(item)
      }
    })
  }
}
const search = () => {
  emit('search', conditions.value)
}
const toCate = (val) => {
  router.push({
    name: 'Market',
    query: {
      cate: val.sellingWareCateCode
    }
  })
}
const toGoods = (val) => {
  console.log(11111)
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
    console.log(route.query.search)
    conditions.value = route.query.search
  },
  { immediate: true }
)
const init = async () => {
  getCateList()
  const res = await AppAPI.getPicList({ category: ['GC-PIC-LOGO'] })
  if (res.data['GC-PIC-LOGO']) {
    logo.value = res.data['GC-PIC-LOGO'][0].picUrl
  }
}
onMounted(() => {
  init()
})
</script>

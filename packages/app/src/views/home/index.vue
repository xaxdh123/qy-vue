<template>
  <!-- 商城首页 -->
  <div class="bg-[#f8f8f8] h-full" ref="scroll">
    <!-- 轮播图 -->
    <el-carousel
      class="h-[665px] w-full relative lbt"
      v-if="data['GC-PIC-LBT']"
      arrow="never"
      ref="carousel"
      indicator-position=""
      outside="none"
      :motion-blur="true"
    >
      <el-carousel-item
        v-for="item in data['GC-PIC-LBT']"
        :key="item"
        style="height: 665px"
      >
        <img
          :src="item.picUrl"
          alt=""
          class="cursor-pointer h-[665px] w-full"
          @click="push(item)"
        />
      </el-carousel-item>
      <div
        @click="
          () => {
            carousel.prev()
          }
        "
        class="w-[27px] h-[44px] cursor-pointer absolute top-[300px] hidden left-3 left"
      >
        <el-icon size="32"><ArrowLeftBold /></el-icon>
      </div>
      <div
        @click="
          () => {
            carousel.next()
          }
        "
        class="w-[27px] h-[44px] cursor-pointer absolute top-[300px] hidden right-3 right"
      >
        <el-icon size="32"><ArrowRightBold /></el-icon>
      </div>
    </el-carousel>

    <!-- 内容区 -->
    <div class="px-[100px] pb-5 pt-6">
      <!-- 我的常用 新品上线 用户栏 -->
      <div
        class="flex justify-between w-full mb-5"
        v-if="user().userInfo?.userName"
        :class="!data['GC-PIC-LBT'] ? 'mt-[60px]' : ''"
      >
        <div class="flex justify-between w-full overflow-hidden">
          <gdt class="mr-3" :data="gdtList"></gdt>
          <gdt :data="gdtList2" title="新品上线"></gdt>
        </div>
        <!-- <userInfo></userInfo> -->
      </div>

      <!-- 分类栏标签 -->
      <div
        class="grid gap-[10px] cursor-pointer"
        style="grid-template-columns: repeat(10, minmax(80px, 1fr))"
      >
        <div
          :class="[
            'h-[48px] rounded-[6px] text-[14px] box-border bg-white relative cate text-[#333]',
            item.value == selectCate?.sellingWareCateCode
              ? '!bg-[#1890ff] text-[#fff]'
              : ''
          ]"
          style="transition: all 0.3s ease"
          @click="selectCateData(item)"
          v-for="(item, index) in data['GC-PIC-SPFLTB']"
        >
          <div class="flex justify-center items-center gap-2 h-full">
            <div
              class="min-w-[30px] min-h-[30px] w-[30px] h-[30px] max-w-[30px] max-h-[30px] flex items-center justify-center rounded-md"
            >
              <span
                class="w-full h-full"
                :style="`
                    background-image:url(${item.picUrl});
                    background-size:100%;
                    transition: all .3s ease;
                    background-position: 0 ${
                      item.value == selectCate?.sellingWareCateCode
                        ? '-60px'
                        : '-30px'
                    };
                    background-repeat:no-repeat`"
              ></span>
            </div>

            <div>
              {{ item.picText }}
            </div>
          </div>
          <!-- <div
                class="flex items-center h-full w-full justify-center gap-2"
                style="border: 1px solid red"
              >
                <span
                  v-if="data['GC-PIC-SPFLTB']"
                  class="w-[32px] h-[32px]"
                  :style="`background-image:url(${
                    item.picUrl
                  });background-size:100% auto;transition: all .3s ease;;background-position: 0 ${
                    item.value == selectCate?.sellingWareCateCode
                      ? '128px'
                      : '64px'
                  }`"
                ></span>
                <span>{{ item.picText }}</span>
              </div> -->

          <!-- 小箭头 -->
          <div
            class="absolute bottom-[-12px] left-[50%] w-0 h-0 border-[5px] border-solid border-transparent border-t-[#1890ff]"
            :style="{
              transform: 'translateX(-50%)',
              borderTopWidth: '10px',
              opacity: item.value === selectCate?.sellingWareCateCode ? 1 : 0
            }"
          ></div>
          <!-- <div
              class="absolute bottom-[-8px] left-[50%] w-0 h-0 border-[14px 8px 14px 8px] border-solid"
              :style="{
                transitionDelay: '.1s',
                transform: 'translate(-50%, 0)',
                opacity:
                  item.sellingWareCateCode === selectCate.sellingWareCateCode ? 1 : 0,
                borderColor: 'transparent',
                borderTopColor: ' #1890ff',
              }"
            ></div> -->
        </div>
      </div>

      <!-- 分类栏子级 -->
      <div class="mt-4">
        <div class="flex text-sm">
          <div class="pt-1 mr-1 flex-shrink-0">分类：</div>
          <div class="flex items-start">
            <!-- 全部分类 -->
            <div
              :class="[
                'flex-shrink-0 px-[16px] py-[5px] mr-4 rounded cursor-pointer text-[#666] ',
                selectCate2 ? 'hover:bg-[#f3f3f3] ' : 'bg-[#d6d6d6] text-black'
              ]"
              @click="selectCateData2(null)"
            >
              全部
            </div>

            <!-- 细分类 -->
            <div
              class="flex flex-wrap"
              v-if="selectCate && Array.isArray(selectCate.children)"
            >
              <div
                :class="[
                  ' px-[16px] py-[5px] mr-4 rounded cursor-pointer text-[#666] ',
                  selectCate2?.sellingWareCateCode === item.sellingWareCateCode
                    ? 'bg-[#d6d6d6] text-black'
                    : 'hover:bg-[#f3f3f3] '
                ]"
                v-for="item in selectCate.children"
                @click="selectCateData2(item)"
              >
                {{ item.cateName }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 商品列表 -->
      <div class="grid grid-cols-6 gap-7 mt-10">
        <!-- 商品大容器 -->
        <div
          class="relative rounded-lg overflow-hidden shadow-sm bg-white cursor-pointer goods h-[450px]"
          @click="toGoods(item)"
          v-for="item in goodsList"
        >
          <!-- 商品遮罩 -->
          <div
            class="w-full h-full bg-[rgba(0,0,0,.4)] absolute top-0 left-0 z-[1] zz opacity-0"
          ></div>

          <!-- 商品图片 -->
          <el-image
            style="width: 100%; height: 260px"
            :src="item.sellingWareUrl"
            fit="cover"
          >
            <template #placeholder>
              <div
                class="w-full h-full flex items-center justify-center bg-gray-100"
              >
                <el-icon><Picture /></el-icon>
                <span class="ml-2 text-gray-400">加载中...</span>
              </div>
            </template>
            <template #error>
              <div
                class="w-full h-full flex items-center justify-center bg-gray-100"
              >
                <el-icon><Picture /></el-icon>
                <span class="ml-2 text-gray-400">加载失败</span>
              </div>
            </template>
          </el-image>
          <div class="bg-white p-3 relative content">
            <!-- 商品名称 -->
            <div>
              <span class="text-[16px] font-bold">{{
                item.sellingWareName
              }}</span>
            </div>

            <!-- 商品详情 -->
            <div class="min-h-[42px] mt-2 desc">
              <div
                class="min-h-[30px] mt-2 text-[#999] overflow-hidden text-[14px]"
                style="
                  display: -webkit-box;
                  -webkit-line-clamp: 2;
                  -webkit-box-orient: vertical;
                "
              >
                {{ item.sellingWareIntroduce }}
              </div>
            </div>

            <!-- 商品星级 -->
            <div class="mt-1 flex items-center">
              <div
                class="el-rate is-disabled mr-[4px]"
                role="slider"
                aria-label="rating"
                aria-valuenow="5"
                aria-valuemin="0"
                aria-valuemax="5"
                tabindex="0"
                style="--el-rate-void-color: #e8e8e8; --el-rate-icon-size: 14px"
              >
                <img
                  src="@/assets/images/xx.png"
                  class="w-[14px] h-[14px]"
                  alt=""
                />
                <img
                  src="@/assets/images/xx.png"
                  class="w-[14px] h-[14px]"
                  alt=""
                />
                <img
                  src="@/assets/images/xx.png"
                  class="w-[14px] h-[14px]"
                  alt=""
                />
                <img
                  src="@/assets/images/xx.png"
                  class="w-[14px] h-[14px]"
                  alt=""
                />
                <img
                  src="@/assets/images/xx.png"
                  class="w-[14px] h-[14px]"
                  alt=""
                />
              </div>
              <span class="number-font text-[#FF4D4F]">5.0</span
              ><span class="text-xs text-[#999] ml-2">(0)</span>
            </div>
          </div>
          <div
            class="absolute bottom-0 left-0 w-full h-[260px] opacity-0 flex items-end justify-center z-10 button"
            style="
              background: linear-gradient(0deg, #fff 40px, transparent 120px);
              transition: all 0.3s ease;
            "
          >
            <div class="py-10">
              <div
                class="px-6 py-2 rounded cursor-pointer text-white bg-[var(--app-green)] hover:bg-[var(--el-color-primary-light-5)] text-base select-none"
              >
                立即下单
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="my-10 text-center">
        <span class="text-[#999] text-xs">已经到达底部了~</span>
      </div>
    </div>

    <!-- 为您推荐 -->
    <div class="px-[100px] py-5 pb-10">
      <div class="mb-5">
        <span class="font-bold text-[18px]">为您推荐</span>
        <span class="text-sm text-[#999] ml-2">为您推荐精选热门商品</span>
      </div>
      <div class="relative overflow-hidden bg-white">
        <lbt :data="data['GC-PIC-HOT']"></lbt>
      </div>
    </div>
    <!-- 服务承诺 -->
    <div
      class="flex justify-around items-center border-[0] border-t border-[#E8E8E8] border-solid"
      v-if="fwcnList?.length"
    >
      <template v-for="item in fwcnList">
        <div class="flex flex-col items-center py-10">
          <div class="w-20 h-20 flex items-center justify-center mb-2">
            <img class="w-full h-fuw-full" :src="item.picUrl" alt="" />
          </div>
          <div class="text-[18px] font-bold">{{ item.picText }}</div>
          <div class="text-sm text-[#999] mt-1 text-[12px]">
            {{ item.value }}
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
<script setup>
import AppAPI from '@/api/__generated__/App'
import { useRouter, useRoute } from 'vue-router'
import to from 'await-to-js'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { nextTick, onMounted } from 'vue'
import gdt from './gdt.vue'
import lbt from './lbt.vue'
import userInfo from './user.vue'
import user from '@/store/modules/userInfo'
const form = reactive({
  category: [
    'GC-PIC-LBT', // 轮播图
    'GC-PIC-GZH', // 公众号
    'GC-PIC-HOT', // 热门商品
    'GC-PIC-GSJS', // 公司介绍
    'GC-PIC-MORE', // 更多
    'GC-PIC-GSJSLOGO', // 公司介绍logo
    'GC-PIC-GS', // 公司
    'GC-PIC-MOREP', // 更多产品
    'GC-PIC-FWCN', // 更多产品
    'GC-PIC-SPFLTB' // 商品分类
  ]
})
const loading = ref(false)
const data = ref({})
const cateFlag = ref(false)
const selectCate = ref({})
const selectCate2 = ref()
const categories = ref([])
const cateList = ref([])
const carousel = ref()
const goodsList = ref([])
const scroll = ref()
const divScroll = ref(0)
const router = useRouter()
const route = useRoute()
const gdtList = ref([])
const gdtList2 = ref([])
const fwcnList = ref([])

const init = async () => {
  loading.value = true
  // 获取图片列表数据
  getCateList()
  const [err, res] = await to(AppAPI.getPicList(form))
  if (!err) {
    data.value = res.data

    // 处理热门商品数据
    if (data.value['GC-PIC-HOT']) {
      // data.value['GC-PIC-HOT'].forEach((item) => {
      //   // let arr = item.picText.split(',')
      //   // item.picText = arr[0]
      //   // item.text = arr[1]
      // })
    }

    // 处理服务承诺数据
    if (data.value['GC-PIC-FWCN']) {
      fwcnList.value = data.value['GC-PIC-FWCN']
    }

    // 处理更多产品数据
    // if (data.value["GC-PIC-MOREP"]) {
    //   data.value["GC-PIC-MOREP"].forEach((item, index) => {
    //     let arr = item.picText.split(",");
    //     item.picText = arr[0];
    //     item.text = arr[1];
    //     if (index === 0) {
    //       first.value = item;
    //     }
    //     if (index != 0 && index < 9) {
    //       moreProduct.value.push(item);
    //     }
    //     if (index > 9) {
    //       loadProduct.value.push(item);
    //     }
    //   });
    // }

    // 处理公司介绍数据
    if (data.value['GC-PIC-GSJS']) {
      data.value['GC-PIC-GSJS'].map((i) => {
        i.flag = false
      })
    }
    if (data.value['GC-PIC-SPFLTB']) {
      // console.log(data.value['GC-PIC-SPFLTB'])
      selectCate.value =
        (await findCategoryByCode(data.value['GC-PIC-SPFLTB'][0].value)) ?? []
      const cateCodes = extractCateCodes(selectCate.value)

      // await nextTick()
      // await getGoodsList(cateCodes)

      // 加载之后默认选择第一个
      await nextTick(() => {
        if (data.value?.['GC-PIC-SPFLTB']?.[0]) {
          selectCateData(data.value['GC-PIC-SPFLTB'][0])
        }
      })
    }
  }
  await nextTick()
  await getGoodsList()

  if (route.query.move) {
    moveScroll()
  }

  loading.value = false
}
const getGoodsList = async (cate = null) => {
  const [err, res] = await to(
    AppAPI.getSellingWareList({
      page: 1,
      pageSize: cate ? 999 : 20,
      conditions: '',
      code: '',
      category: cate ? cate : [],
      type: '',
      togetherType: '',
      orgCode: '',
      sellingWareIntroduce: '',
      sellingWareTypeCode: '',
      curStatus: parseInt('1000', 2)
    })
  )
  if (!err) {
    if (cate) {
      res.data.records.forEach((item) => {
        if (item.sellingWareIntroduce) {
          item.sellingWareIntroduce = item.sellingWareIntroduce.replace(
            /<[^>]+>/g,
            ''
          )
        }
      })
      goodsList.value = res.data.records
    } else {
      res.data.records.forEach((item, index) => {
        if (index < 10) {
          gdtList.value.push(item)
        } else {
          gdtList2.value.push(item)
        }
      })
      gdtList.value = res.data.records
    }
  }
}
const getCateList = async () => {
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

    categories.value = tree
  }
}
const selectCateData = async (val) => {
  selectCate2.value = null
  const findCategoryByCodeResult = findCategoryByCode(val.value)

  if (findCategoryByCodeResult) {
    selectCate.value = findCategoryByCodeResult
  } else {
    selectCate.value = {
      sellingWareCateCode: val.value,
      parentCateCode: '',
      cateName: val.picText,
      sortNo: val.sortNo,
      isDel: val.isDel,
      sellingWare: [],
      children: [],
      label: val.picText,
      value: val.value
    }
  }

  const cateCodes = extractCateCodes(selectCate.value)
  await getGoodsList(cateCodes)

  moveScroll()
}
const extractCateCodes = (category) => {
  let codes = []
  if (category?.sellingWareCateCode) {
    codes.push(category.sellingWareCateCode)
  }
  if (category?.children && category.children.length > 0) {
    category.children.forEach((child) => {
      codes = codes.concat(extractCateCodes(child))
    })
  }
  return codes
}
const moveScroll = () => {
  // nextTick(() => {
  //   let num
  //   if (user().userInfo?.userName) {
  //     if (!data.value['GC-PIC-LBT']) {
  //       num = 0
  //     } else {
  //       num = 850
  //     }
  //   } else {
  //     num = 600
  //   }
  //   window.scrollTo({
  //     top: num,
  //     behavior: 'smooth'
  //   })
  // })
}
const findCategoryByCode = (code) => {
  const stack = Array.isArray(categories.value) ? [...categories.value] : []
  while (stack.length) {
    const category = stack.pop()
    if (category.sellingWareCateCode === code) {
      return category
    }
    if (Array.isArray(category.children) && category.children.length > 0) {
      stack.push(...category.children)
    }
  }
  return null
}
const selectCateData2 = async (val) => {
  selectCate2.value = val
  if (val) {
    const cateCodes = extractCateCodes(val)
    await getGoodsList(cateCodes)
  } else {
    const cateCodes = extractCateCodes(selectCate.value)
    await getGoodsList(cateCodes)
  }
}
const extractSellingWare = (arr) => {
  let result = []
  const traverse = (data) => {
    if (Array.isArray(data)) {
      data.forEach((item) => {
        if (item.sellingWare && Array.isArray(item.sellingWare)) {
          result = result.concat(item.sellingWare)
        }
        if (item.children && Array.isArray(item.children)) {
          traverse(item.children)
        }
      })
    }
  }
  traverse(arr)
  return result
}
onMounted(() => {
  scroll.value.addEventListener('scroll', () => {
    divScroll.value = scroll.value.scrollTop
  })
  init()
})
const toTop = () => {
  divScroll.value = 0
}
const toGoods = (val) => {
  window.open('/goodsInfo?code=' + val.sellingWareCode)
  // router.push({
  //   name: "GoodsInfo",
  //   query: {
  //     code: val.sellingWareCode,
  //   },
  // });
}
</script>
<style lang="scss" scoped>
::-webkit-scrollbar {
  display: none;
}
:deep(.el-carousel__indicators) {
  display: none;
}
.cate {
  &:hover {
    box-shadow: 0 0 10px #6464641a;
  }
}
.goods {
  position: relative;
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 0 20px #6464641a;
    background: rgba(0, 0, 0, 0.4);

    .content {
      position: absolute;
      width: 100%;
      height: 240px;
      transform: translateY(-40px);
      z-index: 1;
      border-radius: 6px;
      opacity: 1;
      transition: all 0.3s ease;
    }
    .button {
      opacity: 1;
      transform: translateY(0);
      transition: all 0.3s ease;
    }
    .zz {
      opacity: 1;
      transition: all 0.3s ease;
    }
  }

  &:not(:hover) {
    transform: translateY(0);

    .content {
      opacity: 0.8;
      transition: all 0.3s ease;
    }
    .button {
      opacity: 0;
      transform: translateY(20px);
      transition: all 0.3s ease;
    }
    .zz {
      opacity: 0;
      transition: all 0.3s ease;
    }
  }
}

// 为子元素添加初始状态
.content {
  opacity: 0.8;
  transition: all 0.3s ease;
}

.button {
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.3s ease;
}

.zz {
  opacity: 0;
  transition: all 0.3s ease;
}
.lbt {
  &:hover {
    .left {
      display: block;
    }
    .right {
      display: block;
    }
  }
}
.propduct {
  &:hover {
    .cateDialog {
      top: 0;
    }
  }
}
</style>

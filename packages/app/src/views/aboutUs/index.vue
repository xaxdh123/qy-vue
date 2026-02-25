<template>
  <div class="min-h-screen bg-appBgColor flex flex-col w-full">
    <div class="flex-1 flex h-auto">
      <!-- 菜单 -->
      <div
        class="h-[calc(100%-235px)] w-[85vw] mt-[70px] mx-auto flex py-10 items-start"
      >
        <div
          class="w-[270px] bg-white p-5 rounded min-h-[45vh] menuList"
          style="box-shadow: 0px 0px 6px rgba(0, 0, 0, 0.12)"
        >
          <el-menu
            ref="menuRef"
            :default-active="activeItem"
            class="el-menu-vertical-demo"
            @open="handleMenuOpen"
            @close="handleMenuClose"
            @select="handleMenuSelect"
          >
            <MenuItem :data="categoryList"></MenuItem>
          </el-menu>
        </div>

        <!-- 新闻详情 -->
        <div
          class="w-[1300px] bg-white rounded ml-5"
          style="box-shadow: 0px 0px 6px rgba(0, 0, 0, 0.12)"
          v-loading="newsLoading"
        >
          <!-- 标头面包签 -->
          <div
            class="py-4 mb-3 pl-5 flex items-center gap-1 text-[#666] text-sm min-h-[53px]"
            style="border-bottom: 1px solid #dcdfe6"
          >
            <template
              v-for="(item, idx) in selectedCategory"
              :key="item.cateCode"
            >
              <span
                @click="breadTagClick(item)"
                class="hover:text-blue-500 transition-colors cursor-pointer"
              >
                {{ item.cateName }}
              </span>
              <span v-if="idx !== selectedCategory.length - 1" class="mx-1"
                >&gt;</span
              >
              <span v-else>
                <span v-if="newsDetail?.title" class="mx-1 flex"
                  >&gt;
                  <div class="ml-2">
                    {{ newsDetail.title }}
                  </div>
                </span>
              </span>
            </template>
          </div>

          <transition name="fade-slide" mode="out-in">
            <!-- 新闻列表区 -->
            <div
              class="mb-6 min-h-[55vh] relative"
              style="border: 1px solid transparent"
              v-if="!newsDetail"
            >
              <div v-if="newsResult?.length">
                <template v-for="(item, index) in newsResult">
                  <div
                    class="flex items-center gap-6 pl-10 py-4 hover:bg-gray-100 transition-all duration-200 cursor-pointer items-item-content"
                    @click="handleClickNews(item)"
                  >
                    <div
                      class="flex flex-col items-center justify-center select-none"
                    >
                      <div class="text-[#666] text-[56px]">
                        <span>{{ parseTime(item.createTime, '{d}') }}</span>
                      </div>
                      <div class="text-[#999] text-[18px]">
                        <span>{{ parseTime(item.createTime, '{y}') }}</span>
                        <span>{{ parseTime(item.createTime, '{m}') }}</span>
                      </div>
                    </div>
                    <div class="flex flex-col">
                      <div class="text-[#666] mb-1">
                        {{ item.title }}
                      </div>
                      <div class="text-[#999] text-sm">
                        {{ item.content }}
                      </div>
                    </div>
                  </div>
                  <el-divider
                    v-if="index != newsResult.length - 1"
                    border-style="dashed"
                    style="margin: 0px 2%; width: 96%"
                  />
                </template>
                <div class="flex justify-center mt-8">
                  <pagination
                    layout="prev, pager, next"
                    v-show="total > 0"
                    v-model:page="queryForm.page"
                    v-model:limit="queryForm.pageSize"
                    :total="total"
                    @pagination="
                      handleCategorySelect(
                        selectedCategory[selectedCategory.length - 1].cateCode
                      )
                    "
                  />
                </div>
              </div>

              <template v-else-if="addressList?.length">
                <div class="grid grid-cols-3 gap-6 px-6 py-6">
                  <div
                    v-for="item in addressList"
                    :key="item.companyTitle"
                    class="rounded-2xl h-[150px] flex items-center justify-center transition-all duration-200 cursor-pointer bg-[#F8F8F8] border-solid border-[1px] border-transparent p-5 hover:bg-[#F3F9FF] hover:border-solid hover:border-[1px] hover:border-[#d1e9ff]"
                  >
                    <!-- 公司 Logo -->
                    <el-image
                      :src="item.companyIcon"
                      fit="contain"
                      class="w-24 h-24 rounded-md bg-white border flex-shrink-0 mr-4"
                      :preview-src-list="[item.companyIcon]"
                      :initial-index="0"
                      loading="lazy"
                      hide-on-click-modal
                    />

                    <!-- 公司信息 -->
                    <div class="flex-1 min-w-0">
                      <div class="text-xl leading-7 text-[#333] line-clamp-3">
                        {{ item.companyTitle }}
                      </div>
                      <div class="text-sm leading-5 text-[#666] line-clamp-3">
                        电话：{{ item.companyPhone }}
                      </div>
                      <div class="text-sm leading-5 text-[#666] line-clamp-3">
                        地址：{{ item.companyAddr }}
                      </div>
                    </div>
                  </div>
                </div>
              </template>
              <template v-else>
                <div
                  class="flex items-center gap-6 text-[#666] text-sm w-full h-full justify-center"
                >
                  该分类暂无内容
                </div>
              </template>
            </div>

            <!-- 新闻详情区 -->
            <!-- 新闻详情区 -->
            <div
              class="mb-6 px-5 min-h-[55vh]"
              style="border: 1px solid transparent"
              v-else
            >
              <!-- 文件预览区域 -->
              <div v-if="newsDetail?.fileUrl" class="mt-6">
                <!-- 图片预览 -->
                <div v-if="newsDetail.fileType === 2" class="max-w-2xl">
                  <el-image
                    :src="newsDetail.fileUrl"
                    :preview-src-list="[newsDetail.fileUrl]"
                    fit="contain"
                  />
                </div>

                <!-- PDF 预览 -->
                <div v-else-if="newsDetail.fileType === 1" class="w-full">
                  <iframe
                    :src="newsDetail.fileUrl"
                    class="w-full border border-gray-200 rounded-lg"
                    :style="{ height: pdfHeight + 'px' }"
                    title="PDF预览"
                    @load="onPdfLoad"
                  ></iframe>
                </div>

                <!-- 视频预览 -->
                <div v-else-if="newsDetail.fileType === 0" class="max-w-4xl">
                  <video
                    :src="newsDetail.fileUrl"
                    controls
                    class="w-full max-h-96 rounded-lg"
                    preload="metadata"
                  >
                    您的浏览器不支持视频播放
                  </video>
                </div>
              </div>

              <div
                v-if="newsDetail?.detailContent"
                v-html="newsDetail?.detailContent"
                class="rich-content"
              ></div>

              <!-- 只有 detailContent 和 fileUrl 都为空时才显示 -->
              <div
                class="flex justify-center items-center text-[#666]"
                v-if="!newsDetail?.detailContent && !newsDetail?.fileUrl"
              >
                暂无内容
              </div>
            </div>
          </transition>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, nextTick, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { AppAPI, CategoryAPI } from '@/api/__generated__'
import to from 'await-to-js'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import MenuItem from './components/MenuItem.vue'
import Sidebar from '@/components/sdSidebar/index.vue'

const route = useRoute()
const categoryList = ref([])
const selectedCategory = ref([])
const newsLoading = ref(false)
const newsResult = ref([])
const newsDetail = ref(null)
const addressList = ref([])
const menuRef = ref(null)
const scrollContainer = ref(null)

const queryForm = ref({
  page: 1,
  pageSize: 10,
  code: '',
  conditions: '',
  category: [],
  type: '',
  required: '',
  startTime: '',
  endTime: ''
})

const total = ref(0)

// 记录当前选中的索引路径，如[0,1]表示第0个的第1个子项
const activeItem = ref()
function findCategoryPath(indexPath) {
  let currentList = categoryList.value
  const path = []
  for (const code of indexPath) {
    const node = currentList.find((item) => item.cateCode === code)
    if (!node) break
    path.push(node)
    currentList = node.children || []
  }
  return path
}

const findPathByCode = (code) => {
  function dfs(list, target, path) {
    for (const node of list) {
      const newPath = [...path, node.cateCode]
      if (node.cateCode === target) {
        return newPath
      }
      if (node.children && node.children.length) {
        const res = dfs(node.children, target, newPath)
        if (res) return res
      }
    }
    return null
  }
  return dfs(categoryList.value, code, []) || []
}
const handleMenuOpen = (val) => {
  console.log(val)
}
const handleMenuClose = (val) => {
  console.log(val)
}
const handleMenuSelect = (index, indexPath, item) => {
  queryForm.value = {
    page: 1,
    pageSize: 10,
    code: '',
    conditions: '',
    category: [],
    type: '',
    required: '',
    startTime: '',
    endTime: ''
  }
  if (indexPath?.length > 1) {
    selectedCategory.value = [
      {
        cateCode: 'CO-LJYZC',
        parentCateCode: 'CO-GSGK',
        cateName: '了解与支持',
        sortNo: 1,
        isDel: 0,
        children: [],
        label: '了解与支持',
        value: 'CO-GSJJ'
      }
    ]
    selectedCategory.value = [...findCategoryPath(indexPath).slice(1)]
    handleCategorySelect(index)
  }
}

const handleCategorySelect = async (item) => {
  newsLoading.value = true
  newsDetail.value = null
  addressList.value = null
  newsResult.value = null

  if (item == 'CO-LXWM') {
    const [err, res] = await to(AppAPI.getAddrList())
    if (!err) {
      addressList.value = res.data
      newsLoading.value = false
    }
    return
  }

  if (item == 'CO-GSJJ') {
    const [err, res] = await to(
      AppAPI.getNewsList({
        page: 0,
        pageSize: 10,
        code: '',
        conditions: '',
        category: ['CO-GSJJ'],
        type: '',
        required: '',
        startTime: '',
        endTime: ''
      })
    )
    const gsjjList = res.data.records
    if (gsjjList?.length) {
      const [err, res] = await to(
        AppAPI.getNewsDetail(gsjjList[0].companyNewsId)
      )
      if (!err) {
        newsDetail.value = res.data
        newsDetail.value.title = null
      }
    }
    newsLoading.value = false
    return
  }

  queryForm.value.category = [item]
  const [err, res] = await to(AppAPI.getNewsList(queryForm.value))
  if (!err) {
    newsResult.value = res.data.records
    total.value = res.data.total
  }
  newsLoading.value = false
}

const breadTagClick = async (item) => {
  if (item.label === '了解与支持') {
    handleMenuSelect(item.value, findPathByCode(item.value))
    await nextTick()
    activeItem.value = item.value
    await nextTick()
  } else {
    handleCategorySelect(item.cateCode)
  }
}

async function init() {
  const [err, res] = await to(AppAPI.getCategoryList('companyInfo'))
  if (!err) {
    const tree = arrayToTree(res.data, 'cateCode')
    addPropertyToTree(tree, 'cateName', 'cateCode')
    categoryList.value = tree.find(
      (item) => item.cateCode === 'CO-LJYZC'
    ).children

    const cateCode = route.query.cateCode
    handleMenuSelect(cateCode, findPathByCode(cateCode))
    activeItem.value = cateCode
  }
}

watch(
  () => route.query.cateCode,
  (val) => {
    handleMenuSelect(val, findPathByCode(val))
    activeItem.value = val
  }
)
const handleClickNews = async (item) => {
  newsLoading.value = true
  newsResult.value = null
  const [err, res] = await to(AppAPI.getNewsDetail(item.companyNewsId))
  if (!err) {
    console.log(res.data)
    newsDetail.value = res.data
    newsLoading.value = false
  }

  newsLoading.value = false
}
onMounted(() => {
  init()
})
</script>
<style scoped lang="scss">
.items-item-content {
  border-left: 1px solid transparent;
  transition: all 0.3s ease;
  line-height: 1;
  &:hover {
    border-left: 5px solid var(--app-green);
    padding-left: 70px;
  }
}

.menuList {
  :deep(.el-menu) {
    @apply border-r-0;
  }

  :deep(.el-menu--inline) {
    background-color: white !important;
  }

  :deep(.el-menu-item) {
    border-radius: 4px;
    margin: 4px;
  }

  :deep(.el-sub-menu__title) {
    border-radius: 4px;
    height: 50px;
  }

  :deep(.el-menu-item.is-active) {
    background-color: var(--app-green) !important;
    color: white;
  }
}

:deep(.rich-content img) {
  @apply max-w-full h-auto block rounded-md;
}

:deep(.rich-content iframe) {
  @apply w-full block rounded-md;
  aspect-ratio: 16/9; /* 16:9 宽高比 */
}

/* 淡入淡出 + 滑动过渡动画 */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}
.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
.fade-slide-enter-to,
.fade-slide-leave-from {
  opacity: 1;
  transform: translateY(0);
}
</style>

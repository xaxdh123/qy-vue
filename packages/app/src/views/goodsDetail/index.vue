<template>
  <!-- 个人中心----首页 -->
  <div class="w-[1226px] mx-auto my-[40px] h-full">
    <div class="flex items-start">
      <!-- 左侧导航 -->
      <div
        class="w-60 bg-white shadow-12 rounded-lg overflow-hidden min-h-[84vh]"
      >
        <div class="p-5">
          <div class="text-center">
            <h2 class="text-3xl font-bold text-gray-800 mb-6">
              <!-- {{ currentNavLabel }} -->
              个人中心
            </h2>
          </div>

          <nav class="space-y-2">
            <template v-for="item in navList" :key="item.name">
              <div
                @click="handleNavClick(item.path)"
                class="flex items-center gap-3 p-3 rounded-lg transition-all duration-200 cursor-pointer"
                :class="[
                  nowRoute === item.path
                    ? 'text-white bg-appGreen font-medium'
                    : 'text-gray-700  hover:bg-gray-100'
                ]"
              >
                <el-icon
                  :size="20"
                  class="align-middle leading-none flex-shrink-0"
                >
                  <component :is="item.icon" />
                </el-icon>
                <span class="align-middle leading-none text-base">{{
                  item.label
                }}</span>
              </div>
            </template>
          </nav>
        </div>
      </div>
      <!-- 右侧内容 -->
      <div class="flex-1 w-[962px] min-h-[80vh]">
        <!-- 订单列表 -->
        <RouterView></RouterView>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import {
  User,
  Document,
  Location,
  Wallet,
  Timer,
  Medal
} from '@element-plus/icons-vue'

import useSettingsStore from '@/store/modules/settings'

const route = useRoute()
const router = useRouter()

// 导航项配置
const navList = [
  { name: 'Prefix', label: '我的主页', path: '/user/prefix', icon: User },
  { name: 'MyOrder', label: '我的订单', path: '/user/myOrder', icon: Document },
  {
    name: 'AdressList',
    label: '地址管理',
    path: '/user/adressList',
    icon: Location
  },
  { name: 'TopUp', label: '账户余额', path: '/user/topUp', icon: Wallet },
  {
    name: 'Transaction',
    label: '交易记录',
    path: '/user/transaction',
    icon: Timer
  },
  { name: 'Integral', label: '积分记录', path: '/user/integral', icon: Medal }
]

// 计算当前路由
const nowRoute = computed(() => route.path)

// 处理导航点击
const handleNavClick = (path) => {
  router.push(path)
}

// 计算当前菜单label
// const currentNavLabel = computed(() => {
//   const current = navList.find((item) => item.path === route.path)
//   return current ? current.label : '个人中心'
// })
</script>

<style lang="scss" scoped>
.el-menu {
  border: none;
  background: none;
}
</style>

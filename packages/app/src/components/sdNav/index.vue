<template>
  <!-- 商城首页-------菜单栏内容 -->
  <div
    ref="topNav"
    :class="[
      'fixed top-0 w-[100vw] px-[20px] box-border z-[122] h-[70px] ',
      route.name !== 'Index' ? '!bg-[#fff] shadow-sm' : '',
      panelHover ? '!bg-[#fff]' : ''
    ]"
  >
    <div class="flex items-center h-full">
      <div class="w-[120px] flex">
        <img
          v-if="data"
          :src="data.picUrl"
          class="w-[34px] h-[34px] cursor-pointer"
          alt=""
          @click="toIndex"
        />
      </div>

      <!-- 菜单栏 -->
      <div
        class="ml-[30px] flex items-center flex-shrink-0 h-full product"
        @mouseenter="panelHover = true"
        @mouseleave="closeMenu"
      >
        <div
          v-for="item in menuList"
          :key="item.value"
          class="text-[#666] h-full flex items-center cursor-pointer"
          @mouseenter="openMenu(item.value)"
          @click="handleMenuClick(item)"
        >
          <div
            :class="[
              'rounded-[20px] text-[14px] px-[18px] py-[9px] my-0 mx-[10px] relative transition-colors duration-200',
              activeMenu === item.value
                ? 'bg-appGreen text-[#fff]'
                : 'hover:bg-appGreen hover:text-white'
            ]"
          >
            <span>{{ item.label }}</span>
          </div>
        </div>
      </div>

      <div class="flex justify-end items-center flex-grow">
        <div class="max-w-[620px] min-w-[300px] mr-5 flex-grow relative">
          <div
            class="bg-[#fff] h-[40px] rounded-[50px] flex items-center justify-center p-1 box-border relative"
            style="outline: 1px solid #e8e8e8; transition: all 0.3s ease"
          >
            <el-icon class="ml-2" size="20" color="#666"><Search /></el-icon>
            <el-input
              placeholder="搜索产品"
              v-model="search"
              @input="searchGoods"
              @keydown.enter="changeSearch"
              @blur="closeBox"
              @focus="searchGoods"
            ></el-input>
            <el-dropdown>
              <div class="flex">
                <el-button-group class="flex" style="display: flex">
                  <el-button
                    type="primary"
                    @click="changeSearch"
                    class="hover:!bg-appGreen"
                    style="
                      border-radius: 50px 0 0 50px;
                      border-right: none;
                      padding-right: 0;
                      font-size: 14px;
                      border-color: #333;
                      border: none;
                    "
                    >搜索产品</el-button
                  >
                  <el-button
                    class="hover:!bg-appGreen"
                    type="primary"
                    :icon="ArrowDown"
                    style="
                      width: 32px;
                      height: 32px;
                      font-size: 12px;
                      outline: none;
                      border-radius: 0 50px 50px 0;
                      border-left: none;
                      border-color: #333;
                      border: none;
                    "
                  />
                </el-button-group>
              </div>
              <!-- <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item style="font-size: 12px"> 搜产品</el-dropdown-item>
                    <el-dropdown-item style="font-size: 12px">搜全站</el-dropdown-item>
                  </el-dropdown-menu>
                </template> -->
            </el-dropdown>
            <SearchBox
              v-if="dialogFlag4"
              :data="goodsList"
              @close="dialogFlag4 = false"
            ></SearchBox>
          </div>
        </div>

        <!-- <el-tooltip
          class="box-item"
          effect="dark"
          content="文件设计"
          placement="bottom"
        >
          <div
            class="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#f2f2f288] cursor-pointer"
            @click="open"
          >
            <el-icon size="24px"><Files /></el-icon>
          </div>
        </el-tooltip> -->
        <el-tooltip
          class="box-item"
          effect="dark"
          content="我的订单"
          placement="bottom"
        >
          <div
            class="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#f2f2f288] cursor-pointer"
            @click="toCenter"
          >
            <el-icon size="24px"><Document /></el-icon>
          </div>
        </el-tooltip>
        <!-- <div class="flex items-center">
            <el-tooltip class="box-item" effect="dark" placement="bottom">
              <div
                class="w-9 h-9 ml-4 border-2 border-solid border-[#333] box-border rounded-full flex items-center justify-center cursor-pointer bg-white"
              >
                <img

                  class="w-[26px] h-[26px] rounded-full"
                  src="@/assets/images/tx.png"
                  alt=""
                />
              </div>
            </el-tooltip>
          </div> -->
        <div class="flex items-center">
          <el-popover
            class="box-item"
            effect="light"
            placement="bottom"
            width="338px"
            :popper-style="{
              background:
                ' linear-gradient(180deg,var(--el-color-primary-light-5), #fff 80px)'
            }"
            v-if="user().userInfo?.userName"
          >
            <template #reference>
              <div
                class="w-9 h-9 ml-4 border-2 border-solid border-appGreen box-border rounded-full flex items-center justify-center cursor-pointer bg-white"
              >
                <img
                  v-if="user().userInfo?.userAvatar"
                  class="w-full h-full rounded-full"
                  :src="user().userInfo?.userAvatar"
                  alt=""
                />
                <img
                  v-else
                  class="w-full h-full rounded-full"
                  src="@/assets/images/tx.png"
                  alt=""
                />
              </div>
            </template>

            <div class="text-[12px]">
              <div class="flex items-center mb-2">
                <span
                  class="text-[18px] font-bold text-[#000000] mr-2 line-clamp-1 grow"
                  >{{ user().userInfo?.userName }}</span
                >
                <span
                  class="rounded-full px-2 py-[2px] cursor-pointer flex-shrink-0 ml-2"
                  style="
                    background: linear-gradient(90deg, #fff, var(--app-green));
                  "
                  ><span
                    class="text-12px text-[#612500]"
                    @click="
                      () => {
                        router.push({ path: '/user/prefix' })
                      }
                    "
                    >个人中心</span
                  ></span
                >
              </div>
              <el-divider border-style="dashed" class="!my-2" />
              <div class="mt-2">
                <div
                  class="flex items-center px-3 py-2.5 my-1 cursor-pointer rounded hover:bg-gray-200/30"
                  @click="
                    () => {
                      router.push({ path: '/user/prefix' })
                    }
                  "
                >
                  <el-icon size="16px"><User /></el-icon>
                  <span class="ml-2 flex-grow">账号中心</span>
                  <el-icon size="12px"><ArrowRight /></el-icon>
                </div>
                <div
                  class="flex items-center px-3 py-2.5 my-1 cursor-pointer rounded hover:bg-gray-200/30"
                  @click="
                    () => {
                      router.push({ path: '/user/myOrder' })
                    }
                  "
                >
                  <el-icon size="16px"><Document /></el-icon>
                  <span class="ml-2 flex-grow">订单管理</span>
                  <el-icon size="12px"><ArrowRight /></el-icon>
                </div>

                <div
                  class="flex items-center px-3 py-2.5 my-1 cursor-pointer rounded hover:bg-gray-200/30"
                  @click="
                    () => {
                      router.push({ path: '/user/topUp' })
                    }
                  "
                >
                  <el-icon size="16px"><Wallet /></el-icon>
                  <span class="ml-2 flex-grow">我的钱包</span>
                  <el-icon size="12px"><ArrowRight /></el-icon>
                </div>
              </div>
              <el-divider border-style="dashed" class="!my-2" />
              <div
                class="flex items-center px-3 py-2.5 my-1 cursor-pointer rounded text-red-300"
                @click="logout"
              >
                <span class="i-hugeicons-logout-04"></span>
                <span class="ml-2 flex-grow">退出登录</span>
                <el-icon size="12px"><ArrowRight /></el-icon>
              </div>
            </div>
          </el-popover>
          <el-button text v-else @click="login"> 登录 </el-button>
        </div>
      </div>
    </div>

    <teleport to="body">
      <!-- 首页菜单栏展开的内容 - 预渲染所有组件 -->
      <!-- 遮罩层 -->
      <transition name="fade">
        <div
          v-if="activeMenu"
          class="fixed left-0 top-[70px] w-full h-[calc(100vh-70px)] bg-black bg-opacity-40 z-[120]"
          @mouseenter="closeMenu"
        ></div>
      </transition>

      <transition name="menu-slide-fade">
        <!-- 菜单内容 -->
        <div
          v-if="activeMenu"
          class="fixed top-[70px] left-0 z-[121] w-full overflow-hidden transition-all duration-300 ease-in-out rounded-b-2xl"
          :style="{ height: menuHeight + 'px' }"
          @mouseenter="panelHover = true"
          @mouseleave="closeMenu"
        >
          <!-- 预渲染所有菜单组件 -->
          <div v-show="activeMenu === 'cate'" class="h-full">
            <cate />
          </div>
          <div v-show="activeMenu === 'dialog1'" class="bg-white h-full">
            <Dialog />
          </div>
          <div v-show="activeMenu === 'dialog2'" class="bg-white h-full">
            <Dialog2 />
          </div>
          <div v-show="activeMenu === 'dialog3'" class="bg-white h-full">
            <Dialog3 />
          </div>
        </div>
      </transition>
    </teleport>
  </div>
</template>
<script setup>
import Dialog from './dialog.vue'
import Dialog2 from './dialog2.vue'
import Dialog3 from './dialog3.vue'
import { useRouter, useRoute } from 'vue-router'
import cate from './cate.vue'
import { ArrowDown } from '@element-plus/icons-vue'
import AppAPI from '@/api/__generated__/App'
import user from '@/store/modules/userInfo'
import { getToken, removeToken } from '@/utils/auth'
import to from 'await-to-js'
import { defineEmits, defineProps, nextTick, onMounted } from 'vue'
import SearchBox from './searchBox.vue'
import useAppStore from '@/store/modules/app'
import { ElMessageBox } from 'element-plus'
import { LoginDialog } from '@/components/Login'

const dialogFlag = ref(false)
const dialogFlag2 = ref(false)
const dialogFlag3 = ref(false)
const dialogFlag4 = ref(false)
const cateFlag = ref(false)
const router = useRouter()
const route = useRoute()
const topNav = ref()
const data = ref({})
const search = ref('')
const goodsList = ref([])

// 定义路由守卫变量，便于移除
let removeRouteGuard = null

const menuList = [
  { label: '产品中心', value: 'cate' },
  // { label: '供应链', value: 'dialog1' },
  { label: '服务与支持', value: 'dialog2' },
  { label: '了解与支持', value: 'dialog3' }
]

const activeMenu = ref(null)
const panelHover = ref(false)

const menuHeight = computed(() => {
  if (!activeMenu.value) return 0
  if (activeMenu.value === 'cate') return 600
  return 360
})

function openMenu(val) {
  activeMenu.value = val
  panelHover.value = true
}
function closeMenu() {
  panelHover.value = false
  setTimeout(() => {
    if (!panelHover.value) activeMenu.value = null
  }, 120)
}

const emit = defineEmits(['showCate', 'moveScroll'])
const getUserInfo = async () => {
  const [err, res] = await to(AppAPI.getMarketUser())

  if (!err) {
    user().getUserInfo(res.data)
  }
}
const login = () => {
  LoginDialog.show()
    .then(() => {})
    .catch(() => {})
}
const toCenter = () => {
  router.push({ path: '/user/myOrder' })
}
const init = async () => {
  if (getToken() && user().userInfo.userName == null) {
    getUserInfo()
  }
  await nextTick()
  data.value = await useAppStore().getLogo()

  // const [err, res] = await to(AppAPI.getPicList({ category: ['GC-PIC-LOGO'] }))
  // if (!err) {
  //   data.value = res.data
  // }

  if (route.query.search) {
    search.value = route.query.search
  }
}

const handleMenuClick = (item) => {
  if (item.value === 'dialog3') {
    router.push({
      name: 'About',
      query: {
        cateCode: 'CO-GSJJ'
      }
    })
    closeMenu()
    return
  }
  if (item.value === 'dialog2') {
    router.push({
      name: 'Service'
    })
    closeMenu()
    return
  }
  if (item.value === 'cate') {
    moveScroll()
    closeMenu()
  }
}
const moveScroll = () => {
  if (route.name === 'Index') {
    emit('moveScroll')
  } else {
    router.push({
      path: '/index',
      query: {
        move: 1
      }
    })
    closeMenu()
  }
}

const open = () => {
  window.open('/design')
}
const changeSearch = () => {
  if (user()?.userInfo?.userPhone) {
    if (localStorage.getItem('history')) {
      let arr = JSON.parse(localStorage.getItem('history')).filter(
        (i) => i.id === user().userInfo.userPhone
      )
      arr = [...arr, { value: search.value, id: user().userInfo.userPhone }]
      arr = arr.filter(
        (item, index, self) =>
          index === self.findIndex((t) => t.value === item.value)
      )
      localStorage.setItem('history', JSON.stringify(arr))
    } else {
      let item = [{ value: search.value, id: user().userInfo.userPhone }]
      localStorage.setItem('history', JSON.stringify(item))
    }
    if (search.value?.trim()) {
      router.push({
        path: '/search',
        query: { search: search.value }
      })
    }
  } else {
    if (search.value?.trim()) {
      router.push({
        path: '/search',
        query: { search: search.value }
      })
    }
  }
}
const searchGoods = async () => {
  if (search.value == '') {
    goodsList.value = []
    return
  }

  const body = {
    page: 1,
    pageSize: 10,
    code: '',
    category: [],
    type: '',
    togetherType: '',
    orgCode: '',
    sellingWareIntroduce: '',
    sellingWareTypeCode: '',
    conditions: search.value,
    curStatus: parseInt('1000', 2)
  }
  const [err, res] = await to(AppAPI.getSellingWareList(body))
  if (!err) {
    goodsList.value = res.data.records
    dialogFlag4.value = true
  }
}
const closeBox = () => {
  setTimeout(() => {
    dialogFlag4.value = false
  }, 100)
}
const toIndex = () => {
  router.push({
    path: '/index'
  })
}
const logout = async () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(async () => {
      let path = route.path
      for (let key in route.query) {
        path = path + `?${key}=${route.query[key]}`
      }
      const [err, res] = await to(AppAPI.logout())
      if (!err) {
        removeToken()
        user().removeUserInfo()
        const whiteList = [
          '/login',
          '/design',
          '/register',
          '/index',
          '/market',
          '/goodsInfo',
          '/aboutUs',
          '/about',
          '/service',
          '/',
          '/cut',
          '/draw',
          '/random'
        ]
        const currentPath = router.currentRoute.value.path
        if (!whiteList.includes(currentPath)) {
          router.replace('/')
        }
        // router.push({
        //   path: '/login',
        //   query: {
        //     redirect: path
        //   }
        // })
      }
    })
    .catch(() => {})
}

let scrollHandler = null

onMounted(async () => {
  await nextTick()
  init()

  // 注册 afterEach 路由守卫
  removeRouteGuard = router.afterEach(() => {
    activeMenu.value = null
    panelHover.value = false
  })
})
// 监听 route 变化
watch(
  () => route.name,
  (name) => {
    if (name === 'Index') {
      addScrollListener()
    } else {
      removeScrollListener()
    }
  },
  { immediate: true }
)
function addScrollListener() {
  // 防止重复绑定
  if (scrollHandler) return

  scrollHandler = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop

    if (scrollTop > 0 || cateFlag.value) {
      topNav.value.style.background = '#fff'
      topNav.value.style.boxShadow = 'rgba(0, 0, 0, .05) 0px 0px 10px'
    } else {
      topNav.value.style.background = 'rgba(255, 255, 255, 0)'
      topNav.value.style.boxShadow = 'rgba(0, 0, 0, 0) 0px 0px 10px'
    }
  }

  window.addEventListener('scroll', scrollHandler)
}

function removeScrollListener() {
  if (scrollHandler) {
    window.removeEventListener('scroll', scrollHandler)
    scrollHandler = null
  }
}

onBeforeUnmount(() => {
  // 页面卸载时移除路由守卫，避免内存泄露
  if (removeRouteGuard) removeRouteGuard()
})
</script>
<style lang="scss" scoped>
:deep(.el-input__wrapper) {
  box-shadow: none;
}
:deep(.el-button) {
  &:hover {
    color: #fff;
  }
}
.menu-slide-fade-enter-active,
.menu-slide-fade-leave-active {
  transition:
    transform 0.4s cubic-bezier(0.4, 0, 0.2, 1),
    opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
.menu-slide-fade-enter-from,
.menu-slide-fade-leave-to {
  /* 从上方完全移出（高度可用100%或具体px） */
  transform: translateY(-100%);
  opacity: 0;
}
.menu-slide-fade-enter-to,
.menu-slide-fade-leave-from {
  /* 回到原位 */
  transform: translateY(0);
  opacity: 1;
}
</style>

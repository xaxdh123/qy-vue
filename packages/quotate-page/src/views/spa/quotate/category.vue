<template>
  <div class="h-full">
    <slot name="header" />
    <el-scrollbar class="h-full" wrap-class="scrollbar-wrapper" ref="scroll">
      <el-menu
        background-color="rgb(242, 242, 242)"
        class="h-full"
        :default-active="route.query.code"
        @select="handleSelect"
        @open="open"
        unique-opened
      >
        <el-menu-item index="">
          <div class="flex justify-between w-full items-center">
            <div class="flex items-center">
              <el-icon><House /></el-icon> <span>首页</span>
            </div>
          </div>
        </el-menu-item>
        <div class="px-2 mb-0.5">
          <el-input
            size="small"
            placeholder="产品搜索"
            v-model="searchStr"
          ></el-input>
        </div>
        <menu-item
          v-for="(item, index) in filteredData"
          :item="item"
          :openCode="openCode"
          :key="item.sellingWareCateCode || item.sellingWareCode || index"
        ></menu-item>
      </el-menu>
    </el-scrollbar>
  </div>
</template>
<script setup>
import { HomeFilled, House } from '@element-plus/icons-vue'
import menuItem from './menuItem'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
})
const route = useRoute()
const emit = defineEmits(['select'])
const openCode = ref('')
const scroll = ref(null)
const searchStr = ref('')

function filterData(data, keyword) {
  if (!keyword) return data.map((item) => item._custom?.value ?? item)
  const lowerKeyword = keyword.toLowerCase()
  return data
    .map((item) => {
      item = item._custom?.value ?? item
      if (item.cateName) {
        const children = item.children ? filterData(item.children, keyword) : []
        const sellingWare = item.sellingWare
          ? item.sellingWare.filter((w) =>
              w.sellingWareName?.toLowerCase().includes(lowerKeyword)
            )
          : []
        if (
          item.cateName.toLowerCase().includes(lowerKeyword) ||
          children.length > 0 ||
          sellingWare.length > 0
        ) {
          if (
            (item.children && children !== item.children) ||
            (item.sellingWare && sellingWare !== item.sellingWare)
          ) {
            return { ...item, children, sellingWare }
          }
          return item
        }
        return null
      }
      if (item.sellingWareName) {
        return item.sellingWareName.toLowerCase().includes(lowerKeyword)
          ? item
          : null
      }
      return null
    })
    .filter(Boolean)
}

const filteredData = computed(() => filterData(props.data, searchStr.value))
const handleSelect = (...args) => {
  if (!args[0]) {
    return emit('index')
  }
  const { code } = route.query
  if (code === args[0]) return
  emit('select', args)
}
const open = (index) => {
  openCode.value = index
}
</script>
<style scoped lang="scss">
:deep(.el-menu-item *) {
  vertical-align: top;
}
:deep(.el-sub-menu__title) {
  height: 32px;
}
:deep(.el-menu-item) {
  height: 40px;
}
</style>

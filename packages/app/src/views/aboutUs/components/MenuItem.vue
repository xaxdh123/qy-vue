<template>
  <div>
    <template v-for="(item, index) in data" :key="item.cateCode">
      <!-- 情况一：有子集 -->
      <ElSubMenu
        v-if="item.children && item.children.length > 0"
        :index="item.cateCode"
      >
        <template #title>
          <span
            class="icon-[icon-park-outline--folder-close] mr-2 text-base mb-0.5"
            role="img"
            aria-hidden="true"
          ></span>
          <!-- <i :class="item.icon"></i> -->
          <span>{{ item.label }}</span>
        </template>
        <MenuItem :data="item.children" />
      </ElSubMenu>
      <!-- 情况二：无子集 -->
      <ElMenuItem v-else :index="item.cateCode">
        <span
          class="icon-[icon-park-outline--doc-success] mr-2 text-base mb-0.5"
          role="img"
          aria-hidden="true"
        ></span>
        <span>{{ item.label }}</span>
      </ElMenuItem>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ElSubMenu, ElMenuItem } from 'element-plus'
import MenuItem from './MenuItem.vue'
defineProps<{
  data: Array<{
    cateCode: string
    label: string
    children?: any[]
  }>
}>()
</script>

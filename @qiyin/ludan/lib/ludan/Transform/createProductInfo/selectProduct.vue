<template>
  <slot name="header" />
  <el-scrollbar class="h-full" wrap-class="scrollbar-wrapper" ref="scroll">
    <el-menu
      background-color="rgb(242, 242, 242)"
      class="h-full"
      @select="handleSelect"
      @open="open"
      :unique-opened="true"
      :style="{
        '--el-menu-item-height': '40px',
        '--el-menu-sub-item-height': '40px'
      }"
    >
      <menu-item
        v-for="(item, index) in props.data"
        :item="item"
        :openCode="openCode"
      ></menu-item>
    </el-menu>
  </el-scrollbar>
</template>
<script setup>
import to from 'await-to-js'
import menuItem from './menuItem'
import { RequestAPI } from '@api/index'
import { onMounted } from 'vue'

const props = defineProps(['data'])

// const route = useRoute()
const emit = defineEmits(['select'])
const openCode = ref('')
const scroll = ref(null)

const handleSelect = (...args) => {
  emit('select', args)
}

const defaultOpens = computed(() => {
  const ret = []
  function trans(list) {
    for (const item of list) {
      ret.push(item.sellingWareCateCode)
      if (item.children) trans(item.children)
    }
  }
  trans(props.data)
  return ret
})

const open = (index) => {
  openCode.value = index
}
</script>

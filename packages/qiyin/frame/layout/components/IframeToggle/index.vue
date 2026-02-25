<template>
  <transition-group
    name="fade-transform"
  >
    <inner-link
      v-for="(item, index) in tagsViewStore.iframeViews"
      v-show="route.path === item.path"
      :key="item.path"
      :iframe-id="'iframe' + index"
      :src="item.meta.link"
    />
  </transition-group>
</template>

<script setup>
import InnerLink from '../InnerLink/index'
import { InjectionStoreKey } from '@qiyin/frame/utils/constant'

const { useTagsViewStore } = inject(InjectionStoreKey)
const route = useRoute()
const tagsViewStore = useTagsViewStore()
</script>

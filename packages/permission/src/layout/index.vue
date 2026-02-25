<template>
  <Layout />
</template>

<script setup>
import Layout from '@qiyin/frame/layout'
import useAppStore from '@/store/modules/app'
import useDictStore from '@/store/modules/dict'
import usePermissionStore from '@/store/modules/permission'
import useSettingsStore from '@/store/modules/settings'
import useTagsViewStore from '@/store/modules/tagsView'
import useUserStore from '@/store/modules/user'

import { InjectionStoreKey } from '@qiyin/frame/utils/constant'

provide(InjectionStoreKey, {
  useAppStore,
  useDictStore,
  usePermissionStore,
  useSettingsStore,
  useTagsViewStore,
  useUserStore
})
</script>

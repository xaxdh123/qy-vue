<template>
  <Layout>
    <template #tag-right>
      <el-button
        @click="synAll"
        class="mt-1 mr-3 h-[26px] rounded-none"
        size="small"
        type="danger"
        :loading="refreshLoading"
        v-hasPermi="['quotation:roleManagement:cache']"
        >全局缓存</el-button
      >
    </template>
  </Layout>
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
import to from 'await-to-js'
import { ElMessage } from 'element-plus'
import RefreshCacheAPI from '@/api/__generated__/RefreshCache'
provide(InjectionStoreKey, {
  useAppStore,
  useDictStore,
  usePermissionStore,
  useSettingsStore,
  useTagsViewStore,
  useUserStore
})

const refreshLoading = ref(false)

const synAll = async () => {
  refreshLoading.value = true
  const [err, res] = await to(RefreshCacheAPI.synRegisterAll())
  if (!err) {
    ElMessage({
      message: '更新缓存成功',
      type: 'success'
    })
  }

  refreshLoading.value = false
}
</script>

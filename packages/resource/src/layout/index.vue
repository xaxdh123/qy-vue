<template>
  <Layout :phoneFlag="phoneFlag"> </Layout>
</template>

<script setup>
import Layout from '@qiyin/frame/layout'
import useAppStore from '@/store/modules/app'
import useDictStore from '@/store/modules/dict'
import usePermissionStore from '@/store/modules/permission'
import useSettingsStore from '@/store/modules/settings'
import useTagsViewStore from '@/store/modules/tagsView'
import useUserStore from '@/store/modules/user'
// import RefreshCacheAPI from '@/api/__generated__/RefreshCache'
import to from 'await-to-js'
import { InjectionStoreKey } from '@qiyin/frame/utils/constant'
import { ElMessage } from 'element-plus'

provide(InjectionStoreKey, {
  useAppStore,
  useDictStore,
  usePermissionStore,
  useSettingsStore,
  useTagsViewStore,
  useUserStore
})
const phoneFlag = ref(false)
const mediaQuery = window.matchMedia('(max-width: 600px)')
function handleScreenWidthChange(event) {
  if (event.matches) {
    phoneFlag.value = true
  } else {
    phoneFlag.value = false
  }
}
handleScreenWidthChange(mediaQuery)
mediaQuery.addListener(handleScreenWidthChange)
// const synAll = async () => {
//   refreshLoading.value = true
//   const [err, res] = await to(RefreshCacheAPI.synRegisterAll())
//   if (!err) {
//     ElMessage({
//       message: '更新缓存成功',
//       type: 'success'
//     })
//   }

//   refreshLoading.value = false
// }
</script>

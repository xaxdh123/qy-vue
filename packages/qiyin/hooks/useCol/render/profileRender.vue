<template>
  <div class="flex items-center w-full  flex-wrap">
    <div
      v-for="profile in profiles"
      class="mr-0.5 flex whitespace-nowrap items-center text-blue-400 rounded px-1 py-0.5 cursor-pointer hover:bg-blue-400 hover:text-white transition-all"
      @click="viewProfile(profile)"
    >
      <div
        class="icon-[mingcute--profile-line]"
        role="img"
        aria-hidden="true"
      ></div>
      <span class="ml-0.5 text-sm">
        {{ profile.label }}
      </span>
    </div>
  </div>
</template>
<script setup lang="jsx">
import { h, ref, watch, computed } from 'vue'
import { getValueByPath, isFunction } from '@qiyin/utils'
import { useCreateInstance } from '@qiyin/hooks'
import QyDialog from '@qiyin/components/qyDialog'
import Profile from '../components/profile'

const props = defineProps(['col', 'props'])

const createInstance = useCreateInstance()

const profiles = computed(() => {
  if (isFunction(props.col.profiles)) {
    return props.col.profiles(props.props)
  }

  return Array.isArray(props.col.profiles)
    ? props.col.profiles
    : [props.col.profiles]
})

async function viewProfile(profile) {
  const { destroy } = createInstance(
    <QyDialog size="small" width={780} layout={false}>
      <Profile id={profile.value} />
    </QyDialog>
  )
}
</script>

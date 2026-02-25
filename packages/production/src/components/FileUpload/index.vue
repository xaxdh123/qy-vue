<template>
  <div v-if="uploadingFiles.length && show">
    <div
      class="fixed right-2 top-2 bg-white shadow z-[9999] px-4 py-2 w-[350px] max-h-[50vh] overflow-auto"
    >
      <div v-if="!minus" class="flex justify-center flex-col items-center">
        <div class="absolute right-3 top-3">
          <el-icon class="cursor-pointer" @click="minus = true"
            ><Minus
          /></el-icon>
          <el-icon
            v-if="allSettled"
            class="cursor-pointer ml-4"
            @click="show = false"
            ><Close
          /></el-icon>
        </div>

        <div class="text-center mb-4">
          <img class="w-10/12" src="@/assets/images/uploading.png" />
        </div>
        <div
          class="w-full flex flex-col items-center mb-4"
          v-for="file in uploadingFiles"
        >
          <div class="flex items-center w-full">
            <div class="relative">
              <div
                class="icon-[icons8--file] text-[2.3rem] relative top-1"
                :style="{
                  color: stautsMapping[file.status].color
                }"
                role="img"
                aria-hidden="true"
              ></div>
            </div>
            <div class="grow ml-1">
              <div class="flex justify-between items-center text-xs mb-1">
                <div class="max-w-[180px] truncate">{{ file.displayName }}</div>
                <div class="">
                  {{ stautsMapping[file.status].label }}
                </div>
              </div>
              <el-progress
                :stroke-width="4"
                :color="stautsMapping[file.status].color"
                :show-text="false"
                :percentage="file.percent * 100"
              />
              <div class="text-[0.7rem] mt-1 flex justify-between">
                <span>
                  {{ toMB(file.loaded) }} MB / {{ toMB(file.total) }} MB
                </span>
                <span>
                  <span v-if="toKB(file.speed) <= 1024">
                    {{ toKB(file.speed) }} KB/s
                  </span>
                  <span v-else> {{ toMB(file.speed) }} MB/s</span>
                </span>
              </div>
            </div>
            <div class="ml-2 relative top-0.5">
              <el-icon
                class="cursor-pointer"
                :size="16"
                color="#ef4444"
                v-if="file.status === TASK_STATUS.UPLOADING"
                @click="pauseTask(file.taskId)"
                ><VideoPause
              /></el-icon>
              <el-icon
                class="cursor-pointer"
                :size="16"
                color="#737373"
                v-if="file.status === TASK_STATUS.PAUSE"
                @click="restartTask(file.taskId)"
                ><VideoPlay
              /></el-icon>
              <el-icon
                class="cursor-pointer"
                :size="16"
                color="#737373"
                v-if="file.status === TASK_STATUS.ERROR"
                @click="reupload(file.taskId)"
                ><RefreshRight
              /></el-icon>
              <el-icon
                :size="16"
                color="#4ade80"
                v-if="file.status === TASK_STATUS.DONE"
                ><SuccessFilled
              /></el-icon>
            </div>
          </div>
        </div>
        <div class="text-xs mt-4 mb-2 text-red-400">
          上传文件需要等待较长时间，请勿关闭页面
        </div>
      </div>
      <div v-else class="flex justify-between items-center">
        <div class="text-sm">
          <div v-if="allSettled" class="flex items-center">
            <el-icon :size="16" color="#4ade80"><SuccessFilled /></el-icon>
            <span class="ml-1">文件处理完毕</span>
          </div>
          <div v-else>文件上传中</div>
        </div>
        <div class="absolute right-3 top-3">
          <el-icon class="cursor-pointer" @click="minus = false"
            ><ArrowDown
          /></el-icon>
          <el-icon
            v-if="allSettled"
            class="cursor-pointer ml-4"
            @click="show = false"
            ><Close
          /></el-icon>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="jsx">
import useFileStore, { TASK_STATUS } from '@/store/modules/file'
import { RefreshRight, SuccessFilled } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { storeToRefs } from 'pinia'

const show = ref(true)
const minus = ref(false)

const stautsMapping = {
  [TASK_STATUS.READY]: {
    label: '准备完成',
    tip: '文件已准备完成，即将开始上传',
    color: '#818cf8'
  },
  [TASK_STATUS.UPLOADING]: {
    label: '上传中',
    tip: '上传需要花费较长时间，请不要关闭页面',
    color: '#818cf8'
  },
  [TASK_STATUS.DONE]: {
    label: '上传成功',
    tip: '文件已成功上传到服务器',
    color: '#4ade80'
  },
  [TASK_STATUS.ERROR]: {
    label: '上传失败',
    tip: '文件上传失败，请重新上传',
    color: '#ef4444'
  },
  [TASK_STATUS.PAUSE]: {
    label: '任务暂停',
    tip: '文件上传失败，请重新上传',
    color: '#737373'
  }
}

const fileStore = useFileStore()
const { uploadingFiles, allSettled, setShowCounter } = storeToRefs(fileStore)

watch(setShowCounter, () => {
  show.value = true
})

function pauseTask(taskId) {
  fileStore.pauseTask(taskId)
}

function restartTask(taskId) {
  fileStore.restartTask(taskId)
}

function reupload(taskId) {
  fileStore.reupload(taskId)
}

const toMB = (bytes) => {
  const MB = bytes / 1024 / 1024
  return MB.toFixed(2)
}

const toKB = (bytes) => {
  const MB = bytes / 1024
  return MB.toFixed(2)
}
</script>

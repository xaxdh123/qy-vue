<template>
  <div v-if="isShow">
    <div class="container" @contextmenu.prevent>
      <div class="icon-wrapper">
        <div
          :class="[
            'flex',
            'justify-center',
            'items-center',
            'w-[100%]',
            'h-[100%]',
            'rounded-lg',
            'transition-all',
            'duration-500',
            dragFlag ? 'bg-[#77B86d]' : 'bg-[#FFFFFF]'
          ]"
          @click="changeDraggingStatus"
        >
          <i
            :class="[
              'icon-[icon-park-outline--bye]',
              'text-2xl',
              dragFlag ? 'text-white' : 'text-stone-800'
            ]"
          ></i>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'

import { tabChangeOnMitt, widthOnMitt } from '@/utils/draw2d/Emitter.js'
import { isDraggingMitt, modelLoadOnMitt } from '@/utils/draw3d/Emitter'

const isMobile = ref(false)
const isShow = ref(true)
const tabName = ref('3D')
let dragFlag = ref(false)

onMounted(() => {
  isMobile.value = document.body.clientWidth <= 840

  widthOnMitt((val) => {
    isMobile.value = val
  })

  tabChangeOnMitt((val) => {
    tabName.value = val
  })

  modelLoadOnMitt((val) => {
    dragFlag.value = false
  })
})

watch([tabName, isMobile], ([tab, mobile]) => {
  isShow.value = tab.includes('3D') && !mobile
})

const changeDraggingStatus = () => {
  dragFlag.value = !dragFlag.value
  isDraggingMitt(dragFlag.value)
}
</script>

<style scoped lang="scss">
.container {
  position: absolute;
  width: 150px;
  height: 60px;
  bottom: 20px;
  left: 50%;
  z-index: 3;
  display: flex;
  justify-content: center;
  align-items: center;
  letter-spacing: 0.5em;
  color: #000;
  background-color: #fff;
  border-radius: 8px;
  border-right: 1px solid #dcdfe6;
  transform: translate(calc(-50% + 210px), 0);
  will-change: transform;
  box-shadow: 0px 0px 6px rgba(0, 0, 0, 0.12);
}

.icon-wrapper {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 50px;
  height: 50px;
  margin-left: 6px;
  user-select: none;
  -webkit-user-drag: none;
  cursor: pointer;
  transition: background-color 0.3s;
}

.icon-wrapper:hover {
  background-color: #f0f0f0;
  border-radius: 8px;
}

.box {
  :deep(.el-select__wrapper) {
    height: 26px;
    max-height: 26px;
    min-height: 26px;
    margin-right: 12px;
    letter-spacing: 0.5px;
  }
  :deep(.el-select) {
    border: none;
  }
  :deep(.el-select__caret) {
    margin-left: 25px;
  }
  :deep(.el-select__selected-item) {
    font-size: 12px;
    color: #212930;
    width: 60px;
  }
  :deep(.el-color-picker) {
    margin-right: 16px;
  }
  :deep(.el-color-picker__trigger) {
    height: 28px;
    width: 28px;
  }
}

.popover-menuList {
  :deep(.el-menu) {
    border: none;
  }
  :deep(.el-menu-item) {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 90px;
    height: 28px;
    margin: 3px 0 0 5px;
    border-radius: 5px;
  }
}
</style>

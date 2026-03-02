<template>
  <div v-if="isShow">
    <div class="container" @contextmenu.prevent>
      <div
        class="icon-wrapper"
        v-for="(icon, index) in defaultIcons"
        :key="index"
      >
        <SingleButton
          :power="icon.power"
          :type="icon.type"
          :content="icon.content"
          :icon="icon.icon"
          :selectedIcon="icon.selectedIcon"
          :altText="icon.altText"
          :popoverArray="icon.popoverArray"
        />
        <DropDown
          v-if="icon.type"
          v-bind="icon"
          :dropdownItems="icon.popoverArray"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'

import DropDown from '@/components/drawComponents/DropDown/index.vue'
import SingleButton from '@/components/drawComponents/Button/index.vue'

import { defaultIcons } from '@/components/drawComponents/attr.js'
import { tabChangeOnMitt, widthOnMitt } from '@/utils/draw2d/Emitter.js'

const isMobile = ref(false)
const isShow = ref(true)
const tabName = ref('2D')

onMounted(() => {
  isMobile.value = document.body.clientWidth <= 840

  widthOnMitt((val) => {
    isMobile.value = val
  })

  tabChangeOnMitt((val) => {
    tabName.value = val
  })
})

watch([tabName, isMobile], ([tab, mobile]) => {
  isShow.value = tab.includes('2D') && !mobile
})
</script>

<style scoped lang="scss">
.container {
  position: absolute;
  width: 330px;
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
  border-radius: 20px;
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
  transition: all 0.5s;
}

.icon-wrapper:hover {
  background-color: #e2e0e0;
  border-radius: 17px;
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

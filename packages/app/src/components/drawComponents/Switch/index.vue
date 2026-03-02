<template>
  <div
    class="switch-tab absolute flex justify-center items-center mt-4 top-0 select-none"
  >
    <el-tabs v-model="activeCard" type="card" @tab-click="tabChange">
      <el-tab-pane label="2D" name="2DCanvas"> </el-tab-pane>
      <el-tab-pane label="3D" name="3DCanvas"> </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { tabChangeMitt, tabChangeOnMitt } from '@/utils/draw2d/Emitter.js'

const activeCard = ref('2DCanvas')

const tabChange = (tab, event) => {
  let beforeTabId = event.target.getAttribute('id')
  let tabName = beforeTabId.split('-')[1]

  tabChangeMitt(tabName)
}

onMounted(() => {
  tabChangeOnMitt((val) => {
    activeCard.value = val
  })
})
</script>

<style scoped lang="scss">
.switch-tab {
  z-index: 9;
  ::v-deep .el-tabs__item.is-active {
    border-bottom: 2px solid white;
  }
  ::v-deep .el-tabs__item {
    width: 65px;
    font-size: 16px;
    font-weight: 600;
    height: 35px;
    border: none;
    border-radius: 15px;
  }

  ::v-deep .el-tabs__item.is-active {
    border: none;
    background-color: #77b86d;
    color: white;
    box-shadow: 0px 0px 6px rgba(0, 0, 0, 0.12);
  }

  ::v-deep .el-tabs__nav-scroll {
    overflow-x: auto;
    width: 100%;
  }

  ::v-deep .el-tabs__nav {
    border: none;
  }

  ::v-deep .el-tabs__nav-wrap {
    display: flex;
    align-items: center;
  }

  ::v-deep .el-tabs__nav-scroll::-webkit-scrollbar {
    display: none;
  }

  ::v-deep .el-tabs__header {
    margin: 0;
    border: none;
    height: 30px;
  }

  ::v-deep .el-tabs__nav-prev {
    height: 30px;
    display: flex;
    align-items: center;
  }

  ::v-deep .el-tabs__nav-next {
    height: 30px;
    display: flex;
    align-items: center;
  }

  ::v-deep .el-tab-pane {
    margin-top: 5px;
  }
}
</style>

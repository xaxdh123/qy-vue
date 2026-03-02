<template>
  <div class="icon-body">
    <el-input
      v-model="iconName"
      class="mb-1"
      style="position: relative"
      clearable
      placeholder="请输入图标名称"
      @clear="filterIcons"
      @input="filterIcons"
    >
      <template #suffix>
        <i class="el-icon-search el-input__icon" />
      </template>
    </el-input>
    <el-scrollbar class="">
      <div class="grid grid-cols-5 h-[300px]">
        <div
          v-for="(item, index) in iconList"
          :key="index"
          @click="selectedIcon(item)"
          class="py-2 rounded flex flex-col justify-center items-center cursor-pointer text-center hover:bg-gray-50"
        >
          <div>
            <svg-icon :icon-class="item" style="height: 30px; width: 24px" />
          </div>

          <div class="">{{ item }}</div>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import icons from './requireIcons'

const iconName = ref('')
const iconList = ref(icons)
const emit = defineEmits(['selected'])

function filterIcons() {
  iconList.value = icons
  if (iconName.value) {
    iconList.value = icons.filter((item) => item.indexOf(iconName.value) !== -1)
  }
}

function selectedIcon(name) {
  emit('selected', name)
  document.body.click()
}

function reset() {
  iconName.value = ''
  iconList.value = icons
}

defineExpose({
  reset
})
</script>

<style lang="scss" scoped>
.icon-body {
  width: 100%;
  padding: 10px;
  .icon-list {
    height: 300px;
  }
}
</style>

<template>
  <div class="flex justify-center items-center">
    <el-dropdown
      @command="mittGeometryStyleToCanvas"
      v-if="type.includes('dropdown')"
      placement="top"
    >
      <div>
        <FToolTip :content="content" class="flex justify-center items-center">
          <i draggable="false" :class="icon + menuItemStyle" v-if="!size"></i>
          <i
            draggable="false"
            :class="icon + cardItemStyle"
            v-if="size == 'small'"
          ></i>
        </FToolTip>
      </div>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item
            v-for="item in dropdownItems"
            :command="item.value"
            :key="item.value"
          >
            <div class="flex items-center justify-center">
              <span class="itemText">{{ item.title }}</span>
            </div>
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>
<script setup>
import { ref } from 'vue'

import FToolTip from '@/components/drawComponents/ToolTip/index.vue'

import { selectBtMitt } from '@/utils/draw2d/Emitter.js'
import {
  menuItemStyle,
  cardItemStyle
} from '@/components/drawComponents/setting'

const props = defineProps({
  type: {
    type: Array,
    required: false
  },
  content: {
    type: String,
    required: false
  },
  icon: {
    type: String,
    required: false
  },
  selectedIcon: {
    type: String,
    required: false
  },
  altText: {
    type: String,
    required: false
  },
  dropdownItems: {
    type: Array,
    required: false
  },
  size: {
    type: String,
    required: false
  }
})

const mittGeometryStyleToCanvas = (e) => {
  selectBtMitt({
    type: props.type[1],
    value: e
  })
}
</script>

<style scoped lang="scss">
:deep(.el-tooltip__trigger:focus-visible) {
  outline: unset;
}

.el-dropdown-menu {
  padding: 0;
}
.itemText {
  font-size: 12px;
}
</style>

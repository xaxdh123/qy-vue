<template>
  <!-- 类型列表 -->
  <div
    class="rounded-sm flex transition-width"
    style="border-right: 1px solid #e5e7eb"
    :class="[isOpen ? 'min-w-[250px] w-[250px]' : 'min-w-[33px] w-[33px]']"
  >
    <!-- 内容区域 -->
    <div
      class="overflow-y-scroll hide-scrollbar h-full w-[220px] m-2 absolute"
      v-show="isOpen"
    >
      <template v-for="type in data" :key="type.name">
        <div class="mb-5" v-if="type?.value?.length">
          <div class="text-sm font-bold mb-2 ml-1 text-gray-800">
            {{ type.label }}
          </div>
          <div class="flex flex-wrap gap-[8px]">
            <template v-if="type?.value?.length">
              <div
                v-for="typeItem in type.value"
                :key="typeItem.name"
                class="select-none min-w-[46%] w-[46%] text-xs border-[1px] border-solid border-gray-200 rounded-[4px] p-2 flex items-center text-gray-600 relative"
              >
                {{ typeItem.label }}
                <div
                  v-if="typeItem.isCopy"
                  class="absolute text-[11px] right-0 bottom-0 bg-green-600 text-white rounded w-7 text-center"
                >
                  复制
                </div>
              </div>
            </template>
            <template v-else>
              <div
                class="min-w-[49%] w-[49%] text-xs rounded-sm p-1 flex items-center text-gray-400"
              >
                空数据
              </div>
            </template>
          </div>
        </div>
      </template>
    </div>

    <!-- 按钮区域 -->
    <div
      class="justify-center items-center flex w-4 absolute top-[50%]"
      :class="isOpen ? 'left-[233px]' : 'left-[16px]'"
    >
      <div class="cursor-pointer" @click="toggleOpen">
        <span
          v-if="isOpen"
          class="icon-[icon-park-outline--left] mr-4"
          role="img"
          aria-hidden="true"
        ></span>
        <span
          v-else
          class="icon-[icon-park-outline--right] mr-4"
          role="img"
          aria-hidden="true"
        ></span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  modelValue: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['update:modelValue'])

// 使用计算属性来处理双向绑定
const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// 切换展开/收起状态
const toggleOpen = () => {
  isOpen.value = !isOpen.value
}
</script>

<style lang="scss" scoped>
/* 在你的 CSS 文件中添加这个类 */
.hide-scrollbar {
  scrollbar-width: none; /* Firefox 隐藏滚动条 */
}

.hide-scrollbar::-webkit-scrollbar {
  display: none; /* Chrome 和 Safari 隐藏滚动条 */
}
</style>

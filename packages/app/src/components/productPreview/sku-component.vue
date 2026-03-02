<template>
  <div>
    <div
      class="flex items-center cursor-pointer select-none hover:bg-gray-100 py-0.5 px-1 transition-all"
      @click="showChildren = !showChildren"
    >
      <div class="mr-2 flex relative">
        <div>
          <el-icon v-if="showChildren">
            <ArrowDownBold />
          </el-icon>
          <el-icon v-else>
            <ArrowRightBold />
          </el-icon>
        </div>
      </div>
      <span class="text-lg font-bold flex items-center">
        <el-popover placement="right" :width="350" trigger="hover">
          <template #reference>
            <el-image
              class="w-[30px] h-[30px] mx-2"
              :src="props.product.model.displayImage"
            >
              <template #error>
                <div
                  class="image-slot bg-gray-50 flex justify-center items-center h-[30px] w-[30px]"
                >
                  <el-icon><icon-picture /></el-icon>
                </div>
              </template>
            </el-image>
          </template>
          <el-image
            :src="props.product.model.displayImage"
            class="w-[310px] h-auto"
          >
          </el-image>
        </el-popover>

        <span>
          {{ props.product.prod_name }}
        </span>
      </span>
    </div>
    <transition name="fade">
      <div v-show="showChildren" class="flex">
        <div>
          <div
            class="ml-[10px] w-[1px] h-full border-gray-300 py-10 inline-block border-l-[2px] border-t-0 border-r-0 border-b-0 boder-none border-dashed"
          />
        </div>
        <div class="ml-4 mt-2 space-y-2 w-full">
          <div>
            <sku-detail
              :product="props.product"
              :default-value="props.defaultValue"
              @changeNum="changeNum"
              :num="num"
              :disabled="disabled"
              :max="max"
              :min="min"
            />
          </div>
          <sku-component
            v-for="p in props.product.widget_list"
            :key="p.prod_code"
            :product="p"
            :default-value="getDefaultData(props.defaultValue, p.prod_code)"
            :disabled="disabled"
          />
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import skuDetail from './sku-detail'
import { Picture as IconPicture } from '@element-plus/icons-vue'

const props = defineProps({
  product: {
    type: Object,
    default: () => ({})
  },
  defaultValue: {
    type: Object,
    default: null
  },
  num: {
    type: Number,
    default: 10
  },
  disabled: {
    type: Boolean,
    default: false
  },
  max: {
    type: Number,
    default: 0
  },
  min: {
    type: Number,
    default: 0
  }
})

const showChildren = ref(true)
const emit = defineEmits()
function getDefaultData(defaultValue, prodCode) {
  return defaultValue?.widget_list?.find((prod) => prod.prod_code === prodCode)
}
const changeNum = (val) => {
  emit('changeNum', val)
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

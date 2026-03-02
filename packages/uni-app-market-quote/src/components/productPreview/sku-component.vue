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
      <span class="text-lg font-bold">
        {{ props.product.prod_name }}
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
            />
          </div>
          <sku-component
            v-for="p in props.product.widget_list"
            :key="p.prod_code"
            :product="p"
            :default-value="getDefaultData(props.defaultValue, p.prod_code)"
          />
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import skuDetail from './sku-detail'
const props = defineProps({
  product: {
    type: Object,
    default: () => ({})
  },
  defaultValue: {
    type: Object,
    default: null
  }
})
const showChildren = ref(true)

function getDefaultData(defaultValue, prodCode) {
  let data = defaultValue?.widget_list?.find(
    (prod) => prod.prod_code === prodCode
  )

  return defaultValue?.widget_list?.find((prod) => prod.prod_code === prodCode)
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

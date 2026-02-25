<template>
  <div class="mt-4">
    <el-alert
      title="新增、修改过的属性不会赋默认值"
      type="warning"
      show-icon
      :closable="false"
    />
    <div class="flex flex-nowrap justify-around mt-4">
      <div class="">
        最新产品版本:
        <span class="text-green-600">
          {{ props.currentProduct[PARAMS_LABEL.MODEL].updateVersion }}
        </span>
      </div>
      <div class="">
        默认值产品版本：
        <span class="text-red-500">
          {{ props.defaultValueProduct[PARAMS_LABEL.MODEL].updateVersion }}
        </span>
      </div>
    </div>
    <div>
      <div v-for="[productName, data] in Object.entries(context.productDiff)">
        <div v-if="data">
          <div
            class="text-center font-bold mt-2 rounded flex items-center space-x-1 justify-center"
          >
            <span
              class="icon-[solar--box-broken] text-lg"
              role="img"
              aria-hidden="true"
            ></span>
            <span>
              {{ productName }}
            </span>
          </div>
          <div class="flex justify-around mt-2">
            <div class="w-6/12">
              <div class="text-green-600 text-xs text-center">新增属性</div>
              <div>
                <div class="flex flex-wrap gap-1">
                  <div
                    v-for="attr in data.own_attr.added"
                    class="product-diff-tag product-diff-tag__added"
                  >
                    {{ attr.attr_name }}[属性]
                  </div>
                  <div
                    v-for="attr in data.mate_attr.added"
                    class="product-diff-tag product-diff-tag__added"
                  >
                    {{ attr.attr_name }}[材质]
                  </div>
                  <div
                    v-for="attr in data.craft_attr.added"
                    class="product-diff-tag product-diff-tag__added"
                  >
                    {{ attr.attr_name }}[工艺]
                  </div>
                </div>
              </div>
            </div>
            <div class="w-6/12">
              <div class="text-yellow-600 text-xs text-center">修改属性</div>
              <div>
                <div class="flex flex-wrap gap-1">
                  <div
                    v-for="attr in data.own_attr.modified"
                    class="product-diff-tag product-diff-tag__added"
                  >
                    {{ attr.attr_name }}[属性]
                  </div>
                  <div
                    v-for="attr in data.mate_attr.modified"
                    class="product-diff-tag product-diff-tag__added"
                  >
                    {{ attr.attr_name }}[材质]
                  </div>
                  <div
                    v-for="attr in data.craft_attr.modified"
                    class="product-diff-tag product-diff-tag__added"
                  >
                    {{ attr.attr_name }}[工艺]
                  </div>
                </div>
              </div>
            </div>
            <div class="w-6/12">
              <div class="text-red-500 text-xs text-center">删除属性</div>
              <div>
                <div class="flex flex-wrap gap-1">
                  <div
                    v-for="attr in data.own_attr.removed"
                    class="product-diff-tag product-diff-tag__removed"
                  >
                    {{ attr.attr_name }}[属性]
                  </div>
                  <div
                    v-for="attr in data.mate_attr.removed"
                    class="product-diff-tag product-diff-tag__removed"
                  >
                    {{ attr.attr_name }}[材质]
                  </div>
                  <div
                    v-for="attr in data.craft_attr.removed"
                    class="product-diff-tag product-diff-tag__removed"
                  >
                    {{ attr.attr_name }}[工艺]
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="jsx">
import { PARAMS_LABEL } from './constants'
import { useStore } from './context'

const props = defineProps({
  currentProduct: {
    type: Object,
    default: null
  },
  defaultValueProduct: {
    type: Object,
    default: null
  }
})

const { context, setContext } = useStore()
</script>
<style scoped lang="scss">
.product-diff-tag {
  @apply whitespace-nowrap bg-blue-400 text-white px-2 py-1 rounded text-xs;
}
</style>

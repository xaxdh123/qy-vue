<template>
  <el-button
    v-if="!searching"
    :icon="Search"
    circle
    size="small"
    @click="
      () => {
        searching = true
        searchStr = ''
        setFocus()
      }
    "
    text
    class="sm:[&_.el-icon]:text-[var(--product-primary)] ml-2 mr-2"
  />
  <div
    v-else
    :class="[
      'sm:mt-2 ml-3 relative sm:w-full sm:ml-0 ',
      props.size === 'small' ? 'basis-10/12' : 'basis-6/12'
    ]"
    class="min-w-[160px]"
  >
    <div v-if="searching" class="flex items-center">
      <el-select
        ref="selectRef"
        v-model="searchStr"
        value-key="originMaterialSkuCode"
        size="small"
        filterable
        placeholder="输入SKU名称搜索"
        @change="handleSelect"
      >
        <el-option
          v-for="sku in skuFilter"
          :key="sku.originMaterialSkuCode"
          :label="sku.materialSpuName"
          :value="sku.originMaterialSkuCode"
        >
          <span
            :style="{
              color: '#3b82f6'
            }"
            >[{{ sku.spu.materialSpuName }}]</span
          >
          <span class="ml-0.5">
            {{ sku.materialSkuName }}
          </span>
        </el-option>
      </el-select>
      <el-button
        :icon="Close"
        circle
        size="small"
        @click="searching = false"
        text
        class="ml-1"
      />
    </div>
  </div>
</template>
<script setup name="MaterialSearch">
import { Search, FolderOpened, Close } from '@element-plus/icons-vue'
import { nextTick } from 'vue'
import { useStore } from '../context'
import { onClickOutside } from '@vueuse/core'

const props = defineProps({
  attrContent: {
    type: Object,
    default: () => ({})
  },
  regularAttr: {
    type: Object,
    default: null
  },
  size: {
    type: String,
    default: 'default'
  }
})
const emit = defineEmits(['select'])
const { context } = useStore()

const selectRef = ref()
const searching = ref(context.isMobile ? true : false)
const focus = ref(false)
const searchStr = ref('')

const allSku = computed(() =>
  props.attrContent.spuVoList
    .map((spu) => {
      return spu.selectSkus.map((sku) => ({
        ...sku,
        spu
      }))
    })
    .flat(1)
)

const skuFilter = computed(() => {
  if (!allSku.value) return []
  if (!searchStr.value) return allSku.value
  return allSku.value.filter((sku) =>
    sku.materialSkuName.includes(searchStr.value)
  )
})

function setFocus() {
  nextTick(() => {
    selectRef.value?.focus()
  })
}

function handleSelect(sku) {
  if (props.regularAttr) return

  const targetSku = allSku.value.find((i) => i.originMaterialSkuCode === sku)

  searchStr.value = ''
  emit('select', [
    targetSku.spu.originMaterialSpuCode,
    targetSku.originMaterialSkuCode
  ])
  if (!context.isMobile) {
    searching.value = false
  }
}
</script>

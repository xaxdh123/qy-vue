<template>
  <qy-dialog
    top="10px"
    align-center
    show-fullscreen
    :model-value="props.open"
    title="已报商品"
    @cancel="emit('close')"
    :layout="false"
  >
    <div class="max-h-[81vh] overflow-y-auto" id="quotate-product-wrapper">
      <div
        v-for="({ form: product, index }, index2) in caches.filter(
          (i) => i.show
        )"
        :key="index"
        class="relative p-4 border border-solid border-gray-200 rounded mb-2"
      >
        <TableView ref="productRef" :tree-prod="[product]" />
        <div class="mt-4">
          <el-alert :closable="false" type="success">
            <template #title>
              报价详情: {{ quotateRes.priceDetail.split('\n')[index2 + 1] }}
            </template>
          </el-alert>
        </div>

        <div
          @click="emit('deleteProduct', index)"
          class="w-6/12 h-full opacity-0 hover:opacity-100 transition-all text-2xl flex items-center justify-center bg-white bg-opacity-80 cursor-pointer z-10 absolute left-0 top-0 text-gray-600"
        >
          点击删除该商品
        </div>
        <div
          v-loading="loading"
          @click="showDetail(index)"
          class="w-6/12 left-[50%] h-full bg-green-50 opacity-0 hover:opacity-100 transition-all text-2xl flex items-center justify-center bg-opacity-80 cursor-pointer z-10 absolute top-0 text-gray-600"
        >
          查看详情
        </div>
      </div>
    </div>
  </qy-dialog>
  <quoteDetail
    v-if="detailDialog"
    :open="detailDialog"
    @close="detailDialog = false"
    :quotate-res="quotateRes"
    :strategy-type-code="props.strategyTypeCode"
    :strategy-type-name="props.strategyTypeName"
  />
</template>
<script setup>
import preview from '@qiyin/components/productPreview'
import quoteDetail from './quoteDetail'
import qyDialog from '@qiyin/components/qyDialog'
import { PARAMS_LABEL } from '@qiyin/components/productPreview/constants'
import { cloneDeep } from 'lodash-es'
import TableView from './tableView.vue'
const emit = defineEmits(['close', 'deleteProduct'])

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  productCaches: {
    type: Array,
    default: () => []
  },
  strategyTypeName: {
    type: String,
    default: null
  },
  strategyTypeCode: {
    type: String,
    default: null
  }
})

const detailDialog = ref(false)
const loading = ref(false)

const quotateRes = computed(
  () => props.productCaches[props.productCaches.length - 1].quotateRes
)

const caches = computed(() => {
  const caches = cloneDeep(props.productCaches)
  return caches.map((i) => {
    // i.raw.widget_list = []
    return i
  })
})

watch(
  () => props.productCaches,
  () => {
    if (!props.productCaches.filter((i) => i.show).length) emit('close')
  }
)

function showDetail() {
  detailDialog.value = true
}
</script>
<style>
#quotate-product-wrapper .material-wrapper,
#quotate-product-wrapper .craft-wrapper,
#quotate-product-wrapper .child-component {
  display: none;
}
</style>

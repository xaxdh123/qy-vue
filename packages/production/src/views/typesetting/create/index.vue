<template>
  <div>
    <select-product @next="handleNext" v-if="index === 1" />
    <Suspense>
      <create-typesetting
        @select-widgets="index = 1"
        :orders="orders"
        :widgets="widgets"
        :typesetting-config="typesettingConfig"
        v-if="index === 2"
      />
    </Suspense>
  </div>
</template>

<script setup lang="ts" name="CreateTypesetting">
import { ref } from 'vue'
import type { ProduceFlowProductProdVo } from '@api/data-contracts'
import selectProduct from './selectProduct.vue'
import createTypesetting from './createTypesettings.vue'
import type { ProduceFlowOrderVo } from '@api/data-contracts'

const index = ref(1)
const widgets = ref<ProduceFlowProductProdVo[]>([])
const orders = ref<ProduceFlowOrderVo[]>([])
const typesettingNo = ref('')
const typesettingConfig = ref(null)

function handleNext(
  widget: ProduceFlowProductProdVo[],
  order: ProduceFlowOrderVo[],
  config: Object
) {
  widgets.value = Object.values(widget).flat(1)
  orders.value = order
  typesettingConfig.value = config
  index.value = 2
}
</script>

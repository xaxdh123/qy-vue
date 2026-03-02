<template>
  <qy-dialog
    destroy-on-close
    width="80vw"
    :title="`${props.flowProduceNo}生产进度`"
    @cancel="emit('close')"
    :model-value="props.open"
    :layout="false"
  >
    <flowChart
      class="w-full h-[600px] mx-autoc bg-gray-50"
      :flow-produce-no="props.flowProduceNo"
      :getApi="ProduceAPI.getNodeList"
      :chartWidth="1200"
      :chartHeight="600"
      code="flowProduceNo"
      :scaleX="3"
      :scaleY="1.8"
    />
  </qy-dialog>
</template>
<script setup lang="tsx">
import type { PropType } from 'vue'
import { ProduceAPI } from '@api/index'
import flowChart from '@/components/flowChart/index'

const emit = defineEmits(['close'])
const props = defineProps({
  open: Boolean as PropType<boolean>,
  flowProduceNo: String as PropType<string>
})
</script>

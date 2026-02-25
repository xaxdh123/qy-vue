<template>
  <div class="border border-solid border-gray-200 p-2 rounded">
    <item
      :product="[resultData]"
      @set-cost-amount="(row) => emit('set-cost-amount', row)"
    />
  </div>
</template>
<script setup>
import item from './item'
import { ref, defineProps } from 'vue'
import { cloneDeep } from 'lodash-es'

const props = defineProps({
  data: {
    type: Object,
    default: () => ({})
  },
  selectMaterial: {
    type: Object,
    default: null
  }
})
const resultData = cloneDeep(props.data)
const materials = ref(props.selectMaterial)
watch(() => props.selectMaterial, () => materials.value = props.selectMaterial)
const emit = defineEmits(['set-cost-amount'])

provide('selectMaterial', materials)
</script>
<style></style>

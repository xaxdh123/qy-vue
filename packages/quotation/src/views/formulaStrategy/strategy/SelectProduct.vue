<template>
  <el-dialog
    v-model="props.open"
    title="选择产品加载"
    @close="close"
    width="1200px"
    align-center
    append-to-body
    draggable
    z-index="2000"
  >
    <el-tabs v-model="activeName" :stretch="true">
      <el-tab-pane label="选择产品" name="product">
        <Product ref="selectWidgetRef" @save="handleAddWidget" />
      </el-tab-pane>

      <el-tab-pane label="选择部件" name="assembly">
        <Assembly ref="addWidgetRef" @save="handleAddWidget" />
      </el-tab-pane>
    </el-tabs>
  </el-dialog>
</template>
<script setup>
import Product from './Product.vue'
import Assembly from './Assembly.vue'
import { ref, defineProps, defineEmits } from 'vue'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits(['close', 'save'])
const activeName = ref('product')
const handleAddWidget = (val) => {
  emit('save', val)
}
const close = () => {
  emit('close')
}
</script>
<style scoped>
.el-tab-pane {
  width: 100%;
  height: 572px;
}
</style>

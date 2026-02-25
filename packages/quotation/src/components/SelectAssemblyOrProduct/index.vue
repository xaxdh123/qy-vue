<template>
  <el-dialog
    v-model="props.open"
    title="选择产品或部件"
    @closed="close"
    @opened="init"
    width="1200px"
    align-center
    append-to-body
    draggable
    z-index="2000"
  >
    <el-tabs v-model="activeName" :stretch="true">
      <el-tab-pane label="选择产品" name="product">
        <Product
          v-if="activeName === 'product'"
          :selected="productList"
          ref="selectWidgetRef"
          @save="handleAddWidget"
        />
      </el-tab-pane>

      <el-tab-pane label="选择部件" name="assembly">
        <Assembly
          v-if="activeName === 'assembly'"
          :selected="assemblyList"
          ref="addWidgetRef"
          @save="handleAddWidget"
        />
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
  },
  selected: {
    type: Array,
    default: []
  }
})
const emit = defineEmits(['close', 'save'])
const activeName = ref('')
const productList = ref([])
const assemblyList = ref([])

const handleAddWidget = (val) => {
  emit('save', val)
}
const close = () => {
  emit('close')
}
const init = () => {
  console.log(props.selected)
  if (props.selected.length) {
    if (props.selected[0].widgetType === 'GC-FP-TY-FULL') {
      productList.value = props.selected
      activeName.value = 'product'
    } else {
      activeName.value = 'assembly'
      assemblyList.value = props.selected
    }
  } else {
    activeName.value = 'product'
  }
}
</script>
<style scoped>
.el-tab-pane {
  width: 100%;
  height: 600px;
}
</style>

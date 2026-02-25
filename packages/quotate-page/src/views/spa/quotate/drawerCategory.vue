<template>
  <el-drawer
    class="[&_.el-drawer\_\_body]:p-0"
    size="45%"
    :model-value="props.open"
    direction="ltr"
    :with-header="false"
    @closed="emit('close')"
  >
    <category :data="props.data" @index="emit('index')" @sdbjzh="emit('sdbjzh')" @select="(args) => emit('select', args)" />
  </el-drawer>
</template>
<script setup>
import category from './category.vue'
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  open: {
    type: Boolean,
    default: false
  }
})
const attrs = useAttrs()

const emit = defineEmits(['select', 'close', 'sdbjzh', 'index'])
</script>

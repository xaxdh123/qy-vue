<template>
  <el-table
    ref="tableRef"
    v-bind="attrs"
    @select="handleSelect"
    @selection-change="handleSelectionChange"
    :header-cell-style="{ fontSize: headerFont }"
  >
    <slot></slot>
  </el-table>
</template>
<script setup lang="jsx" name="QiyinTable">
import { useMagicKeys } from '@vueuse/core'
import { nextTick } from 'vue'


const props = defineProps({
  headerFont: {
    type: String,
    default: ''
  }
})
const emit = defineEmits(['selection-change'])

const lastSelect = ref()
const tableRef = ref()

defineExpose(
  [
    'clearSelection',
    'getSelectionRows',
    'toggleRowSelection',
    'toggleAllSelection',
    'toggleRowExpansion',
    'setCurrentRow',
    'clearSort',
    'clearFilter',
    'doLayout',
    'sort',
    'scrollTo',
    'setScrollTop',
    'setScrollLeft',
    'columns',
    'updateKeyChildren'
  ].reduce(
    (acc, cur) => ({
      ...acc,
      [cur]: (...args) => tableRef.value[cur](...args)
    }),
    {}
  )
)

const attrs = useAttrs()
const { shift } = useMagicKeys()

function handleSelect(selections, row) {
  const { data } = attrs
  const check = selections.includes(row)
  if (check) {
    if (shift.value) {
      const prevIndex = data.findIndex((i) => i === lastSelect.value)
      const currentIndex = data.findIndex((i) => i === row)
      const rows = data.filter(
        (i, index) =>
          index > Math.min(prevIndex, currentIndex) &&
          index < Math.max(prevIndex, currentIndex)
      )
      rows.forEach((row) => {
        tableRef.value.toggleRowSelection(row, true)
      })
      nextTick(() => {
        emit('selection-change', tableRef.value.getSelectionRows())
      })
    }

    lastSelect.value = row
  } else {
    lastSelect.value = null
  }
}

function handleSelectionChange(val) {
  emit('selection-change', val)
}
</script>

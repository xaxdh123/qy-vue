<template>
  <Column
    v-for="col in cols.filter(isColVisible)"
    :col
    v-bind="{
      ...props.commonProps,
      ...defaultProps(col),
      ...col
    }"
  >
  </Column>
</template>
<script setup lang="jsx">
import { h, ref } from 'vue'
import { Slot } from './slots'
import { isColVisible } from './utils'
import { ElTableColumn } from 'element-plus'
const props = defineProps({
  cols: Array,
  loading: Boolean,
  commonProps: Object,
  colsId: String,
  forceUpdate: Function,
  msg: Function
})

const cols = ref(props.cols)
watch(
  () => props.cols,
  () => {
    cols.value = props.cols
  }
)

const defaultWidth = {
  selection: 38,
  expand: 38,
  index: 38,
  menu: 120,
  setup: 48
}

function defaultProps(col) {
  let ret = {}
  if (col.type && col.type in defaultWidth) {
    ret.width = defaultWidth[col.type]
    ret.showOverflowTooltip = false
  }

  if (col.type) return ret
}

function Column(context) {
  const slot = new Slot(context.col, {
    cols,
    colsId: props.colsId,
    commonProps: props.commonProps,
    updateCols: (val) => {
      cols.value = val
    },
    msg: props.msg
  }).getSlotRender()

  return h(
    ElTableColumn,
    {
      ...context
    },
    slot
  )
}
</script>

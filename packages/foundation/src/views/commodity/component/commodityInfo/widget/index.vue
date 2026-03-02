<template>
  <div>
    <widget
      v-for="w in widgets"
      :key="w.finishedProductCode"
      :widget="w"
      :all-widgets="flatWidgets"
      :index="1"
      :parent-children-list="widgets"
      :read-only="isReadOnly"
      @parent-change="handleParentChange"
    />
  </div>
</template>

<script setup>
import widget from './widget.vue'
const props = defineProps({
  widgets: {
    type: Array,
    default: () => []
  },
  isReadOnly: {
    type: Boolean,
    default: false
  }
}) 

const flatWidgets = computed(() => {
  const widgets = []
  function trans(list) {
    for (const item of list) {
      widgets.push(item)
      trans(item?.children ?? [])
    }
  }
  trans(props.widgets)
  return widgets
})

function handleParentChange(val, widget) {
  const target = flatWidgets.value.find((w) => w.finishedProductCode === val)
  const parent = flatWidgets.value.find(
    (w) => w.finishedProductCode === widget.parentProductCode
  )
  if (parent) {
    parent.children = parent.children.filter(
      (i) => i.finishedProductCode !== widget.finishedProductCode
    )
  } else {
    const index = props.widgets.findIndex(
      (i) => i.finishedProductCode === widget.finishedProductCode
    )
    props.widgets.splice(index, 1)
  }

  if (val === 'top-widget') {
    props.widgets.push(widget)
  } else {
    target.children.push(widget)
  }
  widget.parentProductCode = val
}
provide('widgetList',props.widgets)

</script>

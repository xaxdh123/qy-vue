<template>
  <div class="relative mb-2">
    <div v-if="!props.node.parentProductId" class="text-xs">
      {{ props.node.produceFlowNo }}
    </div>
    <div v-if="props.node.parentProductId" class="">
      <div class="h-[0.7rem] w-[1px] bg-blue-400 mx-auto"></div>
      <div
        v-if="position"
        class="h-[1px] bg-blue-400 absolute top-0"
        :class="[
          position === 'left'
            ? 'left-0 w-6/12'
            : position === 'right'
              ? 'right-0 w-6/12'
              : 'w-full'
        ]"
      ></div>
    </div>
    <div class="flex items-center justify-center">
      <div
        class="text-xs px-2 py-1.5 mx-0.5 rounded flex items-center justify-center transition-all"
        :class="
          isSelected
            ? statusMappings['selected']
            : statusMappings[props.node.status]
        "
      >
        <span class="leading-tight text-center">
          {{ props.node.flowProductName }}
          <span
            v-if="props.node.flowProductId > -1"
            class="text-2xs text-blue-300"
            >{{
              props.node.planCount === -1
                ? '待排'
                : props.node.arrangedCount + '/' + props.node.planCount
            }}
          </span>
        </span>
      </div>
    </div>
    <div class="flex justify-center flex-col items-center">
      <div v-if="props.node.widgetList">
        <div class="h-[0.7rem] w-[1px] bg-blue-400"></div>
      </div>
      <div v-if="props.node.widgetList" class="flex justify-center">
        <WidgetTreeNode
          v-for="(node, index) in props.node.widgetList"
          :node="node"
          :key="node.flowProductId"
          :index="index"
          :selected="props.selected"
          :siblings="props.node.widgetList"
        ></WidgetTreeNode>
      </div>
    </div>
  </div>
</template>
<script setup lang="jsx" name="WidgetTreeNode">
const props = defineProps({
  node: {
    type: Object,
    default: () => ({})
  },
  index: {
    type: Number,
    default: 0
  },
  siblings: {
    type: Array,
    default: () => []
  },
  status: {
    type: String,
    default: 'info'
  },
  selected: {
    type: Array,
    default: () => []
  }
})

const position = computed(() => {
  if (props.siblings.length === 1) return null
  if (props.siblings.length === 2) return props.index === 0 ? 'right' : 'left'
  if (props.index === 0) return 'right'
  if (props.index === props.siblings.length - 1) return 'left'
  return 'mid'
})

const isSelected = computed(() => {
  return props.selected
    .map((i) => i.flowProductId)
    .includes(props.node.flowProductId)
})

const statusMappings = {
  info: ' bg-slate-100 text-gray-600 box-border border-[1px] border-solid border-slate-100',
  done: 'bg-blue-600 text-white box-border border-[1px] border-solid border-blue-600',
  arrangable:
    'bg-blue-50 text-blue-500 box-border border-[1px] border-solid border-blue-50',
  selected:
    'bg-blue-50 text-blue-500 box-border border-[1px] border-solid border-blue-400'
}
</script>

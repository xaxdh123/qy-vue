<template>
  <div>
    <div class="flex justify-between">
      <span>单版放置数量</span>
      <div v-if="isCreate">
        <el-button type="primary" @click="emit('select-widgets')"
          >选择大单部件</el-button
        >
      </div>
    </div>
    <div class="mt-4">
      <el-table ref="widgetsTableRef" :data="widgets" border height="200px">
        <cols />
      </el-table>
    </div>
  </div>
</template>
<script setup lang="jsx">
import { ref, watch } from 'vue'
import { ElTable } from 'element-plus'
import { useCol, useFormItem } from '@qiyin/hooks'
import { useConfig } from '@/hooks'

const emit = defineEmits(['select-widgets', 'set-widgets', 'set-count'])

const props = withDefaults(defineProps(), {
  widgets: () => [],
  detail: () => ({})
})

const widgets = ref([])
const { mapping, getConfig } = useConfig(2)
getConfig()
const widgetsTableRef = ref(null)

defineExpose({
  widgets
})

const { cols } = useCol([
  {
    type: 'selection'
  },
  {
    label: '名称',
    prop: 'typesettingWidgetName'
  },
  {
    label: '大单No',
    prop: 'flowProduceNo'
  },
  {
    label: '长',
    prop: 'widgetLength',
    render(h, { row }) {
      return (
        <span>
          {row.widgetWidth}
          {row.widgetLengthUnit ? mapping[row.widgetLengthUnit] : ''}
        </span>
      )
    }
  },
  {
    label: '宽',
    prop: 'widgetWidth',
    render(h, { row }) {
      return (
        <span>
          {row.widgetWidth}
          {row.widgetWidthUnit ? mapping[row.widgetWidthUnit] : ''}
        </span>
      )
    }
  },
  {
    label: '高',
    prop: 'widgetHeight',
    render(h, { row }) {
      return (
        <span>
          {row.widgetHeight}
          {row.widgetHeightUnit ? mapping[row.widgetHeightUnit] : ''}
        </span>
      )
    }
  },
  {
    label: '货品数量',
    prop: 'num'
  },
  {
    label: '每版放置数量',
    prop: 'widgetCountEachTypesetting',
    type: 'edit-input',
    onInput(props) {
      emit('set-widgets', widgets.value)
    }
  }
])

watch(
  [() => props.detail, () => props.widgets],
  () => {
    setWidgets(props.detail)
  },
  {
    immediate: true
  }
)

function setWidgets(typesettingWidgets) {
  if (props.isCreate) {
    widgets.value = props.widgets
    return emit('set-widgets', props.widgets)
  }
  const ret = []
  for (const item of typesettingWidgets.typesettingWidgetList) {
    const index = props.widgets.findIndex(
      (i) =>
        i.flowProduceNo === item.flowProduceNo &&
        i.typesettingWidgetCode === item.typesettingWidgetCode
    )
    if (index > -1) ret.push(props.widgets[index])
  }
  widgets.value = ret
  emit('set-widgets', widgets.value)
}
</script>

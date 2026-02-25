<template v-if="props.open">
  <qy-dialog
    :model-value="!!props.open"
    width="1130px"
    top="20px"
    :layout="false"
    title="拼版指导"
    destroy-on-close
    append-to-body
    align-center
    draggable
    @closed="handleClosed"
  >
    <div
      class="relative border border-solid border-gray-300"
      :style="{ width: WIDTH + 'px', height: HEIGHT + 'px' }"
    >
      <el-tooltip
        v-for="paper in props.widgetHeader.displayBoxList"
        class="box-item"
        effect="dark"
        content="Top Left prompts info"
        placement="top"
      >
        <template #content>
          <div>
            {{ paper.displayBoxName }}
          </div>
          <div>尺寸：{{ paper.width }} * {{ paper.length }}mm</div>
        </template>
        <div
          :class="`h-full w-full mx-auto border border-dashed border-gray-300 absolute group hover:border-gray-700 overflow-hidden
          `"
          :style="{
            width: getScaleSize(paper.width, 'w') + 'px',
            height: getScaleSize(paper.length, 'h') + 'px',
            left: getScaleSize(paper.pointX, 'w') + 'px',
            top: getScaleSize(paper.pointY, 'h') + 'px',
            backgroundColor: colorMapping[paper.displayBoxName]
          }"
        >
          <div
            class="h-full w-full text-xs flex items-center text-center justify-center"
          >
            {{ paper.displayBoxName }}
          </div>
          <div
            class="items-center justify-center flex h-full w-full absolute top-0 left-0 opacity-0 group-hover:opacity-100 bg-gray-500 bg-opacity-95 text-white transition-all"
          >
            {{ paper.width }} * {{ paper.length }}mm
          </div>
        </div>
      </el-tooltip>
    </div>

    <div class="mt-4 text-center">
      <!-- 大纸规格：{{ getAttr('paperStandard').basicAttrValue }}  -->
      裁纸规格:
      {{ size[0] }} * {{ size[1] }}mm
    </div>
  </qy-dialog>
</template>
<script setup lang="jsx">
import colors from 'tailwindcss/colors'
import { groupBy } from 'lodash-es'
import qyDialog from '@qiyin/components/qyDialog'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  widgetHeader: {
    type: Object,
    default: null
  }
})

const size = computed(() => {
  if (!props.widgetHeader) return
  return ['cutPaperLength', 'cutPaperWidth'].map(
    (i) => getAttr(i).basicAttrValue
  )
})

const WIDTH = ref(1080)
const HEIGHT = computed(() => {
  if (!size.value) return 0
  return Math.round((WIDTH.value / size.value[0]) * size.value[1])
})

const emit = defineEmits(['close', 'add'])
const getAttr = (code) =>
  props.widgetHeader.intermediateBoxList.find((i) => i.basicAttrCode === code)

const getScaleSize = (s, h) => {
  return Math.round(
    s *
      ((h === 'h' ? HEIGHT.value : WIDTH.value) /
        (h === 'h' ? size.value[1] : size.value[0]))
  )
}

const colorsKey = [
  'cyan',
  'lime',
  'purple',
  'red',
  'yellow',
  'orange',
  'indigo',
  'teal',
  'green',
  'blue',
  'sky',
  'rose',
  'fuchsia'
]

const colorMapping = Object.keys(
  groupBy(props.widgetHeader.displayBoxList, (i) => i.displayBoxName)
).reduce(
  (acc, cur, index) => ({
    ...acc,
    [cur]: colors[colorsKey[index]]['50']
  }),
  {}
)

function handleClosed() {
  emit('close')
}
</script>

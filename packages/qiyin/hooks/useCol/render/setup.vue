<template>
  <div class="flex items-center justify-center">
    <span
      role="img"
      class="icon-[material-symbols--settings] cursor-pointer transition-all hover:text-indigo-500"
      @click="colSetupHandler"
    ></span>
    <qy-dialog
      width="700px"
      title="表格设置"
      v-model="dialogOpen"
      @confirm="setCol"
    >
      <div class="flex space-x-4">
        <div class="w-9/12">
          <el-table
            row-key="index"
            highlight-current-row
            @current-change="handleCurrentChange"
            @row-click="clickRow"
            v-loading="loading"
            height="400px"
            border
            :cell-class-name="getCellStyle"
            :data="settingCols"
          >
            <cols />
          </el-table>
        </div>
        <div class="w-3/12 flex justify-between flex-col">
          <div class="flex flex-col space-y-2 justify-center items-center">
            <div>
              <div
                class="border border-solid rounded px-3 py-1.5 border-gray-300 text-gray-400"
                v-if="!currentSelect"
              >
                请选择列
              </div>
              <div
                v-else
                class="border border-solid rounded px-3 py-1.5 border-indigo-300 text-indigo-400"
              >
                {{
                  currentSelect.type in nonSetupColLabelMappings
                    ? nonSetupColLabelMappings[currentSelect.type]
                    : currentSelect.label
                }}
              </div>
            </div>
            <div>
              <el-button
                class="w-20"
                :disabled="!currentSelect"
                @click="move(currentSelectIndex, 0)"
              >
                <span
                  class="icon-[ph--arrow-line-up]"
                  role="img"
                  aria-hidden="true"
                ></span>
                <span class="ml-1"> 置顶 </span>
              </el-button>
            </div>
            <div>
              <el-button
                class="w-20"
                :disabled="!currentSelect"
                @click="move(currentSelectIndex, currentSelectIndex - 1)"
              >
                <span
                  class="icon-[material-symbols--arrow-upward]"
                  role="img"
                  aria-hidden="true"
                ></span>
                <span class="ml-1"> 上移 </span>
              </el-button>
            </div>
            <div>
              <el-button
                class="w-20"
                :disabled="!currentSelect"
                @click="move(currentSelectIndex, currentSelectIndex + 1)"
              >
                <span
                  class="icon-[ep--bottom]"
                  role="img"
                  aria-hidden="true"
                ></span>
                <span class="ml-1"> 下移 </span>
              </el-button>
            </div>
            <div>
              <el-button
                class="w-20"
                :disabled="!currentSelect"
                @click="move(currentSelectIndex, settingCols.length - 1)"
              >
                <span
                  class="icon-[ph--arrow-line-down]"
                  role="img"
                  aria-hidden="true"
                ></span>
                <span class="ml-1"> 置底 </span>
              </el-button>
            </div>
            <div>
              <el-button :disabled="!currentSelect" @click="setFixed('left')">
                <span
                  class="icon-[mingcute--arrow-to-left-line]"
                  role="img"
                  aria-hidden="true"
                ></span>
                <span class="ml-1"> 固定左边 </span>
              </el-button>
            </div>
            <div>
              <el-button :disabled="!currentSelect" @click="setFixed('right')">
                <span
                  class="icon-[mingcute--arrow-to-right-line]"
                  role="img"
                  aria-hidden="true"
                ></span>
                <span class="ml-1"> 固定右边 </span>
              </el-button>
            </div>
            <div>
              <el-button :disabled="!currentSelect" @click="setFixed(false)">
                <span
                  class="icon-[fluent--center-horizontal-20-regular]"
                  role="img"
                  aria-hidden="true"
                ></span>
                <span class="ml-1"> 取消固定 </span>
              </el-button>
            </div>
          </div>
          <div class="text-center gap-1">
            <el-button @click="resetDefault" class="!m-0">
              <span
                class="icon-[fluent-mdl2--reset]"
                role="img"
                aria-hidden="true"
              ></span>
              <span class="ml-2">恢复默认</span>
            </el-button>
            <el-button
              @click="deleteCache"
              type="danger"
              plain
              class="!mx-0 mt-2"
            >
              <span
                class="icon-[fluent-mdl2--reset]"
                role="img"
                aria-hidden="true"
              ></span>
              <span class="ml-2">删除缓存</span>
            </el-button>
          </div>
        </div>
      </div>
    </qy-dialog>
  </div>
</template>
<script setup lang="tsx">
import { ref, computed, onMounted, nextTick, toRef } from 'vue'
import type { Ref, VNode } from 'vue'
import type {
  ColumnProps,
  ElementPropsType as RawProps,
  SerializedCol
} from '../index'
import useCol, { unSettableColTypes } from '../index'
//@ts-ignore
import qyDialog from '@qiyin/components/qyDialog'
import { ElButton, ElMessage } from 'element-plus'
import { useLocalStorage, useScroll } from '@vueuse/core'
import { cloneDeep } from 'lodash-es'
import { omit, omitBy } from 'lodash-es'
import { getVNodeTextContext } from '../utils'
import useUserCache from '@qiyin/hooks/useUserCache'

type PropTypes = {
  col: ColumnProps
  props: RawProps
  cols: ColumnProps[]
  colsId: string | number
}
const props = defineProps<PropTypes>()

const colId = props.colsId
const { data, getCache, setCache, loading } = useUserCache(colId, {
  manual: true
})

async function init() {
  if (!props.colsId) return
  await getCache()
}

const emit = defineEmits(['setup', 'delete-cache'])

// rowEl保存点击行的元素用于滚动
const rowEl = ref<HTMLDivElement>()
const dialogOpen = ref(false)
const currentSelect = ref()
const settingCols = ref(props.cols.map(colSerializer))
const nonSetupColLabelMappings = {
  index: '序号',
  selection: '多选',
  expand: '展开',
  setup: '设置'
}

const currentSelectIndex = computed(() => {
  if (!currentSelect.value) return -1
  return settingCols.value.findIndex((col) => col === currentSelect.value)
})

const { cols } = useCol([
  {
    label: '列名',
    prop: 'label',
    showOverflowTooltip: true,
    render(h, { row }) {
      const icon =
        row.fixed === 'left' ? (
          <span
            class="icon-[mingcute--arrow-to-left-line]"
            role="img"
            aria-hidden="true"
          ></span>
        ) : row.fixed === 'right' ? (
          <span
            class="icon-[mingcute--arrow-to-right-line]"
            role="img"
            aria-hidden="true"
          ></span>
        ) : (
          <span
            class="icon-[fluent--center-horizontal-20-regular]"
            role="img"
            aria-hidden="true"
          ></span>
        )
      return (
        <div class="flex items-center">
          <span class="inline-flex items-center justify-center rounded-sm text-xs p-[1px] border border-solid border-indigo-300 text-indigo-500">
            {icon}
          </span>
          <span class="ml-1">
            {unSettableColTypes.includes(row.type)
              ? nonSetupColLabelMappings[row.type]
              : row.label}
          </span>
        </div>
      )
    }
  },
  {
    label: '列宽(px)',
    prop: 'width',
    width: 150,
    render(h, { row }) {
      return (
        <el-input
          placeholder="留空自动设置宽度"
          size="small"
          v-model={row.width}
        />
      )
    }
  },
  {
    label: '列显示',
    prop: 'visible',
    width: 100,
    render(h, { row }) {
      return (
        <el-switch
          disabled={unSettableColTypes.includes(row.type)}
          style="--el-switch-on-color: rgb(99 102 241)"
          v-model={row.visible}
        />
      )
    }
  }
])

function colSetupHandler() {
  dialogOpen.value = true
  init()
}

function move(from: number, to: number) {
  if (to < 0 || to > settingCols.value.length - 1) return
  if (to === settingCols.value.length - 1) {
    const item = settingCols.value.splice(from, 1)[0]
    settingCols.value.push(item)
  } else if (to === 0) {
    const item = settingCols.value.splice(from, 1)[0]
    settingCols.value.unshift(item)
  } else {
    ;[settingCols.value[from], settingCols.value[to]] = [
      settingCols.value[to],
      settingCols.value[from]
    ]
  }

  nextTick(() => {
    scrollToCenter()
  })
}

function scrollToCenter() {
  if (!rowEl.value) return

  const viewEl = rowEl.value.closest('.el-scrollbar__view')
  const scrollEl = rowEl.value.closest('.el-scrollbar__wrap')
  // 行元素
  const elementRect = rowEl.value.getBoundingClientRect()
  // 滚动容器元素（包括被滚动条卷去的高度）
  const viewRect = viewEl.getBoundingClientRect()
  // 视窗元素
  const scrollRect = scrollEl.getBoundingClientRect()

  const elementTop = elementRect.top - viewRect.top
  const elementCenter = scrollRect.height / 2 - elementRect.height / 2
  const scrollTop = elementTop - elementCenter

  scrollEl.scrollTo({
    top: scrollTop,
    behavior: 'smooth'
  })
}

function setFixed(fixed: 'left' | 'right' | false) {
  if (!currentSelect.value) return
  if (fixed === false) {
    delete currentSelect.value.fixed
  } else {
    currentSelect.value.fixed = fixed
  }
}

function colSerializer(col, index): SerializedCol & { index: any } {
  return {
    label: col.renderHeader
      ? getVNodeTextContext(col.renderHeader())
      : col.label,
    prop: col.prop,
    type: col.type,
    visible: col.visible ?? true,
    width: col.width ?? '',
    fixed: col.fixed ?? false,
    index
  }
}

function getCellStyle({ row }) {
  return ''
}

function clickRow(row, col, event) {
  rowEl.value = event.target.closest('.el-table__row')
}

function handleCurrentChange(val) {
  if (!val) return
  currentSelect.value = val
}

function resetDefault() {
  currentSelect.value = null
  if (!data.value.length) settingCols.value = props.cols.map(colSerializer)
  else settingCols.value = cloneDeep(data.value[0].rawCols)
}

async function deleteCache() {
  await setCache(colId, [])
  ElMessage.success('删除成功')
  emit('delete-cache')
}

async function setCol() {
  let cols = data.value[0]
  if (!cols) {
    cols = {
      rawCols: props.cols.map(colSerializer)
    }
  }
  await setCache(colId, [
    {
      ...cols,
      setCols: cloneDeep(settingCols.value)
    }
  ])
  dialogOpen.value = false
  emit('setup', settingCols.value, setCache)
}
</script>

<style></style>

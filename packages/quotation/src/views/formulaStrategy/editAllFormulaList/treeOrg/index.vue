<template>
  <div
    class="zm-main-container border-[1px] border-solid border-gray-200 rounded relative overflow-hidden w-full h-full flex"
    v-loading="loading"
    ref="zmMainContainer"
  >
    <!-- 类型列表 -->
    <TypeList v-model="typeListIsOpen" :data="typeData"></TypeList>

    <!-- 主区域+暂存区 -->
    <div
      class="flex flex-col transitionWidth"
      :class="[typeListIsOpen ? 'w-[calc(100%-250px)]' : 'w-[calc(100%-33px)]']"
    >
      <div
        ref="eleRef"
        class="zm-tree-org"
        @contextmenu.prevent
        style="transform: translate(0, 0)"
      >
        <div
          ref="zoomRef"
          class="zoom-container transitionWidth"
          :class="{ 'is-center': center && !horizontal }"
          :style="zoomStyle"
          @wheel="zoomWheel"
          @mousedown="onDragStart"
          @mousemove="onDrag"
          @mouseup="onDragStop"
          @mouseleave="onDragStop"
        >
          <div
            ref="treeRef"
            class="tree-org"
            :class="{ horizontal, collapsable }"
          >
            <TreeOrgNode
              :data="treeData"
              :props="keys"
              :lazy="lazy"
              :suffix="suffix"
              :horizontal="horizontal"
              :labelStyle="labelStyle"
              :collapsable="collapsable"
              :renderContent="renderContent"
              :selectedKey="selectedKey"
              :defaultExpandLevel="defaultExpandLevel"
              :selectedClassName="'tree-org-node__selected'"
              :labelClassName="labelClassName"
              :draggableOptions="{
                ...draggableOptions,
                handle: '.tree-org-node__content',
                onEnd: (evt) => treeToRecycleEnd(evt)
              }"
              @on-expand="handleExpand"
              @node-click="handleClick"
              @node-dblclick="handleDblclick"
              @node-mouseenter="nodeMouseenter"
              @node-mouseleave="nodeMouseleave"
              @node-contextmenu="nodeContextmenu"
            >
              <template v-if="$slots.default" v-slot:default="{ node }">
                <slot :node="node">
                  <div class="tree-org-node__text">
                    <span>{{ node.label }}</span>
                  </div>
                </slot>
              </template>
              <template v-if="$slots.expand" v-slot:expand="{ node }">
                <slot name="expand" :node="node">
                  <span class="tree-org-node__expand-btn"></span>
                </slot>
              </template>
            </TreeOrgNode>
          </div>
          <svg
            class="svg-line"
            id="svg-line-container"
            :style="{
              width: '100%',
              height: '100%',
              overflow: 'visible' // 允许内容超出容器
            }"
          >
            <line
              v-for="line in lines"
              :key="line.id"
              :x1="line.x1"
              :y1="line.y1"
              :x2="line.x2"
              :y2="line.y2"
              :stroke="line.stroke"
              stroke-width="1"
            />
          </svg>
        </div>
        <div
          v-if="!dialogVisible && !editDialogVisible"
          class="select-none absolute right-0 top-[50%] w-[20px] cursor-pointer text-gray-400"
          @click="openDialog"
        >
          展开
        </div>

        <Tools
          v-if="toolBar.visible"
          v-show="!dialogVisible"
          :tools="tools"
          :scale="zoomPercent"
          :placement="toolBar.placement"
          :is-horizontal="toolBar.isHorizontal"
          @on-multi="multiChange"
          @on-expand="expandChange"
          @on-scale="zoomOrgchart"
          @on-restore="restoreOrgchart"
          @on-preview="previewAll"
          @on-fullscreen="handleFullscreen"
        />
        <Contextmenu
          v-if="nodeMenus.length"
          v-model="contextmenu"
          :x="menuX"
          :y="menuY"
          :node="menuData"
          :data="data"
          :props="keys"
          :menus="nodeMenus"
          :disabled="disabled"
          :node-add="nodeAdd"
          :node-delete="nodeDelete"
          :node-edit="nodeEdit"
          :node-copy="nodeCopy"
          @contextmenu="handleContextMenuEvent"
          @on-node-copy="handleNodeCopyEvent"
          @on-node-delete="handleNodeDeleteEvent"
          @on-node-add="handleNodeAddEvent"
          @on-node-edit="handleNodeEditEvent"
        />
      </div>

      <Recycle
        v-if="!editDialogVisible"
        :draggableOptions="draggableOptions"
        v-model="recycleData"
        :checkType="beforeInsertChecking"
        :startLoading="startLoading"
        :stopLoading="stopLoading"
        :expandedKeys="expandedKeys"
        :treeData="treeData"
        :freshExpandedKeys="rebuildExpandedKeysFromTree"
        :addItem="props.addItem"
        :deleteItem="props.deleteItem"
        :saveLocalData="saveLocalData"
        class="h-[140px]"
      ></Recycle>
    </div>

    <!-- 添加节点的抽屉 -->
    <div v-click-outside="handleClose">
      <el-drawer
        v-if="mounted"
        v-model="dialogVisible"
        direction="rtl"
        class="drawerContainer"
        :with-header="false"
        append-to=".zm-tree-org"
        size="65%"
        modal-class="bg-transparent"
      >
        <AddDiaLog
          v-if="mounted && !isActuallyInput"
          append-to=".drawerContainer"
          :open="dialogVisible"
          :open-tag-name="addDialogOpenTagName"
          @select-change="handleSelectChange"
          @close="handleClose"
          @tags-dragger-to-recycle="handleTagsDraggerToRecycle"
          @tags-dragger-to-tree="handleTagsDraggerToTree"
        ></AddDiaLog>
      </el-drawer>
    </div>

    <!-- 编辑详情的抽屉 -->
    <div v-click-outside="handleClose">
      <el-drawer
        v-if="mounted"
        v-model="editDialogVisible"
        direction="btt"
        :with-header="false"
        append-to=".zm-tree-org"
        size="65%"
        modal-class="bg-transparent"
      >
        <Form :data="clickNode" @commit="handleFormCommit" />
      </el-drawer>
    </div>
    <Preview
      :title="'完整公式预览'"
      :open="previewDialog"
      :data="previewData"
      @handleClose="previewDialog = false"
      @handleClick="handlePreviewClick"
    >
    </Preview>
  </div>
</template>

<script lang="ts">
// 1. 常量和类型定义
import type { PropType } from 'vue'
import { defineComponent } from 'vue'
import type { IMenu, INodeData, IKeysProps, DefineMenus } from './utils/types'
import vDraggable from './directives/v-draggable'
import { ClickOutside as vClickOutside, ElMessageBox } from 'element-plus'
import {
  findIndexByNode,
  findLastNodeInData,
  findNodeById
} from './utils/utils'
import { add, cloneDeep, throttle } from 'lodash-es'
import { customPinyin, pinyin } from 'pinyin-pro'

const DEFAULT_MENUS = [
  { name: '复制文本', command: 'copy' },
  { name: '新增节点', command: 'add' },
  { name: '编辑节点', command: 'edit' },
  { name: '删除节点', command: 'delete' }
]

export default defineComponent({
  name: 'TreeOrg',
  directives: {
    vDraggable
  }
})
</script>

<script setup lang="ts">
import {
  ref,
  computed,
  reactive,
  watch,
  nextTick,
  onBeforeMount,
  useSlots,
  onMounted,
  onUnmounted,
  toRaw
} from 'vue'
import { FormulaTogetherAPI } from '@/api/__generated__'
import TreeOrgNode from './components/node'
import Tools from './components/tools'
import Contextmenu from './components/contextmenu'
import Preview from './components/preview'
import TypeList from './components/typeList'
import Recycle from './components/recycle'
import AddDiaLog from '../addDialog'
import { randomString } from './utils/fns'
import { stopClick } from './store'
import Form from '../form/index.vue'
import type { INode, IMousePosition, LoadFn, IRefs } from './utils/types'
import { ElMessage } from 'element-plus'
import to from 'await-to-js'

const { getCombinationById, saveCombination } = FormulaTogetherAPI

// 组件Props
const props = defineProps({
  data: {
    type: Object,
    required: true
  },
  center: Boolean,
  props: {
    type: Object as PropType<IKeysProps>,
    default: () => ({
      id: 'id',
      pid: 'pid',
      label: 'label',
      expand: 'expand',
      children: 'children'
    })
  },
  toolBar: {
    type: Object,
    default: () => ({
      data: {
        expand: true,
        scale: true,
        zoom: true,
        restore: true,
        fullscreen: true
      },
      placement: 'top-right',
      isHorizontal: true,
      visible: true
    })
  },
  disabled: {
    // 是否禁用编辑
    type: Boolean,
    default: false
  },
  scalable: {
    // 是否可缩放
    type: Boolean,
    default: true
  },
  clickDelay: {
    // 点击延迟
    type: Number,
    default: 260
  },
  lazy: Boolean, // 懒加载
  load: Function as PropType<LoadFn>, // 加载子树数据的方法，仅当 lazy 属性为true 时生效
  defaultExpandLevel: Number,
  defaultExpandKeys: {
    type: Array,
    default() {
      return []
    }
  },
  horizontal: Boolean,
  collapsable: Boolean,
  renderContent: Function,
  labelStyle: Object,
  labelClassName: {
    type: [Function, String]
  },
  selectedClassName: {
    type: [Function, String]
  },
  defineMenus: {
    type: [Array, Function] as PropType<IMenu[] | DefineMenus>,
    default: () => DEFAULT_MENUS
  },
  nodeAdd: Function,
  nodeDelete: Function,
  nodeEdit: Function,
  nodeCopy: Function,
  filterNodeMethod: Function,
  zoomRatio: {
    // 每次滚轮缩放的倍数
    type: Number,
    default: 0.1
  },
  draggableOptions: {
    type: Object,
    default: () => ({
      group: 'tree-node',
      animation: 150
    })
  },
  draggable: {
    type: Boolean,
    default: false
  },
  deleteItem: {
    type: Function,
    default: () => true
  },
  addItem: {
    type: Function,
    default: () => true
  },
  readLocal: {
    type: Boolean,
    default: () => false
  }
})

// 组件Emits
const emit = defineEmits([
  'on-restore',
  'on-zoom',
  'on-expand',
  'on-expand-all',
  'on-node-blur',
  'on-node-click',
  'on-node-dblclick',
  'on-node-mouseenter',
  'on-node-mouseleave',
  'on-contextmenu',
  'on-node-copy',
  'on-node-delete',
  'on-node-focus',
  'on-node-add',
  'on-node-edit',
  'on-dragger-to-tree',
  'on-dragger-to-recycle',
  'on-form-submit',
  'on-drag',
  'on-drag-stop'
])

// 获取插槽信息
const slots = useSlots()

const mounted = ref(false)
const dialogVisible = ref(false)
const editDialogVisible = ref(false)

// 元素引用
const eleRef = ref<HTMLElement>()
const treeRef = ref<HTMLElement>()
const zoomRef = ref<HTMLElement>()

const nodeMoving = ref(false)
const parenNode = reactive({ value: {} as INode | null })
const contextmenu = ref(false)
const menuX = ref(0)
const menuY = ref(0)
const menuData = ref({} as INode)
const nodeMenus = ref([] as IMenu[])
const scale = ref(1)
const expanded = ref(false)
const multiExpand = ref(false)
const fullscreen = ref(false)
const cloneData = ref({})
const suffix = randomString(6)
const clickPosition = ref(0)
const zmMainContainer = ref()
const loading = ref(false)
const typeListIsOpen = ref(true)
const expandedKeys = ref<Map<number, Set<string | number>>>(new Map())
let timer: any = null
const maxLevel = ref(-1)
const addDialogOpenTagName = ref('first')
const previewDialog = ref(false)
const previewData = ref([])
const hoverNode = ref<INodeData | null>(null)

watch(
  () => expandedKeys.value,
  (newVal) => {},
  {
    immediate: true,
    deep: true
  }
)

// 可以加入实际入参组的类型
const actuallyInputList = ref([
  'GC_FP_FORM',
  'GC_FP_MODEL',
  'GC_FP_RANGE',
  'GC_FP_FUNCTION'
])

// 实际入参组可以添加的类型
const actuallyAcceptParamList = ref([
  'GC_FP_OUTSIDE',
  'GC_FP_FORMULA',
  'GC_FP_VARIABLE',
  'GC_FP_BOX'
])

// 可以打开详情编辑框的类型
const editDialogVisibleList = ref([
  'formulaCombinationVOList',
  'variableList',
  'rangeVOList',
  'actuallyInput',
  'GC_FP_FORMULA',
  'GC_FP_VARIABLE',
  'GC_FP_RANGE',
  'GC_NOR_PARAM'
])

const isActuallyInput = ref(false)

let cloneRecycleData = [
  {
    name: 'attributeVOList',
    key: 'GC_FP_OUTSIDE',
    label: '外部入参',
    tagName: 'attrName',
    mainKey: 'attrCode',
    value: [],
    style: {
      background: 'transparent'
    }
  },
  {
    name: 'formVOList',
    key: 'GC_FP_FORM',
    label: '表单入参',
    tagName: 'formName',
    mainKey: 'formCode',
    value: [],
    style: {
      background: 'transparent'
    }
  },
  {
    name: 'formModelVOList',
    key: 'GC_FP_MODEL',
    label: '计算模型',
    tagName: 'formModelName',
    mainKey: 'formModelCode',
    value: [],
    style: {
      background: 'transparent'
    }
  },
  {
    name: 'formulaCombinationVOList',
    key: 'GC_FP_FORMULA',
    label: '公式入参',
    tagName: 'formulaName',
    mainKey: 'formulaCode',
    value: [],
    style: {
      background: 'transparent'
    }
  },
  {
    name: 'variableList',
    key: 'GC_FP_VARIABLE',
    label: '公共变量',
    tagName: 'publicVariableName',
    mainKey: 'publicVariableCode',
    value: [],
    style: {
      background: 'transparent'
    }
  },
  {
    name: 'rangeVOList',
    key: 'GC_FP_RANGE',
    label: '自定义区间',
    tagName: 'rangeName',
    mainKey: 'rangeCode',
    value: [],
    style: {
      background: 'transparent'
    }
  },
  {
    name: 'intermediateBoxConfigList',
    key: 'GC_FP_BOX',
    label: '中间箱变量',
    tagName: 'intermediateBoxName',
    mainKey: 'intermediateBoxCode',
    value: [],
    style: {
      background: 'transparent'
    }
  },

  {
    name: 'selfDefineConfigList',
    key: 'GC_FP_FUNCTION',
    label: '自定义函数',
    tagName: 'selfDefineFuncName',
    mainKey: 'selfDefineFuncCode',
    value: [],
    style: {
      background: 'transparent'
    }
  },
  {
    name: 'actuallyInput',
    key: 'GC_NOR_PARAM',
    label: '实际入参',
    tagName: 'inputParamGroupName',
    mainKey: 'inputParamGroupCode',
    value: [],
    style: {
      background: '#57cc99',
      color: '#FFFFFF'
    }
  },
  {
    name: 'symbol',
    key: 'symbol',
    label: '符号',
    tagName: 'symbolValue',
    mainKey: 'symbolCode',
    value: [],
    style: {
      background: 'transparent'
    }
  }
]
// 连线数组
const lines = ref([])

// 更新连接线
async function updateLines() {
  await nextTick()
  lines.value = []

  const containerEl = document.getElementById('svg-line-container')
  if (!containerEl) return
  const containerRect = containerEl.getBoundingClientRect()

  const findLines = (parent) => {
    const pEl = document.getElementById(`node${parent.id}`)
    if (!pEl) return
    const pRect = pEl.getBoundingClientRect()

    if (parent.children && parent.children.length) {
      // 找到展开/收起按钮元素
      const expandBtn = pEl.querySelector('.tree-org-node__expand')
      if (!expandBtn) return
      const expandBtnRect = expandBtn.getBoundingClientRect()

      // 计算按钮的位置（作为连线的起点）
      const btnX =
        (expandBtnRect.left + expandBtnRect.width / 2 - containerRect.left) /
        scale.value
      const btnY =
        (expandBtnRect.top + expandBtnRect.height / 2 - containerRect.top) /
        scale.value

      parent.children.forEach((child) => {
        const cEl = document.getElementById(`node${child.id}`)
        if (!cEl) return
        const cRect = cEl.getBoundingClientRect()

        if (child.type != 'symbol') {
          // 计算按钮到子节点的连线
          const x1 = btnX
          const y1 = btnY
          const x2 =
            (cRect.left + cRect.width / 2 - containerRect.left) / scale.value
          const y2 = (cRect.top - containerRect.top) / scale.value

          // console.log(child)
          lines.value.push({
            id: `expand-btn-${child.id}`,
            x1,
            y1,
            x2,
            y2,
            stroke: child.$$data.isRangeResult ? '#67C23A' : '#409eff'
          })
        }
        // 递归子节点
        findLines(child)
      })
    }
  }

  findLines(treeData.value)
}

const openDialog = () => {
  dialogVisible.value = true
  typeListIsOpen.value = false
  addDialogOpenTagName.value = 'first'
}

const recycleData = ref([])
const typeData = ref(cloneDeep(cloneRecycleData))

// const drawerSize = computed(() => {
//   if (!clickPosition.value) return '65%'

//   // drawer 的高度 = 100% - 点击位置 - 2%(间隔)
//   const size = parseFloat((98 - clickPosition.value).toFixed(2))

//   return `${size}%`
// })

// 修改 zoomStyle 计算属性
// const zoomStyle = computed(() => {
//   let heightPercent = 100

//   // console.log(123123213213321123, editDialogVisible.value, clickPosition.value)
//   if (editDialogVisible.value && clickPosition.value) {
//     // 树的高度 = 点击位置
//     heightPercent = parseFloat(clickPosition.value.toFixed(2))
//   }

//   return {
//     width: `${dialogVisible.value ? 34 : 100 / scale.value}%`,
//     height: `${heightPercent / scale.value}%`,
//     transform: `scale(${scale.value})`,
//     transformOrigin: 'left top'
//   }
// })

// 修改 zoomStyle 计算属性
const zoomStyle = computed(() => {
  return {
    width: `${dialogVisible.value ? 34 : 100 / scale.value}%`,
    height: `${editDialogVisible.value ? 34 : 100 / scale.value}%`,
    transform: `scale(${scale.value})`,
    transformOrigin: 'left top'
  }
})

const zoomPercent = computed(() => {
  return `${Math.round(scale.value * 100)}%`
})

const tools = computed(() => {
  return {
    multi: props.toolBar.data?.multi ?? true,
    expand: props.toolBar.data?.expand ?? true,
    scale: props.toolBar.data?.scale ?? true,
    zoom: props.toolBar.data?.zoom ?? true,
    restore: props.toolBar.data?.restore ?? true,
    fullscreen: props.toolBar.data?.fullscreen ?? true
  }
})

function beforeInsertChecking(node, toNode) {
  // toNode需要接受实际入参组 但是node不是实际入参组
  // toNode不能接受实际入参组 但是node是实际入参组
  // toNode是实际入参组 但是node不是入参组可接受的类型
  console.log(node, toNode)
  if (
    (node.type === 'GC_NOR_PARAM' &&
      !actuallyInputList.value.includes(toNode.type)) ||
    (actuallyInputList.value.includes(toNode.type) &&
      node.type !== 'GC_NOR_PARAM') ||
    (!actuallyAcceptParamList.value.includes(node.type) &&
      toNode.type == 'GC_NOR_PARAM')
  ) {
    ElMessage.warning(
      `${node.label}(${node?.typeName || '未知类型'}) 不能添加到 ${
        toNode.label
      }(${toNode?.typeName || '未知类型'}) 中`
    )
    return false
  } else {
    return true
  }
}

// 将 onUnmounted 移到外部
onMounted(() => {
  nextTick(() => {
    mounted.value = true
    const svgLineContainer = document.getElementById('svg-line-container')
    const resizeObserver = new ResizeObserver((entries) => {
      updateLines()
    })
    resizeObserver.observe(svgLineContainer)
    window.addEventListener('keydown', handleKeyDown)
  })
})

// 将清理操作移到外部
onUnmounted(() => {
  console.log('销毁了')
  const svgLineContainer = document.getElementById('svg-line-container')
  if (svgLineContainer) {
    const resizeObserver = new ResizeObserver((entries) => {
      updateLines()
    })
    resizeObserver.disconnect()
  }
  window.removeEventListener('keydown', handleKeyDown)
})

// 属性配置
const keys = reactive(
  Object.assign(
    {
      id: 'id',
      pid: 'pid',
      label: 'label',
      contactLabel: 'formAttrName',
      expand: 'expand',
      children: 'children',
      isLeaf: 'isLeaf'
    },
    props.props
  )
)

const clickNode = ref<INodeData | null>(null)
//根据名称形成编码
function capitalize(val) {
  let code = pinyin(val, {
    pattern: 'first',
    type: 'array',
    toneType: 'none'
  }).join('')
  return pinyin(code, {
    toneType: 'none'
  })
    .replace(/\s/g, '')
    .toUpperCase()
}

/**
 * name 是旧版type
 * nameV1 是新版type
 * 这里可以不用做处理
 * @param val
 */
const handleSelectChange = async (val) => {
  loading.value = true
  const { attrType, attrValue, row } = val
  console.log('row', attrType, attrValue, row)

  for (const item of cloneRecycleData) {
    if (item.name == attrType.name) {
      if (
        attrType.name === 'formVOList' ||
        attrType.name === 'formModelVOList'
      ) {
        // 这两个是tab 里面的数据
        recycleData.value.push({
          attributeList:
            attrType.name === 'formVOList'
              ? row.attributelist
              : row.priceFormList[0].attributelist,
          type: attrType.nameV1,
          typeName: attrType.label,
          label: row[item.tagName],
          value: row[item.mainKey],
          formAttrValue: attrValue['attrCode'],
          formAttrName: attrValue['attrName'],
          isCopy: attrValue['isCopy'] ?? false,
          _uid: Math.floor(Date.now() + Math.random() * 1000)
        })
      } else {
        if (
          attrType.name == 'formulaCombinationVOList' &&
          attrValue['isCopy']
        ) {
          await ElMessageBox.prompt('新公式名称', '复制公式以加入到暂存区', {
            confirmButtonText: '确认',
            cancelButtonText: '取消',
            inputValue: attrValue[item.tagName]
          })
            .then(async (value) => {
              try {
                // 复制并提交一个新节点
                const [err, res] = await to(
                  getCombinationById({
                    code: attrValue.formulaCode
                  })
                )
                let body = {}

                Object.assign(body, res.data)

                body.formulaName = value.value
                body.formulaCode = 'FT-' + capitalize(body.formulaName)

                const res2 = await saveCombination(body)
                if (res2.code != 200) {
                  ElMessage.error('复制公式时出错')
                } else {
                  recycleData.value.push({
                    ...res2.data,
                    type: attrType.nameV1,
                    typeName: attrType.label,
                    label: body.formulaName,
                    value: body.formulaCode,
                    isCopy: attrValue['isCopy'] ?? false,
                    _uid: Math.floor(Date.now() + Math.random() * 1000)
                  })
                }
                loading.value = false
              } catch {
                ElMessage.error('复制公式时出错')
                loading.value = false
              }
            })
            .catch(() => {
              loading.value = false
            })
        } else {
          recycleData.value.push({
            type: attrType.nameV1,
            typeName: attrType.label,
            label: attrValue[item.tagName],
            value: attrValue[item.mainKey],
            formAttrValue: null,
            formAttrName: null,
            isCopy: attrValue['isCopy'] ?? false,
            _uid: Math.floor(Date.now() + Math.random() * 1000)
          })
          loading.value = false
        }
      }
    }
  }

  saveLocalData()
  loading.value = false
}

function handleClose(e) {
  if (dialogVisible.value) {
    if (
      e.target.closest(
        '.el-drawer__body, .el-select-dropdown__list, .el-select__input-wrapper, .el-overlay-dialog, .is-message-box'
      )
    ) {
      return
    } else {
      dialogVisible.value = false
      isActuallyInput.value = false
    }
  } else if (editDialogVisible.value) {
    if (
      e.target.closest(
        '.el-drawer__body, .el-select-dropdown__list, .el-select__input-wrapper, .el-overlay-dialog, .tree-org-node__content'
      )
    ) {
      return
    } else {
      editDialogVisible.value = false
      selectedKey.value = null
    }
  }
}

const handleTagsDraggerToRecycle = (val) => {
  props.deleteItem(val)
}

const handleTagsDraggerToTree = (val) => {
  props.addItem(val)
}

function rebuildExpandedKeysFromTree() {
  // console.log('执行了')
  const newExpandedKeys = new Map()
  function traverse(node) {
    if (!node) return
    if (node.expand) {
      if (!newExpandedKeys.has(node.$$level)) {
        newExpandedKeys.set(node.$$level, new Set())
      }
      newExpandedKeys.get(node.$$level).add(node.id)
    }
    if (node.children && node.children.length) {
      node.children.forEach(traverse)
    }
  }
  // 支持根节点是数组或单个对象
  if (Array.isArray(treeData.value)) {
    treeData.value.forEach(traverse)
  } else {
    traverse(treeData.value)
  }
  expandedKeys.value = newExpandedKeys
}

const treeToRecycleEnd = async (evt) => {
  loading.value = true

  maxLevel.value = Math.max(...expandedKeys.value.keys())

  // console.log(123312312132, maxLevel.value)
  // const nodeData = JSON.parse(evt.item.getAttribute('data-list'))
  // console.log('treeToRecycleEnd', evt, nodeData)
  if (evt.originalEvent.srcElement.id == 'delete-container') {
    // console.log('目标被删除了')
    const nodeData = JSON.parse(evt.item.getAttribute('data-list'))

    // 删除目标
    await props.deleteItem({
      nodeData,
      needsDelete: true
    })
    await nextTick()
    evt.item.remove()
    loading.value = false
    saveLocalData()
  } else if (evt.to.id == 'recycle-container-main') {
    // 移动到回收站
    const nodeData = JSON.parse(evt.item.getAttribute('data-list'))
    // console.log('移动到回收站', nodeData)

    await props
      .deleteItem({
        nodeData,
        needsDelete: true
      })
      .then(() => {
        if (nodeData.type !== 'symbol') {
          recycleData.value.splice(evt.newIndex, 0, {
            ...nodeData,
            _uid: Math.floor(Date.now() + Math.random() * 1000)
          })
        }
      })

    await nextTick()
    evt.item.remove()
    loading.value = false
    saveLocalData()
  } else if (evt.to.closest('.tree-org-node__children')) {
    // 本级
    const nodeData = JSON.parse(evt.item.getAttribute('data-list'))

    // 父级
    const toNodeData = JSON.parse(evt.to.getAttribute('data-list'))[0]

    // 祖父级
    const toNodeParentData = findNodeById(treeData.value, toNodeData.pid)[
      '$$data'
    ]

    // console.log(
    //   '从树到树',
    //   evt,
    //   'nodeData',
    //   nodeData,
    //   'toNodeData',
    //   toNodeData,
    //   'toNodeParentData'
    // )

    if (toNodeData.pid == nodeData.pid) {
      // console.log('平级顺序')
      // 如果是同位置移动则不变
      if (evt.oldIndex == evt.newIndex) {
        loading.value = false
        return
      }
      // 插入前节点对应检查,false就是节点对应错误 回滚数据
      if (!beforeInsertChecking(nodeData, toNodeParentData)) {
        await props.deleteItem({
          nodeData: {
            label: nodeData.label,
            value: nodeData.value,
            formAttrCode: nodeData.formAttrCode ?? null,
            formAttrName: nodeData.formAttrName ?? null,
            type: nodeData.type,
            id: nodeData.id,
            pid: nodeData.pid,
            isCopy: nodeData?.isCopy ?? false
          },
          needsDelete: true
        })
        await nextTick()
        await props.addItem({
          nodeData: {
            label: nodeData.label,
            value: nodeData.value,
            formAttrCode: nodeData.formAttrCode ?? null,
            formAttrName: nodeData.formAttrName ?? null,
            type: nodeData.type,
            pid: nodeData.pid,
            isCopy: nodeData?.isCopy ?? false,
            id: Date.now() + Math.floor(Math.random() * 1000)
          },
          insertIndex: evt.oldIndex
        })

        await nextTick()
        evt.item.remove()
        console.log('执行了')
        loading.value = false
        rebuildExpandedKeysFromTree()
      } else {
        // 执行插入
        await props.addItem({
          nodeData,
          insertIndex: evt.newIndex,
          order: true
        })
        await nextTick()
        evt.item.remove()
        loading.value = false
        rebuildExpandedKeysFromTree()
      }
    } else {
      console.log('移动到父级子级')
      // 插入前节点对应检查,false就是节点对应错误 回滚数据
      if (!beforeInsertChecking(nodeData, toNodeParentData)) {
        await props.deleteItem({
          nodeData,
          needsDelete: true
        })

        await props.addItem({
          nodeData: {
            ...nodeData,
            id: Date.now() + Math.floor(Math.random() * 1000)
          },
          insertIndex: evt.oldIndex
        })
        loading.value = false
      } else {
        // 执行插入
        await props.deleteItem({
          nodeData,
          needsDelete: true
        })
        await props.addItem({
          nodeData: {
            ...nodeData,
            pid: toNodeParentData.id,
            id: Date.now() + Math.floor(Math.random() * 1000)
          },
          insertIndex: evt.newIndex
        })
        await nextTick()
        evt.item.remove()
        loading.value = false
      }
    }
  }
  rebuildExpandedKeysFromTree()
  saveLocalData()
}

// 初始化树数据
function initNodes(nodeData: INodeData) {
  let { defaultExpandLevel = 0 } = props

  // 保留当前展开的level层级
  // 防止每次调用initNodes的时候都会使用props.defaultExpandLevel 的值
  if (maxLevel.value > 0) {
    defaultExpandLevel = maxLevel.value + 1
  }
  // console.log('maxLevel.value', maxLevel.value)

  const data2node = (data: INodeData, level: number): INode => {
    const { id, label, contactLabel, pid, expand, children, isLeaf } = keys
    const cloneData = {}
    Object.keys(data).map((key) => {
      if (['hidden', 'disabled', 'className', 'style'].includes(key)) {
        cloneData[key] = data[key]
      }
    })
    const childNodes = data[children] as Array<INodeData>
    const childLevel = level + 1
    const _expand = data[expand]
    const _id = data[id]
    if (_expand) {
      if (data?.children && data?.children?.length > 0) {
        if (!expandedKeys.value.has(level)) {
          expandedKeys.value.set(level, new Set<string | number>())
        }

        // 如果是单选模式，先清除当前层级的所有展开节点
        if (!multiExpand.value) {
          expandedKeys.value.get(level).clear()
        }

        // 添加当前节点到展开列表
        expandedKeys.value.get(level).add(_id)
      }
    } else if (_expand === undefined && level < defaultExpandLevel) {
      if (data?.children && data?.children?.length > 0) {
        // 如果原来的level 有值则不再给level赋值  单选的情况
        if (!expandedKeys.value.has(level) && !multiExpand.value) {
          expandedKeys.value.set(level, new Set<string | number>())
          expandedKeys.value.get(level).add(_id)
        }
      }
    }

    updateLines()

    return {
      ...cloneData,
      id: _id,
      label:
        data[label] +
        (contactLabel && data[contactLabel] ? `(${data[contactLabel]})` : ''),
      pid: data[pid],
      expand: expandedKeys.value.get(level)?.has(_id) ?? false,
      children: childNodes
        ? childNodes.map((child) => {
            return data2node(child, childLevel)
          })
        : undefined,
      isLeaf: data[isLeaf],
      type: data['type'],
      $$level: level,
      $$data: data,
      $$focused: data.focused || false
    }
  }
  return data2node(nodeData, 0)
}

const treeData = ref(initNodes(props.data))

const left = ref(0)
const top = ref(0)
const isDragging = ref(false)
const startX = ref(0)
const startY = ref(0)

function onDragStart(e) {
  if (!props.draggable || !e.altKey) return // 只有在按下 Alt 键时触发
  if (!e.target.classList.contains('tree-org-node__text')) {
    isDragging.value = true
    startX.value = e.clientX - left.value
    startY.value = e.clientY - top.value
  }
}

const onDrag = throttle((e) => {
  if (e.target.closest('.moveable')) {
    isDragging.value = false
    return
  }

  if (!isDragging.value || !e.altKey) {
    isDragging.value = false
    return
  }

  left.value = e.clientX - startX.value
  top.value = e.clientY - startY.value

  // 防止视图超出边界
  // preventOutOfBounds(left.value, top.value)
  updateView(left.value, top.value)
}, 16)

function onDragStop(e) {
  isDragging.value = false
}

function updateView(x, y) {
  nextTick(() => {
    left.value = x
    top.value = y
    const zoomContainer = treeRef.value as HTMLElement
    const svgLineContainer = document.getElementById('svg-line-container')
    if (zoomContainer) {
      zoomContainer.style.transform = `translate(${left.value}px, ${top.value}px)`
      svgLineContainer.style.transform = `translate(${left.value}px, ${top.value}px)`
    }
  })
}

function nodeMouseenter(e: MouseEvent, node: INode) {
  hoverNode.value = node
  if (nodeMoving.value) {
    parenNode.value = node
  }
  emit('on-node-mouseenter', e, node.$$data, node)
  return true
}

function nodeMouseleave(e: MouseEvent, node: INode) {
  hoverNode.value = null
  if (nodeMoving.value) {
    parenNode.value = null
  }
  emit('on-node-mouseleave', e, node.$$data, node)
  return true
}

function nodeContextmenu(e: MouseEvent, node: INode) {
  // if (node.label.includes('暂无')) return
  e.stopPropagation()
  e.preventDefault()
  const { defineMenus } = props
  if (Array.isArray(defineMenus)) {
    if (node.id == 1) {
      const filteredMenus = defineMenus.filter(
        (menu) =>
          menu?.name !== '赋值' &&
          menu?.name !== '添加节点' &&
          menu?.name !== '删除节点'
      )
      nodeMenus.value = filteredMenus
    } else if (
      node.type == 'actuallyInput' ||
      node.type == 'attributeVOList' ||
      node.type == 'variableList' ||
      node.type == 'GC_NOR_PARAM' ||
      node.type == 'GC_FP_OUTSIDE' ||
      node.type == 'GC_FP_VARIABLE' ||
      node.type == 'symbol'
    ) {
      const filteredMenus = defineMenus.filter(
        (menu) => menu?.name !== '预览公式' && menu?.name !== '展开公式'
      )
      nodeMenus.value = filteredMenus
    } else {
      nodeMenus.value = defineMenus
    }
  } else if (typeof defineMenus === 'function') {
    nodeMenus.value = defineMenus(e, node) || []
  }
  contextmenu.value = true

  menuX.value = e.clientX
  menuY.value = e.clientY
  menuData.value = node
}
/**
 * 打开菜单
 * @param arg
 */
function handleContextMenuEvent(arg: any) {
  const { node, command } = arg
  if (command == 'add') {
    typeListIsOpen.value = false
  }
  if (arg.command == 'previewFormulaCombination') {
    const { result, formulaString } = getNodeData(node)
    console.log(formulaString)
    previewDialog.value = true
    previewData.value = result
  }
  emit('on-contextmenu', arg)
}

function handleNodeCopyEvent(txt: string) {
  emit('on-node-copy', txt)
}

function handleNodeDeleteEvent(data: INodeData) {
  emit('on-node-delete', data)
}

function handleNodeAddEvent(data: INodeData) {
  dialogVisible.value = true
  addDialogOpenTagName.value = 'first'
  emit('on-node-add', data)
}

function handleNodeEditEvent(data: INodeData) {
  dialogVisible.value = true
  isActuallyInput.value = true
  emit('on-node-edit', data)
}
function zoomWheel(e: WheelEvent) {
  // 只有在按住 Alt 键的情况下才执行缩放操作
  if (!props.scalable || !e.altKey) return
  e.preventDefault()
  // 鼠标滚轮缩放
  if (e.deltaY < 0) {
    zoomOrgchart(props.zoomRatio)
  } else {
    zoomOrgchart(-props.zoomRatio)
  }
  emit('on-zoom', scale.value)
}

function zoomOrgchart(zoom: number) {
  if (!props.scalable) return
  const value = Number(scale.value) + zoom
  if (zoom > 0) {
    scale.value = Math.min(3, value)
  } else {
    scale.value = Math.max(0.3, value)
  }
}

function restoreOrgchart() {
  scale.value = 1
  left.value = 0
  top.value = 0
  updateView(left.value, top.value)
  emit('on-restore')
}

function findParentNode(
  el: HTMLElement | null,
  className: string
): HTMLElement | null {
  if (!el) return null
  if (el.classList.contains(className)) return el
  return findParentNode(el.parentElement, className)
}

const selectedKey = ref()
async function handleClick(e: MouseEvent, node: INode) {
  if (stopClick.get()) return
  clearTimeout(timer)
  await nextTick()
  timer = setTimeout(() => {
    // 获取点击的节点元素
    const nodeElement = findParentNode(
      e.target as HTMLElement,
      'tree-org-node__text'
    )

    if (nodeElement && eleRef.value) {
      const nodeRect = nodeElement.getBoundingClientRect()
      const containerRect = eleRef.value.getBoundingClientRect()

      // 计算点击元素底部位置的百分比，保留两位小数
      const bottomPercent = parseFloat(
        (
          ((nodeRect.bottom - containerRect.top) / containerRect.height) *
          100
        ).toFixed(2)
      )
      clickPosition.value =
        bottomPercent > 60 || bottomPercent < 35 ? 35 : bottomPercent
    }

    emit('on-node-click', e, node.$$data, node)
    clickNode.value = cloneDeep(node.$$data)
    // 打开详情编辑框
    if (
      editDialogVisibleList.value.includes(clickNode.value.type) &&
      !clickNode.value.label.includes('暂无')
    ) {
      editDialogVisible.value = true
    } else {
      if (clickNode.value.label.includes('暂无')) {
        addDialogOpenTagName.value = 'second'
        dialogVisible.value = true
      }
      editDialogVisible.value = false
    }
    selectedKey.value = node.$$data.id
  }, props.clickDelay)
}

function handleDblclick(e: MouseEvent, node: INode) {
  // 取消上次延时未执行的方法
  clearTimeout(timer)
  // 此处为单击事件要执行的代码
  emit('on-node-dblclick', e, node.$$data, node)
}

// 展开指定节点
const expandNode = (node) => {
  if (!node) return

  // 关闭其他已展开的节点
  if (!multiExpand.value) {
    expandedKeys.value.forEach((ids, level) => {
      if (level !== node.$$level) {
        ids.forEach((id) => {
          const otherNode = findNodeById(treeData.value, id)
          if (otherNode) {
            otherNode.expand = false // 折叠其他节点
          }
        })
      }
    })
  }

  // 展开当前节点
  node.expand = true
  if (!expandedKeys.value.has(node.$$level)) {
    expandedKeys.value.set(node.$$level, new Set<string | number>())
  }
  expandedKeys.value.get(node.$$level).add(node.id)

  // 递归展开所有子节点
  if (node.children && node.children.length) {
    node.children.forEach((child) => {
      expandNode(child)
    })
  }
}

// 节点展开 折叠事件
function handleExpand(e: MouseEvent, node: INode) {
  editDialogVisible.value = false
  selectedKey.value = null
  e.stopPropagation()

  const collapseAllChildren = (node) => {
    if (!node || !node.children) return
    node.expand = false
    for (const child of node.children) {
      collapseAllChildren(child)
    }
  }

  const el = document.querySelector(`.is-root_${suffix}`) as HTMLElement
  if (el) {
    const level = node.$$level
    const currentExpandedIds = expandedKeys.value.get(level)
    maxLevel.value = level
    if (!multiExpand.value) {
      // 同时只展开一个节点
      if (node.expand) {
        // 如果当前节点已展开，则折叠它
        node.expand = false
        expandedKeys.value.delete(level)
        // 清除所有子节点的展开状态
        clearChildrenExpand(node)
      } else {
        // 如果当前节点未展开
        // 1. 如果同级有其他展开的节点，先折叠它
        if (currentExpandedIds) {
          currentExpandedIds.forEach((id) => {
            const currentExpandedNode = findNodeById(treeData.value, id)
            if (currentExpandedNode) {
              collapseAllChildren(currentExpandedNode)
            }
          })
        }
        // 2. 展开当前节点
        node.expand = true
        if (!expandedKeys.value.has(level)) {
          expandedKeys.value.set(level, new Set<string | number>())
        }
        expandedKeys.value.get(level).add(node.id)

        if (props.lazy && props.load) {
          loadData(node, props.load, () => {})
        }
      }
    } else {
      // 支持同时展开多个节点
      if (node.expand) {
        node.expand = false
        expandedKeys.value.get(level)?.delete(node.id)
        if (expandedKeys.value.get(level)?.size === 0) {
          expandedKeys.value.delete(level)
        }
        clearChildrenExpand(node)
      } else {
        node.expand = true
        if (!expandedKeys.value.has(level)) {
          expandedKeys.value.set(level, new Set<string | number>())
        }
        expandedKeys.value.get(level).add(node.id)
        if (props.lazy && props.load) {
          loadData(node, props.load, () => {})
        }
      }
    }
    // console.log('展开了节点', expandedKeys.value)
    maxLevel.value = Math.max(...expandedKeys.value.keys())
    emit('on-expand', e, node.$$data, node)
  }
  rebuildExpandedKeysFromTree()
  updateLines()
}
const handleKeyDown = (e: KeyboardEvent) => {
  // 如果正在编辑对话框，不处理这些快捷键
  if (dialogVisible.value || editDialogVisible.value) {
    return
  }

  const symbolItem = {
    label: null,
    value: null,
    type: 'symbol'
  }

  switch (e.key) {
    case '+':
      // 加号
      e.preventDefault()
      addToHoverItem(
        Object.assign({}, symbolItem, {
          label: '+',
          value: '+'
        })
      )
      break
    case '-':
      // 减号
      e.preventDefault()
      addToHoverItem(
        Object.assign({}, symbolItem, {
          label: '-',
          value: '-'
        })
      )
      break
    case '*':
    case '8':
      // 乘号 (支持数字键盘的 * 和主键盘的 Shift + 8)
      if (e.key === '8' && !e.shiftKey) return
      e.preventDefault()
      addToHoverItem(
        Object.assign({}, symbolItem, {
          label: '*',
          value: '*'
        })
      )
      break
    case '/':
    case '7':
      // 除号 (支持数字键盘的 / 和主键盘的 Shift + 7)
      if (e.key === '7' && !e.shiftKey) return
      e.preventDefault()
      addToHoverItem(
        Object.assign({}, symbolItem, {
          label: '/',
          value: '/'
        })
      )
      break
    case '(':
    case '9':
      // 左括号 (支持数字键盘的 ( 和主键盘的 Shift + 9)
      if (e.key === '9' && !e.shiftKey) return
      e.preventDefault()
      addToHoverItem(
        Object.assign({}, symbolItem, {
          label: '(',
          value: '('
        })
      )
      break
    case ')':
    case '0':
      // 右括号 (支持数字键盘的 ) 和主键盘的 Shift + 0)
      if (e.key === '0' && !e.shiftKey) return
      e.preventDefault()
      addToHoverItem(
        Object.assign({}, symbolItem, {
          label: ')',
          value: ')'
        })
      )
      break
  }
}

async function addToHoverItem(item) {
  if (!hoverNode.value) return

  // console.log(12321123, hoverNode.value)
  startLoading()
  const toIndex = findIndexByNode(treeData.value, hoverNode.value)
  const toNodeData = findNodeById(treeData.value, hoverNode.value.pid)['$$data']

  const nodeData = {
    label: item.label,
    value: item.value,
    type: 'symbol',
    tagName: '符号',
    typeName: '符号',
    pid: hoverNode.value.pid,
    isCopy: hoverNode.value?.isCopy ?? false,
    id: Date.now() + Math.floor(Math.random() * 1000)
  }

  if (!beforeInsertChecking(nodeData, toNodeData)) {
    stopLoading()
    return
  }

  await props.addItem({
    nodeData: nodeData,
    insertIndex: toIndex + 1
  })
  stopLoading()
}

const startLoading = () => {
  loading.value = true
}

const stopLoading = () => {
  loading.value = false
  updateLines()
}

// 添加新函数：清除子节点的展开状态
function clearChildrenExpand(node: INode) {
  if (!node.children) return

  const startLevel = node.$$level + 1
  // 获取所有展开的层级
  const levels = Array.from(expandedKeys.value.keys())
  // 清除所有子层级的展开状态
  levels.forEach((level) => {
    if (level > node.$$level) {
      expandedKeys.value.delete(level)
    }
  })

  // 递归设置所有子节点的展开状态为false
  const setChildrenCollapse = (children: Array<INode>) => {
    children.forEach((child) => {
      child.expand = false
      if (child.children) {
        setChildrenCollapse(child.children)
      }
    })
  }

  setChildrenCollapse(node.children)
}

function loadData(node: INode, load: LoadFn, cb: () => void) {
  load(node, (data: Array<INodeData>, auto: boolean) => {
    const { children } = keys
    node.isLeaf = !data.length
    if (data.length) {
      node.$$data[children] = data
      auto && cb()
    }
  })
}

function filter(value: any) {
  const filterNodeMethod = props.filterNodeMethod
  if (!filterNodeMethod)
    throw new Error('[Tree] filterNodeMethod is required when filter')
  const traverse = function (node: INodeData) {
    const childNodes = (node.children as Array<INodeData>) || []

    childNodes.forEach((child) => {
      child.$$hidden = !filterNodeMethod.call(child, value, child)
      traverse(child)
    })

    if (node.$$hidden && childNodes.length) {
      let unHidden = true
      unHidden = childNodes.some((child) => !child.$$hidden)

      node.$$hidden = !unHidden
    }
    if (!value) return

    if (!node.$$hidden && node.children) node.expand = true
  }

  traverse(treeData.value)
}

function handleFocus(e: MouseEvent, data: INodeData, node: INode) {
  emit('on-node-focus', e, data, node)
}

function handleBlur(e: MouseEvent, data: INodeData, node: INode) {
  const { id, label } = keys
  const childNodes = menuData.value.children || []
  for (let i = childNodes.length; i > 0; i--) {
    const item = childNodes[i - 1]
    if (item[id] === '' && item[label] === '') {
      childNodes.splice(i - 1, 1)
      break
    }
  }
  emit('on-node-blur', e, data, node)
}

function handleFullscreen(e: string) {
  fullscreen.value = !fullscreen.value
  if (e === 'esc') {
    return
  }
  if (fullscreen.value) {
    launchIntoFullscreen()
  } else {
    exitFullscreen()
  }
}

function launchIntoFullscreen() {
  // 全屏
  const element = eleRef.value as HTMLElement
  if (element.requestFullscreen) {
    element.requestFullscreen()
  }
}

function exitFullscreen() {
  // 退出全屏
  if (document.exitFullscreen) {
    document.exitFullscreen()
  }
}

// 折叠
function collapse(list: Array<INode>) {
  list.forEach((child) => {
    if (child.expand) {
      child.expand = false
      expandedKeys.value.get(child.$$level)?.delete(child.id)
      if (expandedKeys.value.get(child.$$level)?.size === 0) {
        expandedKeys.value.delete(child.$$level)
      }
    }
    child.children && collapse(child.children)
  })
}

// 展开状态
function expandChange(val) {
  expanded.value = !expanded.value

  typeListIsOpen.value = !expanded.value
  if (!expanded.value) {
    expandedKeys.value.clear()
  }
  changeRootClass(expanded.value)
  toggleExpand(treeData.value, expanded.value)

  maxLevel.value = Math.max(...expandedKeys.value.keys())
  emit('on-expand-all', expanded.value)
}

// 节点展开模式选择
function multiChange(val) {
  multiExpand.value = val
  changeRootClass(multiExpand.value)
  if (!val) {
    // 切换到单选模式时，需要重新处理展开状态
    const newExpandedKeys = new Map<number, Set<string | number>>()

    // 遍历所有层级
    expandedKeys.value.forEach((ids, level) => {
      // 获取该层级的最后一个展开节点
      const lastId = Array.from(ids).pop()
      if (lastId) {
        // 只保留最后一个节点
        newExpandedKeys.set(level, new Set([lastId]))
      }
    })

    // 更新展开状态
    expandedKeys.value = newExpandedKeys

    // 更新树节点的展开状态
    const updateNodeExpand = (node: INode) => {
      const level = node.$$level
      const isExpanded = expandedKeys.value.get(level)?.has(node.id) ?? false
      node.expand = isExpanded

      if (node.children) {
        node.children.forEach(updateNodeExpand)
      }
    }

    // 从根节点开始更新
    if (Array.isArray(treeData.value)) {
      treeData.value.forEach(updateNodeExpand)
    } else {
      updateNodeExpand(treeData.value)
    }

    ElMessage.warning('单节点展开模式')
  } else {
    ElMessage.warning('多节点展开模式')
  }
  setData(props.data)
}

/**
 * 处理树形数据，提取节点信息
 * @param node 当前节点
 * @param parentNode 父节点
 * @param path 路径数组
 */
function getNodeData(node: any, parentNode: any = null, path: string[] = []) {
  /**
   * 递归公式会展开每一个节点里面的内容
   * 区间、入参组、自定义函数 是需要加括号的 里面的每一个节点需要用 逗号 分割
   */
  const result: any[] = []
  // 需要括号的类型
  const squareList = [
    'selfDefineConfigList',
    'rangeVOList',
    'actuallyInput',
    'GC_FP_FUNCTION',
    'GC_FP_RANGE',
    'GC_NOR_PARAM'
  ]

  // 需要加入逗号的类型
  const commaList = [
    'rangeVOList',
    'actuallyInput',
    'selfDefineConfigList',
    'GC_FP_RANGE',
    'GC_NOR_PARAM',
    'GC_FP_FUNCTION'
  ]

  // 不需要展示标签的类型
  const showLabelList = [
    'rangeVOList',
    'actuallyInput',
    'formulaCombinationVOList',
    'GC_FP_FORMULA',
    'GC_FP_RANGE',
    'GC_NOR_PARAM'
  ]

  // 内部递归函数
  function processNode(
    node: any,
    parentNode: any = null,
    path: string[] = [],
    index = 0,
    siblingsCount = 1
  ) {
    // 使用 toRaw 处理当前节点
    const rawNode = toRaw(node)
    const { children, style, ...rest } = rawNode

    // 构建当前节点的路径信息
    const currentPath = [...path]
    if (parentNode?.label && !parentNode.label.includes('暂无')) {
      currentPath.push(parentNode['$$data'].id)
    }

    const processedNode = {
      ...rest,
      parentInfo: parentNode ?? null,
      sourcePath: currentPath
    }

    const nodeType = processedNode['$$data'].type
    const parentType = parentNode?.$$data?.type

    if (!processedNode.label.includes('暂无')) {
      if (squareList.includes(nodeType)) {
        result.push({
          ...processedNode,
          label: '(',
          type: 'symbol'
        })
      }

      if (!showLabelList.includes(nodeType)) {
        result.push(processedNode)
        if (commaList.includes(parentType) && index < siblingsCount - 1) {
          result.push({
            ...processedNode,
            label: ',',
            type: 'symbol'
          })
        }
      }
    }

    if (children?.length) {
      children.forEach((child, idx) => {
        processNode(child, node, currentPath, idx, children.length)
      })
    }

    if (squareList.includes(nodeType)) {
      result.push({
        ...processedNode,
        label: ')',
        type: 'symbol'
      })
    }
  }

  const formatNode = findNodeById(treeData.value, node.id)

  // 调用内部函数处理节点
  processNode(formatNode, parentNode, path)

  const formulaString = result.map((item) => item.label).join('')

  console.log(
    'node',
    node,
    'parentNode',
    parentNode,
    'path',
    path,
    'result',
    result
  )
  return {
    result,
    formulaString
  }
}

// 预览页面
function previewAll() {
  const { result } = getNodeData(treeData.value)

  // arr.forEach((li2) => {
  //   console.log('处理后的数组：', li2)
  // })

  previewDialog.value = true
  previewData.value = result
}

// setTimeout(() => {
//   previewAll()
// }, 1000)
const changeRootClass = (val) => {
  if (val) {
    // 多节点
    document.documentElement.style.setProperty(
      '--tree-node-children-position',
      'relative'
    )
    document.documentElement.style.setProperty(
      '--tree-node-children-top',
      '60px' // absolute 和 relative 相差47px
    )
    document.documentElement.style.setProperty(
      '--tree-node-flex-direction',
      'column'
    )
  } else {
    // 单节点
    document.documentElement.style.setProperty(
      '--tree-node-children-position',
      'absolute'
    )
    document.documentElement.style.setProperty(
      '--tree-node-children-top',
      '107px' // absolute 和 relative 相差47px
    )
    document.documentElement.style.setProperty(
      '--tree-node-flex-direction',
      'row'
    )
  }

  updateLines()
}

changeRootClass(multiExpand.value)

// 工具栏折叠 展开
function toggleExpand(data: INode | Array<INode>, val: boolean) {
  if (Array.isArray(data)) {
    data.forEach((item) => {
      if (val) {
        if (item.children && item.children?.length > 0) {
          if (!expandedKeys.value.has(item.$$level)) {
            expandedKeys.value.set(item.$$level, new Set<string | number>())
          }
          expandedKeys.value.get(item.$$level).add(item.id)
        }
      } else {
        expandedKeys.value.get(item.$$level)?.delete(item.id)
        if (expandedKeys.value.get(item.$$level)?.size === 0) {
          expandedKeys.value.delete(item.$$level)
        }
      }
      item.expand = val
      if (item.children && item.children?.length > 0) {
        toggleExpand(item.children, val)
      }
    })
  } else {
    if (val) {
      if (!expandedKeys.value.has(data.$$level)) {
        expandedKeys.value.set(data.$$level, new Set<string | number>())
      }
      expandedKeys.value.get(data.$$level).add(data.id)
    } else {
      expandedKeys.value.get(data.$$level)?.delete(data.id)
      if (expandedKeys.value.get(data.$$level)?.size === 0) {
        expandedKeys.value.delete(data.$$level)
      }
    }
    data.expand = val
    if (data.children && data.children?.length > 0) {
      toggleExpand(data.children, val)
    }
  }

  maxLevel.value = Math.max(...expandedKeys.value.keys())
}

const typeListIsOpenBigWidth = ref(false)
function setData(data: INodeData) {
  treeData.value = initNodes(data)

  // console.log('treeData.value', treeData.value)

  typeData.value = cloneDeep(cloneRecycleData)
  initTypeData(data)
  // 移除符号的类型
  typeData.value = typeData.value.filter((item) => item.name != 'symbol')

  updateLines()
  // typeData.value.forEach((item) => {
  //   if (item?.value?.length > 1) {
  //     typeListIsOpenBigWidth.value = true
  //   }
  // })
}

// 完整公式预览
function handlePreviewClick(item) {
  console.log(item)
  setExpandNode(item, false)
}

function initTypeData(data) {
  if (data.type === 'symbol') return

  // 找到当前 type 对应的分组
  const targetType = typeData.value.find(
    (item) => item.key === data.type && !data.label.includes('暂无')
  )

  if (targetType) {
    // 检查是否已存在相同 value 的数据，避免重复添加
    const exists = targetType.value.some((v) => v.value === data.value)
    if (!exists) {
      targetType.value.push(data)
    }
  }

  // 递归处理子节点
  if (data.children && Array.isArray(data.children)) {
    data.children.forEach((item) => {
      initTypeData(item)
    })
  }
}

function getExpandKeys() {
  return Array.from(expandedKeys.value.entries()).map(([level, id]) => ({
    level,
    id
  }))
}

function setExpandKeys(keys: Array<{ level: number; id: number | string }>) {
  expandedKeys.value = new Map()
  keys.forEach(({ level, id }) => {
    if (!expandedKeys.value.has(level)) {
      expandedKeys.value.set(level, new Set<string | number>())
    }
    expandedKeys.value.get(level).add(Number(id))
  })
  setData(props.data)
}

/**
 * 这里的逻辑是给定一个node
 * 找到这个node里面最深层里面的node,然后往上找 依次展开
 * @param node 展开的节点
 * @param needOpenChild 是否展开子级
 */
function setExpandNode(node, needOpenChild = false, expandAll = false) {
  if (!node) return
  const foundNode = findNodeById(treeData.value, node.id)
  node = foundNode

  // 存储需要展开的节点信息
  const nodesToExpand: Array<{ level: number; id: number | string }> = []

  let lastNode = null
  if (needOpenChild) {
    lastNode = findLastNodeInData(node, true)?.node ?? node

    if (!foundNode?.children || foundNode.children.length == 0) {
      return
    }
  } else {
    lastNode = node
  }
  console.log(lastNode, 123231213)

  // 从当前节点开始，向上查找所有父节点
  let currentNode = lastNode
  // console.log(123312321123312, node, lastNode)

  while (currentNode) {
    // 将当前节点的 level 和 id 添加到数组中
    const childNode = findNodeById(treeData.value, currentNode.id)

    // 更新 maxLevel
    if (childNode.$$level > maxLevel.value) {
      maxLevel.value = childNode.$$level
    }

    nodesToExpand.push({ level: childNode.$$level, id: childNode.id })

    // 如果当前节点是根节点（level 为 0），则停止查找
    if (childNode.$$level === 0) break

    // 查找当前节点的父节点
    const parentNode = findNodeById(treeData.value, currentNode.pid)
    if (!parentNode) break // 如果没有找到父节点，则停止查找

    // 继续向上查找
    currentNode = parentNode
  }

  console.log('123132123', nodesToExpand)
  // 设置需要展开的节点
  setExpandKeys(nodesToExpand)
}

const handleFormCommit = async (val) => {
  clickNode.value = null
  selectedKey.value = null
  await nextTick()
  editDialogVisible.value = false
  emit('on-form-submit', val)
}

function saveLocalData() {
  localStorage.setItem('recycleDataList', JSON.stringify(recycleData.value))
}

// 监听数据变化
watch(
  () => props.data,
  (newVal, oldVal) => {
    if (newVal !== oldVal) {
      expandedKeys.value.clear()
    }
    setData(props.data)
  },
  {
    deep: true
  }
)

watch(
  () => props.readLocal,
  (newVal, oldVal) => {
    if (newVal) {
      const recycleDataList = localStorage.getItem('recycleDataList')
      recycleData.value = JSON.parse(recycleDataList) ?? []
    }
  },
  {
    deep: true
  }
)

// 在 drawer 关闭时重置点击位置
// watch(editDialogVisible, (val) => {
//   if (!val) {
//     clickPosition.value = 0
//   }
// })

// 暴露方法给父组件
defineExpose({
  filter,
  setData,
  getExpandKeys,
  setExpandKeys,
  setExpandNode,
  rebuildExpandedKeysFromTree
})
</script>

<style>
@import './styles/index.scss';
</style>

<style scoped>
:deep(.el-overlay) {
  z-index: -1 !important;
  background-color: transparent !important;
}

:deep(.el-drawer__body) {
  padding: 15px;
}

/* 在你的 CSS 文件中添加这个类 */
.hide-scrollbar {
  scrollbar-width: none; /* Firefox 隐藏滚动条 */
}

.hide-scrollbar::-webkit-scrollbar {
  display: none; /* Chrome 和 Safari 隐藏滚动条 */
}

.transition-width {
  transition: all 0.3s ease; /* 设置宽度变化的过渡时间和效果 */
}

.svg-line {
  position: absolute;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: -1;
  overflow: visible;
}

.transitionWidth {
  transition: width 0.3s ease;
}
</style>

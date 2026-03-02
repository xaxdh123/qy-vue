<template>
  <el-form v-bind="attrs" class="qiyin-query-form relative w-full">
    <div class="flex flex-wrap">
      <draggable
        item-key="key"
        :class="
          clsx(
            `flex flex-wrap gap-0.5 min-h-[65px] transition-all p-0.5 w-full`,
            sorting && 'ring-1 ring-inset ring-gray-300'
          )
        "
        :componentData="{
          tag: 'div',
          type: 'transition-group'
        }"
        :animation="200" 
        group="form-item"
        :disabled="!sorting"
        v-model="activeModel"
        @start="drag = true"
        @end="drag = false"
        ghost-class=""
      >
        <template #item="{ element }">
          <div
            :class="dragItemCls"
            class="relative p-1"
            @mousedown="
              (e) => {
                if (!sorting) return
                currentDragging = element
              }
            "
          >
            <component :is="getVNode(element)" />
            <div
              v-if="sorting"
              class="w-full h-full bg-black opacity-0 rounded absolute top-0 left-0 transition-all duration-75"
              :class="
                currentDragging && currentDragging.key === element.key
                  ? '!opacity-5'
                  : ''
              "
            ></div>
          </div>
        </template>
        <template #footer>
          <div class="m-qf-sm flex">
            <el-button
              type="primary"
              class="w-15"
              :loading="queryLoading"
              @click="handleQueryClick"
            >
              查询
            </el-button>
            <el-button class="w-15" @click="reset"> 重置 </el-button>
            <SaveComponent class="ml-3" :on-select="handleQueryClick" />
          </div>
          <slot />
        </template>
      </draggable>
    </div>
    <div v-if="props.itemDraggable" class="absolute right-0 top-0">
      <div
        title="拖拽排列"
        class="flex group items-center w-6 h-6 justify-center bg-white border border-solid border-gray-500 rounded cursor-pointer hover:bg-gray-200 hover:shadow transition-all"
        @click="
          () => {
            expand = !expand
            if (!expand) handleCancel()
          }
        "
      >
        <div
          class="icon-[bx--down-arrow-alt] transition-all"
          :class="expand && 'rotate-180'"
          role="img"
          aria-hidden="true"
        ></div>
      </div>
    </div>
    <div
      v-show="expand"
      class="w-full absolute bg-white shadow-lg z-[1000] slide-to"
    >
      <el-divider class="!my-[8px]"
        ><span class="text-xs">备用字段</span>
      </el-divider>
      <div>
        <draggable
          item-key="key"
          class="flex flex-wrap gap-2 min-h-[65px] transition-all p-0.5"
          :class="sorting && 'ring-1 ring-inset ring-gray-300'"
          group="form-item"
          :componentData="{
            tag: 'div',
            type: 'transition-group'
          }"
          :animation="200"
          v-model="spareModel"
          @start="drag = true"
          @end="drag = false"
          ghost-class=""
          :disabled="!sorting"
        >
          <template #item="{ element }">
            <div
              :class="dragItemCls"
              class="relative p-1"
              @mousedown="
                (e) => {
                  if (!sorting) return
                  currentDragging = element
                }
              "
            >
              <component :is="getVNode(element)" />
              <div
                v-if="sorting"
                class="w-full h-full bg-black opacity-0 rounded absolute top-0 left-0 transition-all duration-75"
                :class="
                  currentDragging && currentDragging.key === element.key
                    ? '!opacity-5'
                    : ''
                "
              ></div>
            </div>
          </template>
        </draggable>
        <div
          v-if="!sorting && !spareModel.length"
          class="flex flex-col justify-center items-center absolute top-6 w-full"
        >
          <div
            class="icon-[lets-icons--blank-alt-duotone] text-[2.5rem] mx-auto opacity-40"
            role="img"
            aria-hidden="true"
          ></div>
          <div class="text-gray-400/80 text-[0.7rem]">无备用字段</div>
        </div>
      </div>
      <div
        class="mt-2 border-t border-solid border-l-0 border-r-0 border-b-0 border-gray-200 flex"
      >
        <el-button
          text
          size="large"
          type="primary"
          @click="sorting = true"
          v-if="!sorting"
          >编辑排序</el-button
        >
        <div v-else>
          <el-button text size="large" type="primary" @click="handleSave"
            >保 存</el-button
          >
          <el-button text size="large" type="primary" @click="handleCancel"
            >取 消</el-button
          >
          <el-button text size="large" type="danger" @click="handleReset"
            >重置排序</el-button
          >
        </div>
        <el-button text size="large" @click="handleClose">关闭</el-button>
      </div>
    </div>
  </el-form>
</template>
<script setup lang="tsx" name="QiyinQueryForm">
import { useFormItem } from '@qiyin/hooks'
import { FormItemSet, Options } from '@qiyin/hooks/useFormItem'
import { computed, ref, useAttrs, useSlots, watch, onMounted } from 'vue'
import draggable from 'vuedraggable'
import clsx from 'clsx'

interface QinyinQueryFormProps {
  /**
   * 表单模型，用defineFormModel方法定义
   */
  model: FormItemSetSpare[]
  /**
   * 表单配置项
   */
  options?: Options
  /**
   * 是否支持表单项的拖拽排序
   */
  itemDraggable?: boolean
  /**
   * 查询按钮的加载状态
   */
  queryLoading?: boolean
  modelValue?: unknown
}

type FormItemSetSpare = FormItemSet & { _spare?: boolean }

const props = defineProps<QinyinQueryFormProps>()

const emit = defineEmits(['update:modelValue', 'query'])

// 获取 localStorage 的 key
const getStorageKey = () => {
  if (!props.options?.id) {
    return null
  }
  return `qyQueryForm_${props.options.id}`
}

// 从 localStorage 读取字段配置
function loadModelConfig() {
  const storageKey = getStorageKey()
  if (!storageKey) {
    return null
  }

  try {
    const saved = localStorage.getItem(storageKey)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (e) {
    console.warn('[qyQueryForm] 读取 localStorage 配置失败:', e)
  }
  return null
}

// 保存字段配置到 localStorage
function saveModelConfig() {
  const storageKey = getStorageKey()
  if (!storageKey) {
    return
  }

  try {
    const config = {
      activeKeys: activeModel.value.map((item: any) => item.key || item.asKey),
      spareKeys: spareModel.value.map((item: any) => item.key || item.asKey),
      spareMap: {} as Record<string, boolean>
    }

    // 记录所有字段的 spare 状态
    ;[...activeModel.value, ...spareModel.value].forEach((item) => {
      const key = item.key || item.asKey
      if (key) {
        config.spareMap[key] = item._spare || false
      }
    })

    localStorage.setItem(storageKey, JSON.stringify(config))
  } catch (e) {
    console.warn('[qyQueryForm] 保存 localStorage 配置失败:', e)
  }
}

// 初始化 activeModel 和 spareModel
function initializeModels() {
  const savedConfig = loadModelConfig()
  const allModels = props.model

  if (savedConfig) {
    // 从 localStorage 读取配置
    const { activeKeys, spareKeys, spareMap } = savedConfig

    // 创建字段映射
    const modelMap = new Map<string, FormItemSetSpare>()
    allModels.forEach((item) => {
      const key = item.key || item.asKey
      if (key) {
        // 恢复 spare 状态
        if (spareMap && spareMap[key] !== undefined) {
          item._spare = spareMap[key]
        }
        modelMap.set(key, item)
      }
    })

    // 按照保存的顺序分配字段
    const active: FormItemSetSpare[] = []
    const spare: FormItemSetSpare[] = []

    // 先处理 activeKeys
    if (activeKeys && Array.isArray(activeKeys)) {
      activeKeys.forEach((key) => {
        const item = modelMap.get(key)
        if (item) {
          active.push(item as FormItemSetSpare)
          modelMap.delete(key)
        }
      })
    }

    // 再处理 spareKeys
    if (spareKeys && Array.isArray(spareKeys)) {
      spareKeys.forEach((key) => {
        const item = modelMap.get(key)
        if (item) {
          spare.push(item as FormItemSetSpare)
          modelMap.delete(key)
        }
      })
    }

    // 处理未在配置中的字段（新增字段）
    modelMap.forEach((item) => {
      if (item._spare) {
        spare.push(item as FormItemSetSpare)
      } else {
        active.push(item as FormItemSetSpare)
      }
    })

    // @ts-expect-error - Type inference issue with FormItemSet
    activeModel.value = active
    // @ts-expect-error - Type inference issue with FormItemSet
    spareModel.value = spare
  } else {
    allocateModels()
  }
}

function allocateModels() {
  // 没有保存的配置，根据 spare 字段初始化
  const active: FormItemSetSpare[] = []
  const spare: FormItemSetSpare[] = []
  const allModels = props.model
  allModels.forEach((item) => {
    if (item.spare) {
      spare.push(item as FormItemSetSpare)
    } else {
      active.push(item as FormItemSetSpare)
    }
  })

  // @ts-expect-error - Type inference issue with FormItemSet
  activeModel.value = active
  // @ts-expect-error - Type inference issue with FormItemSet
  spareModel.value = spare
}

const activeModel = ref<FormItemSetSpare[]>([])
const spareModel = ref<FormItemSetSpare[]>([])

const drag = ref(false)
const expand = ref(false)
const sorting = ref(false)
const currentDragging = ref()
// 保存原始模型引用，用于取消操作
const originalActiveModel = ref<FormItemSetSpare[]>([])
const originalSpareModel = ref<FormItemSetSpare[]>([])

// 初始化
onMounted(() => {
  initializeModels()
  // 保存原始状态用于取消（使用浅拷贝避免引用同一数组）
  originalActiveModel.value = [...activeModel.value]
  originalSpareModel.value = [...spareModel.value]
})

const dragItemCls = computed(() => {
  if (sorting.value) {
    return 'ring-1 ring-inset ring-blue-300 rounded cursor-move hover:opacity-80'
  }
  return ''
})

// 合并 activeModel 和 spareModel 用于 useFormItem
// useFormItem 需要所有字段（包括 active 和 spare）来正确工作
// 直接使用 props.model，因为所有字段都应该在表单中可用
const { formItems, modelForm, getFormItemVNode, SaveComponent, reset } =
  useFormItem(props.model, props.options)

function getVNode(element: FormItemSetSpare) {
  bindKeydownEnterEvent(element)
  return getFormItemVNode(element)
}

function bindKeydownEnterEvent(element: FormItemSetSpare) {
  const isInput =
    !element.type || element.type === 'string' || element.type === 'number'
  if (isInput && !(element.props as any)?.onKeydown) {
    ;((element.props as any) || (element.props = {})).onKeydown = (
      e: KeyboardEvent
    ) => {
      if (e.key === 'Enter') {
        handleQueryClick()
      }
    }
  }
}

/**
 * 因为要等组件初始化完成父组件才能获取到modelForm
 * 所以如果父组件要使用modelForm作为查询条件过滤项的话
 * 父组件初始化query事件请放在onMounted中执行
 */
watch(
  modelForm,
  (val) => {
    emit('update:modelValue', val)
  },
  { immediate: true }
)

watch(
  () => props.modelValue,
  (val) => {
    Object.assign(modelForm, props.modelValue)
  },
  { deep: true }
)

// 监听拖拽结束，更新字段的 spare 状态
watch(
  [activeModel, spareModel],
  () => {
    // 更新 activeModel 中字段的 spare 状态
    activeModel.value.forEach((item) => {
      item._spare = false
    })
    // 更新 spareModel 中字段的 spare 状态
    spareModel.value.forEach((item) => {
      item._spare = true
    })
  },
  { deep: true }
)

// 保存处理
function handleSave() {
  saveModelConfig()
  // 更新原始状态（使用浅拷贝避免引用同一数组）
  originalActiveModel.value = [...activeModel.value]
  originalSpareModel.value = [...spareModel.value]
  sorting.value = false
}

// 取消处理
function handleCancel() {
  // 恢复原始状态
  activeModel.value = originalActiveModel.value
  spareModel.value = originalSpareModel.value
  sorting.value = false
}

// 重置排序到最新 props.model 的默认配置
function handleReset() {
  allocateModels()
  saveModelConfig()
  originalSpareModel.value = [...spareModel.value]
  originalActiveModel.value = [...activeModel.value]

  sorting.value = false
}

function handleClose() {
  handleCancel()
  expand.value = false
  sorting.value = false
}

function handleQueryClick() {
  emit('query')
}

// 监听 props.model 变化，始终使用最新配置
watch(
  () => props.model,
  () => {
    initializeModels()
    originalActiveModel.value = [...activeModel.value]
    originalSpareModel.value = [...spareModel.value]
  },
  { deep: true }
)

const attrs = useAttrs()

if (props.itemDraggable && !props.options?.id) {
  console.error('[qyQueryForm] itemDraggable 需要设置 id 属性')
}
</script>
<style scoped>
.slide-to {
  animation: slide-to-bottom 0.2s ease-in-out forwards;
}
@keyframes slide-to-bottom {
  from {
    opacity: 0;
    height: 0px;
  }
  to {
    height: auto;
    opacity: 1;
  }
}
</style>

<template>
  <div :data-product-code="props.product.prod_code">
    <div class="flex pc:justify-between pc:items-center mobile:flex-col">
      <div
        :class="[
          'flex items-center py-0.5 px-1 transition-all flex-1 mr-2',
          isRootWidget && 'cursor-pointer'
        ]"
      >
        <div
          :class="[
            ' md:left-[-4px] flex justify-center relative [&_.el-icon]:text-[12px] mobile2XL:w-[24px] mobile2XL:h-[24px] w-[32px] h-[32px] items-center mobile2XL:p-0.5',
            context.expandable
              ? 'cursor-pointer select-none bg-gray-100/50 rounded-full'
              : ''
          ]"
          @click="context.expandable ? handleShowChildren(!showChildren) : null"
        >
          <div :class="[isRootWidget ? 'text-gray-800' : 'text-gray-400']">
            <el-icon v-if="showChildren">
              <ArrowDownBold v-if="isRootWidget" />
              <Bottom v-else />
            </el-icon>
            <el-icon v-else>
              <ArrowRightBold v-if="isRootWidget" />
              <Right v-else />
            </el-icon>
          </div>
        </div>
        <span
          @click="
            () => {
              if (!isRootWidget) return
              context.expandable ? handleShowChildren(!showChildren) : null
            }
          "
          class="flex items-center justify-between w-full"
          :class="[
            size === 'small'
              ? 'text-[0.75rem] whitespace-nowrap'
              : 'text-[0.95rem]'
          ]"
        >
          <div class="flex items-center basis-full">
            <span class="cursor-pointer">
              <el-popover placement="right" :width="350" trigger="click">
                <template #reference>
                  <el-image
                    class="w-[25px] h-[25px] mx-2"
                    @click.stop=""
                    :src="props.product[PARAMS_LABEL.MODEL].tinyLogo"
                  >
                    <template #error>
                      <div
                        class="image-slot bg-gray-50 flex justify-center items-center h-[30px] w-[30px]"
                      >
                        <el-icon><icon-picture /></el-icon>
                      </div>
                    </template>
                  </el-image>
                </template>
                <el-image
                  :src="props.product[PARAMS_LABEL.MODEL].displayImage"
                  class="w-[310px] h-auto"
                >
                  <template #error>
                    <div
                      class="flex flex-col image-slot bg-red-50 justify-center items-center h-[100px] w-[320px]"
                    >
                      <el-icon size="20" class=""><icon-picture /></el-icon>
                      <div class="mt-2 text-gray-400">加载失败</div>
                    </div>
                  </template>
                </el-image>
              </el-popover>
            </span>
            <div
              class="font-bold truncate mobile2XL:text-sm flex items-center"
              :class="
                isSameVersion
                  ? isRootWidget
                    ? 'text-gray-800'
                    : 'text-gray-500'
                  : 'text-yellow-600'
              "
            >
              <span> {{ props.product.prod_name }} </span>
              <span
                v-if="context.readonly && isRootWidget"
                class="text-[0.6rem] ml-1 text-white rounded bg-[var(--product-primary)] px-1.5 py-0.5"
                >只读</span
              >
              <el-popover
                class="box-item"
                title="产品版本不匹配"
                placement="right-start"
                width="500px"
                v-if="!isSameVersion"
              >
                <template #reference>
                  <el-icon class="ml-1"><WarningFilled /></el-icon>
                </template>
                <template #default>
                  <product-diff-view
                    :current-product="props.product"
                    :default-value-product="props.defaultValue"
                  />
                </template>
              </el-popover>
            </div>
            <div v-if="context.widgetNameEditable">
              <el-button
                v-if="!widgetNameEdit"
                bg
                class="ml-2 mobile2XL:ml-1 [&_span]:!hidden"
                size="small"
                text
                title="修改部件名"
                type="primary"
                :icon="Edit"
                @click.stop="widgetNameEdit = true"
              >
                <!-- {{ displayAttr ? '隐藏属性' : '显示属性' }} -->
              </el-button>
              <div
                v-else
                class="ml-2 mobile2XL:ml-1 [&_span]:!hidden flex items-center"
              >
                <el-input
                  @click.stop=""
                  v-model="widgetNameInput"
                  size="small"
                ></el-input>
                <el-button
                  class="ml-0.5"
                  bg
                  size="small"
                  text
                  title="确认修改"
                  type="primary"
                  :icon="Check"
                  @click.stop="
                    () => {
                      props.product.prod_name = widgetNameInput
                      widgetNameEdit = false
                    }
                  "
                >
                  <!-- {{ displayAttr ? '隐藏属性' : '显示属性' }} -->
                </el-button>
              </div>
            </div>

            <el-button
              v-if="hasAttrs && showChildren"
              bg
              class="ml-2 mobile2XL:ml-1 [&_span]:!hidden"
              size="small"
              text
              :title="displayAttr ? '隐藏属性' : '显示属性'"
              type="primary"
              :icon="displayAttr ? CaretTop : MoreFilled"
              @click.stop="displayAttr = !displayAttr"
            >
              <!-- {{ displayAttr ? '隐藏属性' : '显示属性' }} -->
            </el-button>

            <transition name="fade">
              <div v-show="!showChildren" class="ml-2 mt-1 text-xs italic">
                <span class="mr-2" v-if="prodInfo.materials.length">
                  <span class="text-blue-600 font-extralight">
                    {{
                      prodInfo.materials
                        .map((attr) => attr.value.map((val) => val).join(','))
                        .join(' ')
                    }}
                  </span>
                </span>
                <span class="mr-2" v-if="prodInfo.crafts.length"
                  >[
                  <span class="">
                    {{
                      prodInfo.crafts
                        .map((attr) => attr.value.map((val) => val).join(','))
                        .join(' ')
                    }}</span
                  >
                  ]
                </span>
                <span v-if="prodInfo.attrs.length" class="mr-2">
                  <span class="text-gray-500">
                    {{
                      prodInfo.attrs
                        .map((attr) => attr.value.map((val) => val).join(','))
                        .join(' ')
                    }}</span
                  >
                </span>
              </div>
            </transition>
          </div>
        </span>
      </div>
      <div>
        <div
          class="tools-bar flex items-center mobile2XL:[&_.el-button]:!ml-0 mobile:ml-2 mobile:mt-1"
        >
          <span v-if="isProduct" class="text-[12px] text-[#606266] mb-0.5">
            阶梯报价(按⬇/F9)
          </span>
          <span class="mobile2XL:hidden mr-2">
            <span v-if="isProduct">
              <slot name="header-tools"></slot>
            </span>

            <el-tooltip
              v-if="isProduct"
              effect="dark"
              content="视图类型[F2]"
              placement="top-start"
            >
              <el-switch
                class="[&_.is-text]:!text-[10px] [&_.is-text]:!mx-0.5"
                style="
                  --el-switch-on-color: var(--product-primary);
                  --el-switch-off-color: #13ce66;
                "
                inline-prompt
                active-text="扁平"
                inactive-text="弹窗"
                :model-value="view === PRODUCT_VIEW.FLAT"
                @change="toggleView"
              />
            </el-tooltip>
            <span class="ml-2">
              <el-tooltip
                v-if="isProduct"
                effect="dark"
                content="子部件手风琴效果展示[F3]"
                placement="top-start"
              >
                <el-switch
                  class="[&_.is-text]:!text-[10px] [&_.is-text]:!mx-0.5"
                  style="
                    --el-switch-on-color: var(--product-primary);
                    --el-switch-off-color: #13ce66;
                  "
                  inline-prompt
                  active-text="手风琴"
                  inactive-text="全展开"
                  :model-value="context.accordion"
                  @change="toggleAccordion"
                />
              </el-tooltip>
            </span>
          </span>

          <el-popconfirm
            v-if="props.saveable"
            :icon="InfoFilled"
            title="确定保存吗?"
            @confirm="saveData"
          >
            <template #reference>
              <el-button size="small" text @click.stop="() => {}"
                >保存数据</el-button
              >
            </template>
          </el-popconfirm>
          <el-button
            v-if="props.saveable"
            size="small"
            text
            @click.stop="selectDataDialog = true"
            >选择数据</el-button
          >
          <el-button
            v-if="context.resetabled"
            type="primary"
            link
            size="small"
            @click.stop="handleReset"
            >{{
              props.product[PARAMS_LABEL.PARENT]
                ? '重置'
                : `重置所有[${context.resetHotkey}]`
            }}</el-button
          >
        </div>
      </div>
    </div>

    <!-- 材质 -->
    <div
      class="widget-wrapper transition-all will-change-[height] overflow-hidden"
      :data-prod-code="props.product.prod_code"
    >
      <div
        class="widget-wrapper-inner flex py-1"
        :data-prod-code="props.product.prod_code"
      >
        <div>
          <div
            class="relative left-[18px] mt-0.5 mobile2XL:left-[6px] ml-[1px] mobile2XL:ml-[4px] w-[1px] h-full border-gray-300 py-2 inline-block border-l border-t-0 border-r-0 border-b-0 boder-none border-dashed"
          ></div>
        </div>
        <div class="ml-7 mobile2XL:ml-1 mt-0.5 w-[calc(100%-20px)]">
          <div>
            <sku-detail
              :size="size"
              :product="props.product"
              :default-value="props.defaultValue ?? null"
              :display-attr="displayAttr"
              :is-root-widget="isRootWidget"
              @craftChange="handleCraftChange"
            >
              <template #default>
                <div class="child-component">
                  <sku-component
                    v-for="p in props.product.widget_list"
                    :key="p.prod_code"
                    :product="p"
                    :default-value="
                      getDefaultData(props.defaultValue, p.prod_code)
                    "
                  />
                </div>
              </template>
            </sku-detail>
          </div>
        </div>
      </div>
    </div>
  </div>
  <select-data
    :storage-key="storageKey"
    :open="selectDataDialog"
    @select="handleSelectData"
    @close="selectDataDialog = false"
  />
</template>

<script setup>
import {
  inject,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  onMounted
} from 'vue'
import skuDetail from './sku-detail'
import {
  ArrowDownBold,
  ArrowRightBold,
  ArrowUpBold,
  CaretTop,
  Check,
  Edit,
  Picture as IconPicture,
  MoreFilled,
  Right
} from '@element-plus/icons-vue'
import { useStore } from './context'
import { InfoFilled } from '@element-plus/icons-vue'
import { ElMenu, ElMessage, ElNotification } from 'element-plus'
import selectData from './components/select-data'
import { TRIGGER_SYMBOL } from './useTrigger'
import {
  EMITTER_EVENTS,
  fromformPopupSymbol,
  isFromformSymbol,
  KEY_TYPE_ENUM,
  PARAMS_LABEL,
  PRODUCT_VIEW,
  sizeInjectSymbol
} from './constants'
import { getAttrValue, getForm, productDiff, safeParse } from './utils'
import { useLocalStorage, useMounted, useToggle } from '@vueuse/core'
import localForage from 'localforage'
import productDiffView from './product-diff'
import useView, { useInitView } from './useView'

const props = defineProps({
  product: {
    type: Object,
    default: () => ({})
  },
  defaultValue: {
    type: Object,
    default: null
  },
  saveable: {
    type: Boolean,
    default: false
  },
  savePrefix: {
    type: String,
    default: ''
  },
  size: {
    type: String,
    default: 'default'
  }
})

const size = inject(sizeInjectSymbol, props.size)
const isFromFormPopup = inject(fromformPopupSymbol, false)
const isFromForm = inject(isFromformSymbol, false)

const { context, setContext } = useStore()
useInitView(context.view)
const { view, toggle: tv } = useView()
const showChildren = ref(checkShowChildren())
const selectDataDialog = ref(false)
const wrapperHeight = ref(0)
const widgetNameEdit = ref(false)
const widgetNameInput = ref(props.product.prod_name)
const isRootWidget = computed(() => !props.product.widget_list.length)
const isSameVersion = props.defaultValue
  ? props.defaultValue[PARAMS_LABEL.MODEL].updateVersion ===
    props.product[PARAMS_LABEL.MODEL].updateVersion
  : true
const emit = defineEmits(['input-change'])
const displayAttr = ref(
  // props.product[PARAMS_LABEL.PARENT] &&
  //   !isFromFormPopup &&
  //   props.product.own_attr.every(
  //     (attr) => attr.attr_type === KEY_TYPE_ENUM.INTEGER
  //   )
  //   ? false
  //   : true
  true
)

// watch(showChildren, () => {
//   const wrapper = document.querySelector(
//     `div[data-prod-code=${props.product.prod_code}]`
//   )
//   const rect = wrapper.getBoundingClientRect()
//   wrapperHeight.value = rect.height + 'px'
// })

watch(
  () => context.accordion,
  () => {
    setTimeout(() => {
      handleShowChildren(checkShowChildren())
    })
  }
)

onMounted(() => {
  handleShowChildren(showChildren.value)
  if (isFromForm) return
  context.emitter.on(EMITTER_EVENTS._CHILD_EXPAND, ({ isShow, prodItem }) => {
    if (
      !isShow ||
      !context.accordion ||
      props.product.widget_list.length ||
      prodItem.prod_code === props.product.prod_code
    )
      return
    if (isShow) handleShowChildren(false)
  })
  if (context.hasDefaultValue) {
    setContext((context) => {
      context.productDiff = {
        ...context.productDiff,
        [props.product.prod_name]: props.product[PARAMS_LABEL.ATTR_DIFF]
      }
    })
  }
})

const storageKey = computed(
  () => `${props.savePrefix}_${props.product.prod_code}`
)

const isProduct = computed(() => props.product[PARAMS_LABEL.PARENT] === null)

const hasAttrs = computed(() => {
  return !!safeParse(
    props.product[PARAMS_LABEL.MODEL].proprietaryAttrList
  ).filter((attrVo) => attrVo.attrKeyType !== KEY_TYPE_ENUM.FROM_PRODUCT).length
})

const [triggerCounter, toggle] = useToggle()

function checkShowChildren() {
  return context.accordion
    ? isFromForm || props.product.widget_list.length
      ? true
      : checkParentIndex()
    : true
}

async function handleShowChildren(val) {
  const widgetWrapper = document.querySelector(
    `.widget-wrapper[data-prod-code=${props.product.prod_code}]`
  )

  if (!widgetWrapper) return

  if (val) {
    widgetWrapper.classList.remove('hidden')
    widgetWrapper.style.height = 0
  } else {
    const height = getContentHeight()
    widgetWrapper.style.height = height + 'px'
  }

  const height = getContentHeight()
  widgetWrapper.style.height = val ? height + 'px' : 0

  setTimeout(() => {
    widgetWrapper.style.height = null
    if (showChildren.value) widgetWrapper.classList.remove('hidden')
    else widgetWrapper.classList.add('hidden')
  }, 150)

  showChildren.value = val
  if (props.product.widget_list.length || isFromForm) return
  context.emitter.emit(EMITTER_EVENTS._CHILD_EXPAND, {
    isShow: showChildren.value,
    prodItem: props.product
  })
}

function getContentHeight() {
  const wrapper = document.querySelector(
    `.widget-wrapper-inner[data-prod-code=${props.product.prod_code}]`
  )
  const rect = wrapper.getBoundingClientRect()
  return rect.height
}

function checkParentIndex() {
  try {
    if (isFromFormPopup) return true
    let product = props.product
    while (product[PARAMS_LABEL.PARENT]) {
      if (!product[PARAMS_LABEL.PARENT].prod_code) return true

      const index = product[PARAMS_LABEL.PARENT].widget_list.findIndex(
        (widget) => {
          return widget.prod_code === product.prod_code
        }
      )

      if (index !== 0) return false
      product = product[PARAMS_LABEL.PARENT]
    }
    return true
  } catch {
    return true
  }
}

function trigger({ notifyParent = true } = {}) {
  toggle()
  if (notifyParent) {
    ElNotification({
      duration: 2000,
      type: 'success',
      showClose: false,
      message: `已重置`,
      position: 'bottom-right'
    })
  }
}

function handleReset() {
  if (isProduct.value) {
    context.emitter.emit(EMITTER_EVENTS._RESET_ALL_WIDGET_VALUE)
    ElNotification({
      duration: 2000,
      type: 'success',
      showClose: false,
      message: `已重置所有数据`,
      position: 'bottom-right'
    })
    return
  }

  if (props.product.widget_list.length) {
    context.emitter.emit(EMITTER_EVENTS._RESET_ALL_WIDGET_VALUE, {
      targetProdCode: props.product.prod_code
    })
  } else {
    trigger()
  }
}

function getDefaultData(defaultValue, prodCode) {
  return defaultValue?.widget_list?.find((prod) => prod.prod_code === prodCode)
}

const prodInfo = computed(() => {
  return {
    attrs: props.product.own_attr.map((attrItem) => getAttrValue(attrItem)),
    materials: props.product.mate_attr.map((attrItem) =>
      getAttrValue(attrItem)
    ),
    crafts: props.product.craft_attr.map((attrItem) => getAttrValue(attrItem))
  }
})

onMounted(() => {
  setTimeout(() => {
    const widgetWrapper = document.querySelector(
      `.widget-wrapper[data-prod-code=${props.product.prod_code}]`
    )
    if (!widgetWrapper) return
    if (showChildren.value) widgetWrapper.classList.remove('hidden')
    else widgetWrapper.classList.add('hidden')
  })
})

onBeforeMount(() => {
  bindKey()
})

onBeforeUnmount(() => {
  cleanUp()
})

function bindKey() {
  document.addEventListener('keydown', bindClearDataKey)
}

function cleanUp() {
  document.removeEventListener('keydown', bindClearDataKey)
}

function bindClearDataKey(e) {
  if (e.key === context.resetHotkey) {
    e.preventDefault()
    handleReset()
    if (isProduct.value) {
      ElNotification({
        duration: 2000,
        type: 'success',
        showClose: false,
        message: `已重置所有数据`,
        position: 'bottom-right'
      })
    }
  }
}

function toggleView() {
  tv()
  ElNotification({
    duration: 2000,
    type: 'success',
    showClose: false,
    message: `切换视图模式为${
      view.value === PRODUCT_VIEW.FLAT ? '扁平视图' : '弹窗视图'
    }`,
    position: 'bottom-right'
  })
}

function toggleAccordion() {
  if (isProduct.value) {
    setContext((context) => (context.accordion = !context.accordion))
    ElNotification({
      duration: 2000,
      type: 'success',
      showClose: false,
      message: `子部件展开方式为${
        context.accordion ? '手风琴效果' : '同时展开'
      }`,
      position: 'bottom-right'
    })
  }
}

async function saveData() {
  let storageItem = await localForage.getItem(storageKey.value)
  storageItem = storageItem ? JSON.parse(storageItem) : []
  storageItem.push({
    ...getForm([props.product], [PARAMS_LABEL.PARENT])[0],
    $$CACHE_name: null,
    $$CACHE_create_at: new Date().getTime()
  })
  await localForage.setItem(storageKey.value, JSON.stringify(storageItem))
  ElMessage.success('保存成功')
}

function handleSelectData(data) {
  context.emitter.emit(EMITTER_EVENTS._SET_DATA, data)
  selectDataDialog.value = false
}

function isInSubtree(targetCode) {
  if (!targetCode) return false
  let product = props.product
  while (product) {
    if (product.prod_code === targetCode) return true
    product = product[PARAMS_LABEL.PARENT]
  }
  return false
}

context.emitter.on(EMITTER_EVENTS._RESET_ALL_WIDGET_VALUE, (payload) => {
  if (!payload || isInSubtree(payload.targetProdCode)) {
    trigger({ notifyParent: false })
  }
})

provide(TRIGGER_SYMBOL, triggerCounter)

const handleCraftChange = () => {
  emit('input-change')
}
</script>

<style scoped>
.collapse-enter-active,
.collapse-leave-active {
  overflow: hidden;
  transition: all 0.4s ease;
}

.collapse-enter-from {
  height: 0;
}
.collapse-enter-to {
  height: v-bind(wrapperHeight);
}
.collapse-leave-from {
  height: v-bind(wrapperHeight);
}
.collapse-leave-to {
  height: 0;
}
</style>

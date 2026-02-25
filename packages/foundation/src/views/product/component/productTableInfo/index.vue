<template>
  <el-form ref="formRef" :rules="rules" :model="form" label-position="right">
    <el-row justify="space-between">
      <div class="attribute-type-container">
        <div class="flex">
          <span
            class="cursor-pointer select-none transition-all"
            @click="showChildren = !showChildren"
          >
            <el-icon v-if="showChildren">
              <ArrowDownBold />
            </el-icon>
            <el-icon v-else>
              <ArrowRightBold />
            </el-icon>
          </span>
          <el-row>
            <el-col :span="24">
              <el-form-item>
                <template #label>
                  <span class="text-xl font-bold">成品</span>
                </template>
                <div class="flex justify-between w-full">
                  <div class="flex w-full">
                    <el-form-item
                      label="名称"
                      prop="finishedProductName"
                      class="w-5/12"
                    >
                      <el-input
                        ref="formRefName"
                        v-model="form.finishedProductName"
                        :disabled="isReadOnly"
                        autofocus
                        maxlength="28"
                        show-word-limit
                        placeholder="请输入名称"
                      />
                    </el-form-item>
                    <el-form-item
                      label="编码"
                      prop="finishedProductCode"
                      class="w-5/12 ml-10"
                    >
                      <el-input
                        v-model="form.finishedProductCode"
                        placeholder="输入名称后自动填充"
                        :disabled="!isAppend && !props.showSubmit"
                        maxlength="28"
                        show-word-limit
                      >
                        <template #prepend>
                          {{ CODE_ENUM.PRODUCT_CODE }}-
                        </template>
                      </el-input>
                    </el-form-item>
                  </div>
                  <div>
                    <el-button
                      class="text-right"
                      v-if="!isReadOnly"
                      type="primary"
                      @click="setAddWidgetDialog"
                    >
                      添加部件
                    </el-button>
                  </div>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <el-row class="mb-2">
          <el-col :span="24">
            <div class="pl-[78px] text-sm flex justify-between">
              <div class="flex">
                <span>大图</span>
                <upload-image
                  class="ml-2 !w-[128px] !h-[128px]"
                  download
                  :disabled="isReadOnly"
                  :modelValue="form.displayImage"
                  remove
                  @successUpload="
                    (data) => {
                      form.displayImage = data[0]?.url ? data[0]?.url : ''
                    }
                  "
                />
              </div>
              <div class="flex">
                <span>小图</span>
                <upload-image
                  download
                  class="ml-2 !w-[128px] !h-[128px]"
                  :disabled="isReadOnly"
                  :modelValue="form.tinyLogo"
                  remove
                  @successUpload="
                    (data) => {
                      form.tinyLogo = data[0]?.url ? data[0]?.url : ''
                    }
                  "
                />
              </div>
              <div class="flex">
                <span>刀线图</span>
                <upload-image
                  download
                  class="ml-2 !w-[128px] !h-[128px]"
                  :disabled="isReadOnly"
                  :modelValue="form.linePdf"
                  remove
                  @successUpload="
                    (data) => {
                      form.linePdf = data[0]?.url ? data[0]?.url : ''
                    }
                  "
                />
              </div>
              <div class="flex">
                <span>视频</span>
                <upload-image
                  download
                  isVideo
                  class="ml-2 !w-[128px] !h-[128px]"
                  :disabled="isReadOnly"
                  :modelValue="form.combineVideo"
                  :fileType="[
                    'avi',
                    'mp4',
                    'mov',
                    'wmv',
                    'flv',
                    'mpeg',
                    'webm'
                  ]"
                  :fileSize="200"
                  remove
                  @successUpload="
                    (data) => {
                      form.combineVideo = data[0]?.url ? data[0]?.url : ''
                    }
                  "
                />
              </div>
            </div>
          </el-col>
        </el-row>

        <transition name="fade">
          <div v-show="showChildren">
            <select-proprietary-attribute
              :detail="props.detail"
              :config="props.config"
              @change="(val) => (form.proprietaryAttrList = val)"
            />
            <select-material-attribute
              :detail="props.detail"
              :config="props.config"
              @change="(val) => (form.materialAttrList = val)"
            />
            <select-craft-attribute
              :detail="props.detail"
              :config="props.config"
              @change="(val) => (form.craftAttrRelList = val)"
            />
          </div>
        </transition>
      </div>
      <div class="border border-solid p-2 border-gray-300 mt-4 w-full">
        <div v-if="widgets.length">
          <widget
            :key="isFlag"
            :widgets="props.widget"
            :is-read-only="isReadOnly"
          />
          <div v-if="!isReadOnly" class="m-2">
            <el-button
              type="primary"
              class="mt-2 !rounded-none"
              @click="setAddWidgetDialog"
            >
              <div class="flex items-center space-x-2">
                <span
                  class="icon-[solar--box-broken] text-lg"
                  role="img"
                  aria-hidden="true"
                ></span>
                <span> 添加部件 </span>
              </div>
            </el-button>
          </div>
        </div>
        <div v-else>
          <el-empty :description="isReadOnly ? '无部件' : '暂无部件，请先添加'">
            <el-button
              v-if="!isReadOnly"
              type="primary"
              @click="setAddWidgetDialog"
            >
              <div class="flex items-center space-x-2">
                <span
                  class="icon-[solar--box-broken]"
                  role="img"
                  aria-hidden="true"
                ></span>
                <span> 添加部件 </span>
              </div>
            </el-button>
          </el-empty>
        </div>
      </div>
      <el-row justify="space-between" v-if="isEdit">
        <el-col :span="24">
          <set-rules
            :detail="props.detail"
            :alldata="props.alldata"
            :config="props.config"
            @change="getGet"
            :widget="widgets"
          />
        </el-col>
      </el-row>
    </el-row>
  </el-form>
  <div>
    <add-widget
      v-if="dialogOpen.addWidget"
      :open="dialogOpen.addWidget"
      :fil-widgets-data="widgets"
      @close="
        () => {
          dialogOpen.addWidget = false
        }
      "
      @add-widget="handleAddWidget"
    />
  </div>
</template>

<script setup>
import { UploadAPI } from '@/api/system'
import selectProprietaryAttribute from './selectProprietaryAttribute.vue'
import selectMaterialAttribute from './selectMaterialAttribute.vue'
import selectCraftAttribute from './selectCraftAttribute.vue'
import setRules from './rules.vue'
import { usePinyin } from '@/hooks'
import { ElButton, ElMessage, ElUpload } from 'element-plus'
import addWidget from '../addWidget'
import widget from '../widget'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import { ref } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import uploadImage from '@qiyin/components/imageUpload'

const props = defineProps({
  /**
   * 全部数据
   */
  detail: {
    type: Object,
    default: null
  },
  /**
   * 没有变动过的数据
   */
  alldata: {
    type: Object,
    default: null
  },
  /**
   *
   * 类型
   */
  config: {
    type: Array,
    default: () => []
  },
  /**
   *
   * 子部件
   */
  widget: {
    type: Object,
    default: () => {}
  },
  showSubmit: {
    type: Boolean,
    default: false
  }
})
const shop = ref([])
const route = useRoute()
const formRefName = ref()
const formRef = ref(null)
const dialogOpen = reactive({
  addWidget: false
})
const widgets = ref(props.widget ? props.widget : [])
const form = reactive(
  props.detail
    ? props.detail
    : {
        proprietaryAttrList: [],
        materialAttrList: [],
        craftAttrRelList: [],
        displayRelList: [],
        productCateCode: route.query.productCateCode || '',
        finishedProductCode: '',
        finishedProductName: '',
        remark: '',
        sortNo: 0,
        curStatus: 0,
        isDel: 0,
        productTypeCode: 'GC-FP-TY-FULL',
        updateVersion: 0,
        shortName: '',
        displayImage: '',
        tinyLogo: '',
        linePdf: '',
        combineVideo: '',
        widgetNo: 0,
        parentProductCode: ''
      }
)
const rules = reactive({
  finishedProductCode: [
    {
      required: true,
      message: '缺少产品编码',
      trigger: ['blur', 'change']
    }
  ],
  finishedProductName: [
    {
      required: true,
      message: '缺少产品名称',
      trigger: 'blur'
    }
  ]
})

const isFlag = ref(true)
watch(
  () => props.widget,
  () => {
    isFlag.value = !isFlag.value
  },
  {
    deep: true
  }
)
function flatWidgets(widget, ret = []) {
  let index = 0
  for (const child of widget.children) {
    ret.push({
      parentProductCode: widget.finishedProductCode,
      childProductCode: child.finishedProductCode,
      sortNo: index++
    })
    flatWidgets(child, ret)
  }
  return ret
}

function handleAddWidget(selection) {
  dialogOpen.addWidget = false
  props.widget.push(
    ...selection.map((i) => ({
      ...i,
      children: []
    }))
  )
}
function flatSort(widget, ret = []) {
  widget = flatDeleteImg(widget)
  widget.forEach((val, index1) => {
    val.saleFinishedProductAttrValues.forEach((item, index) => {
      item.sortNo = index
    })
  })
  return widget
}

function flatDeleteImg(widget) {
  return widget.map((val, index1) => {
    return {
      ...val,
      saleFinishedProductAttrValues: val.saleFinishedProductAttrValues.filter(
        (i) => !i.attrValueDevelop.includes('$$_CLEAR')
      )
    }
  })
}
function getGet(data) {
  if (data.length) {
    shop.value = data
  } else {
    shop.value = []
  }
}
defineExpose({
  valid: async () => {
    return formRef.value?.validate()
  },
  getForm: () => ({
    ...form,
    finishedProductCode: `${CODE_ENUM.PRODUCT_CODE}-${form.finishedProductCode}`,
    proprietaryAttrList: flatSort(form.proprietaryAttrList),
    materialAttrList: flatSort(form.materialAttrList),
    craftAttrRelList: flatSort(form.craftAttrRelList),
    displayRelList: flatWidgets({
      finishedProductCode: `${CODE_ENUM.PRODUCT_CODE}-${form.finishedProductCode}`,
      children: props.widget
    }),
    viewRuleList: shop.value.map((val) => val)
  })
})

const isReadOnly = computed(
  () => route.name === ROUTE_NAME_ENUM.PRODUCT_DETAIL_ROUTE
)
const isAppend = computed(
  () => route.name === ROUTE_NAME_ENUM.PRODUCT_APPEND_ROUTE
)
const isEdit = computed(() => route.name === ROUTE_NAME_ENUM.PRODUCT_EDIT_ROUTE)

const showChildren = ref(true)
provide('productName', toRef(form, 'finishedProductName'))
const firstLetter = usePinyin(toRef(form, 'finishedProductName'))
watch(
  firstLetter,
  () => {
    if (isAppend.value || props.showSubmit) {
      form.finishedProductCode = firstLetter.value
    }
  },
  { immediate: true }
)

onMounted(() => {
  if (route.name !== ROUTE_NAME_ENUM.PRODUCT_EDIT_ROUTE) {
    formRefName.value.focus()
  }
})

function setAddWidgetDialog() {
  if (!form.finishedProductName) ElMessage.warning('请先输入产品名称')
  else {
    dialogOpen.addWidget = true
  }
}
</script>

<style lang="scss" scoped>
:deep(.attribute-type-container) {
  border: 1px solid #dfdfdf;
  padding: 12px;
  width: 100%;
}
</style>

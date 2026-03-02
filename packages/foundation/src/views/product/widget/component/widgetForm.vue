<template>
  <div>
    <el-form
      ref="formRef"
      :label-width="95"
      :rules="rules"
      :model="form"
      label-position="right"
    >
      <el-row justify="space-between">
        <el-col :span="10">
          <el-form-item label="名称" prop="finishedProductName">
            <el-input
              ref="formRefName"
              v-model="form.finishedProductName"
              :disabled="isReadOnly || props.seeTag"
              autofocus
              maxlength="28"
              show-word-limit
            />
          </el-form-item>
          <el-form-item label="分类" prop="productCateCode">
            <el-tree-select
              v-model="form.productCateCode"
              class="w-full"
              :data="categories"
              :disabled="isReadOnly || props.seeTag"
              placeholder="请选择分类"
              check-strictly
              :render-after-expand="false"
            />
          </el-form-item>
          <el-form-item label="排序" prop="sortNo">
            <el-input
              v-model="form.sortNo"
              :disabled="isReadOnly || props.seeTag"
            />
          </el-form-item>
          <el-form-item label="备注" prop="remark">
            <el-input
              v-model="form.remark"
              :rows="3"
              :disabled="isReadOnly || props.seeTag"
              type="textarea"
              placeholder="无"
            />
          </el-form-item>
        </el-col>
        <el-col :span="10">
          <el-form-item label="编码" prop="finishedProductCode">
            <el-input
              v-model="form.finishedProductCode"
              :disabled="
                isReadEidt || isReadOnly || props.seeTag || props.editTag
              "
              maxlength="28"
              show-word-limit
            >
              <template #prepend>
                {{ CODE_ENUM.PRODUCT_CODE }}
              </template>
            </el-input>
          </el-form-item>
          <el-form-item label="状态" prop="curStatus">
            <el-radio-group
              v-model="form.curStatus"
              :disabled="isReadOnly || props.seeTag"
            >
              <el-radio :label="0" size="large"> 启用 </el-radio>
              <el-radio :label="-1" size="large"> 禁用 </el-radio>
            </el-radio-group>
          </el-form-item>
          <div class="flex">
            <el-form-item
              label="大图"
              prop="displayImage"
              tooltip-effect="dark"
              show-overflow-tooltip
              width="100"
            >
              <el-upload
                :class="
                  isReadOnly || isReadOnlyPc
                    ? 'avatar-disable'
                    : 'avatar-uploader'
                "
                :show-file-list="false"
                :disabled="isReadOnly"
                :http-request="(opts) => uploadImage(opts, true)"
              >
                <img
                  v-if="form.displayImage"
                  :src="form.displayImage"
                  class="avatar h-full w-full"
                />
                <el-icon v-else class="avatar-uploader-icon">
                  <Plus />
                </el-icon>
              </el-upload>
            </el-form-item>
            <el-form-item
              label="小图"
              prop="tinyLogo"
              tooltip-effect="dark"
              show-overflow-tooltip
              width="100"
            >
              <el-upload
                :class="
                  isReadOnly || isReadOnlyPc
                    ? 'avatar-disable'
                    : 'avatar-uploader'
                "
                :show-file-list="false"
                :disabled="isReadOnly"
                :http-request="(opts) => uploadImage(opts, false)"
              >
                <img
                  v-if="form.tinyLogo"
                  :src="form.tinyLogo"
                  class="avatar h-full w-full"
                />
                <el-icon v-else class="avatar-uploader-icon">
                  <Plus />
                </el-icon>
              </el-upload>
            </el-form-item>
          </div>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>
<script setup name="widegtform">
import { ProductAPI, UploadAPI } from '@/api/system'
import { usePinyin } from '@/hooks'
import { ElMessage } from 'element-plus'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { getFirstLetter } from '@qiyin/utils'

const props = defineProps({
  /**
   * 传入数据
   */
  detail: {
    type: Object,
    default: null
  },
  /**
   * 如果是嵌入的，产品名作为部件的分类传入
   */
  productName: {
    type: String,
    default: ''
  },
  edit: {
    type: Boolean,
    default: false
  },
  seeTag: {
    type: Boolean,
    default: false
  },
  editTag: {
    type: Boolean,
    default: false
  }
})
const route = useRoute()
const formRef = ref(null)
const categories = ref([])
const form = reactive(
  props.detail
    ? props.detail
    : {
        proprietaryAttrList: [],
        materialAttrList: [],
        craftAttrRelList: [],
        displayRelList: [],
        catePartCode: '',
        finishedProductCode: '',
        finishedProductName: '',
        productCateCode: route.query.catePartCode || '',
        remark: '',
        sortNo: 0,
        curStatus: 0,
        isDel: 0,
        productTypeCode: 'GC-FP-TY-WIDGET',
        updateVersion: 0,
        shortName: '',
        displayImage: '',
        tinyLogo: '',
        widgetNo: 0,
        parentProductCode: ''
      }
)
// 表单的名称
const formRefName = ref()

async function uploadImage(opts, valueUrl) {
  if (opts.file.size > 51200*1000) {
    return ElMessage.error('图片过大')
  }
  const res = await UploadAPI.upload(opts.file)
  if (valueUrl) {
    form.displayImage = res.urls
  } else {
    form.tinyLogo = res.urls
  }
}
const isEdit = computed(
  () => props.edit || route.name === ROUTE_NAME_ENUM.WIDGET_EDIT_ROUTE
)
const firstLetter = usePinyin(toRef(form, 'finishedProductName'))
const defaultPrefix = computed(() => {
  if (props.edit) return ''
  if (props.productName) {
    const letter = ref(getFirstLetter(props.productName))
    return `${letter.value}-`
  }
  if (typeof form.productCateCode === 'string') {
    return form.productCateCode
      ? `${form.productCateCode.split(CODE_ENUM.WIDGET_CATE_CODE + '-')[1]}-`
      : 'NULL-'
  } else {
    return form.productCateCode
      ? `${
          form.productCateCode[form.productCateCode.length - 1].split(
            CODE_ENUM.WIDGET_CATE_CODE + '-'
          )[1]
        }-`
      : 'NULL-'
  }
})
onMounted(() => {
  if (route.name === ROUTE_NAME_ENUM.WIDGET_APPEND_ROUTE) {
    formRefName.value.focus()
  }
})
const isReadOnly = computed(
  () => route.name === ROUTE_NAME_ENUM.WIDGET_DETAIL_ROUTE
)
const isReadOnlyPc = computed(
  () => route.name === ROUTE_NAME_ENUM.PRODUCT_DETAIL_ROUTE
)
const isReadEidt = computed(
  () => route.name === ROUTE_NAME_ENUM.WIDGET_EDIT_ROUTE
)

watch(
  [() => form.attrCateCode, () => defaultPrefix.value, firstLetter],
  () => {
    if (isEdit.value || isReadOnly.value) return
    if (firstLetter.value) {
      form.finishedProductCode = `${defaultPrefix.value}${firstLetter.value}`
    } else {
      form.finishedProductCode = `${defaultPrefix.value}`
    }
  },
  { immediate: true }
)

const rules = reactive({
  finishedProductCode: [
    {
      required: true,
      message: '缺少部件编码',
      trigger: 'blur'
    }
  ],
  finishedProductName: [
    {
      required: true,
      message: '缺少部件名称',
      trigger: 'blur'
    }
  ],
  productCateCode: [
    {
      required: true,
      message: '缺少部件分类',
      trigger: 'change'
    }
  ],
  curStatus: [
    {
      required: true,
      message: '缺少部件状态',
      trigger: 'blur'
    }
  ],
  sortNo: [
    {
      required: true,
      message: '缺少部件排序',
      trigger: 'blur'
    }
  ]
})

defineExpose({
  valid: async () => {
    return formRef.value?.validate()
  },
  getForm: () => ({
    finishedProductCode: `${CODE_ENUM.PRODUCT_CODE}-${form.finishedProductCode}`,
    finishedProductName: form.finishedProductName,
    productCateCode: form.productCateCode,
    curStatus: form.curStatus,
    displayImage: form.displayImage,
    tinyLogo: form.tinyLogo,
    sortNo: form.sortNo,
    remark: form.remark
  })
})

async function getCategories() {
  const res = await ProductAPI.getWidgetProductCategory()

  if (props.productName) {
    res.data.unshift({
      catePartCode: props.productName,
      cateName: props.productName
    })
  }
  const tree = arrayToTree(res.data, 'catePartCode')
  addPropertyToTree(tree, 'cateName', 'catePartCode')
  categories.value = tree
  if (props.productName) {
    form.productCateCode = categories.value[0]
  }
}

getCategories()
</script>
<style lang="scss" scoped>
:deep(.attribute-type-container) {
  border: 1px solid #dfdfdf;
  padding: 12px;
}
:deep(.avatar-uploader .el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  width: 128px;
  height: 128px;
}

:deep(.avatar-disable .el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: not-allowed;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  width: 128px;
  height: 128px;
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 128px;
  height: 128px;
  text-align: center;
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.avatar-uploader .avatar {
  width: 128px;
  height: 128px;
  display: block;
}
:deep(.link-code) {
  color: blue;
  text-decoration: underline;
}
</style>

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
          <el-form-item
            label="分类"
            prop="productCateCode"
          >
            <el-tree-select
              v-model="form.productCateCode"
              class="w-full"
              :disabled="isReadOnly"
              :data="categories"
              placeholder="请选择分类"
              check-strictly
              :render-after-expand="false"
            />
          </el-form-item>
          <el-form-item
            label="状态"
            prop="curStatus"
          >
            <el-radio-group
              v-model="form.curStatus"
              :disabled="isReadOnly"
            >
              <el-radio
                :label="0"
                size="large"
              >
                启用
              </el-radio>
              <el-radio
                :label="-1"
                size="large"
              >
                禁用
              </el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="10">
          <el-form-item
            label="排序"
            prop="sortNo"
          >
            <el-input
              v-model="form.sortNo"
              :disabled="isReadOnly"
            />
          </el-form-item>
          <el-form-item
            label="备注"
            prop="remark"
          >
            <el-input
              v-model="form.remark"
              :disabled="isReadOnly"
              :rows="3"
              type="textarea"
              placeholder="无"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script setup>
import { ProductAPI } from '@/api/system'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { ref } from 'vue'

const props = defineProps({
  detail: {
    type: Object,
    default: null
  }
})
const route = useRoute()

const formRef = ref(null)
const categories = ref([])
const form = reactive(props.detail
  ? props.detail
  : {
      productCateCode: route.query.productCateCode || '',
      remark: '',
      sortNo: 0,
      curStatus: 0,
      productTypeCode: 'GC-FP-TY-FULL'
    })
const rules = reactive({
  productCateCode: [
    {
      required: true, message: '缺少产品分类', trigger: 'change'
    }
  ],
  curStatus: [
    {
      required: true, message: '缺少产品状态', trigger: 'blur'
    }
  ],
  sortNo: [
    {
      required: true, message: '缺少产品排序', trigger: 'blur'
    }
  ]

})

const isReadOnly = computed(() => route.name === ROUTE_NAME_ENUM.PRODUCT_DETAIL_ROUTE)

async function init () {
  getCategories()
  if (route.query.productCateCode) {
    form.productCateCode = route.query.productCateCode
  }
}

async function getCategories () {
  const res = await ProductAPI.getProductCategory()
  const tree = arrayToTree(res.data, 'cateProductCode')
  addPropertyToTree(tree, 'cateName', 'cateProductCode')
  categories.value = tree
}

defineExpose({
  valid: async () => {
    return formRef.value?.validate()
  },
  getForm: () => ({
    productCateCode: form.productCateCode,
    curStatus: form.curStatus,
    sortNo: form.sortNo,
    remark: form.remark
  })
})
init()
</script>

<style lang="scss" scoped>
.multi-default {
 border: 1px solid #cccccc;
 padding: 4px 12px;
 border-radius: 4px;
 width: 100%;
 min-height: 32px;
 > * {
  margin-right: 6px;
 }
}
.append-header {
  display: flex;
  align-items: center;
  h2 {
    margin-left: 6px;
  }
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;

}
.table-btn {
  width: 100%;
  text-align: right;
  margin-bottom: 6px;
}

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
.avatar-uploader .avatar {
  width: 128px;
  height: 128px;
  display: block;
}
</style>

<template>
  <qy-dialog
    :model-value="props.open"
    width="1300px"
    top="40px"
    title="添加部件"
    destroy-on-close
    draggable
    :layout="false"
    @cancel="handleClosed"
  >
    <div class="flex justify-between space-x-10">
      <el-alert
        title="请点击选择要添加的部件"
        type="info"
        :closable="false"
        show-icon
      />
      <el-button type="primary" @click="handleAddNewWidget">
        新增部件
      </el-button>
    </div>
    <el-tabs v-model="activeName" type="border-card" class="mt-4" stretch>
      <el-tab-pane label="选择部件" name="select" lazy>
        <select-widget ref="selectWidgetRef" @add-widget="handleAddWidget" />
      </el-tab-pane>
      <el-tab-pane label="复制部件" name="copy">
        <add-widget
          ref="addWidgetRef"
          @add-widget="handleAddWidget"
          @copy="handleCopy"
        />
      </el-tab-pane>
    </el-tabs>
  </qy-dialog>
  <qy-dialog
    v-if="dialogVisible"
    v-model="dialogVisible"
    width="80vw"
    top="20px"
    title="新建部件"
    draggable
    destroy-on-close
    append-to-body
    @confirm="submitAction"
  >
    <append-widget
      ref="appendWidgetRef"
      embed
      :embed-code="selectRow.finishedProductCode"
      :product-name="productName"
    >
    </append-widget>
  </qy-dialog>
</template>
<script setup>
import { ProductAPI, GlobalAPI } from '@/api/system'
import addWidget from './addWidget'
import selectWidget from './selectWidget'
import appendWidget from '../../widget/component'
import { ElMessage } from 'element-plus'
import to from 'await-to-js'
import { CODE_ENUM } from '@/utils/enum'
import qyDialog from '@qiyin/components/qyDialog'

const props = defineProps({
  open: {
    type: Boolean,
    default: true
  }
})
const activeName = ref('copy')
const submitLoading = ref(false)
const dialogVisible = ref(false)
const productName = inject('productName')
console.log(productName.value)
const selectRow = ref(null)
const appendWidgetRef = ref(null)
const addWidgetRef = ref(null)
const selectWidgetRef = ref(null)
const emit = defineEmits(['add-widget', 'close'])

function handleClosed() {
  emit('close')
}

function handleAddWidget(widgets) {
  emit('add-widget', widgets)
}

function handleAddNewWidget() {
  dialogVisible.value = true
  selectRow.value = { finishedProductCode: null }
}

function handleCopy(row) {
  dialogVisible.value = true
  selectRow.value = row
}

function flatDeleteImg(widget) {
  return widget.map((val, index1) => {
    return {
      ...val,
      // sortNo: index1,
      saleFinishedProductAttrValues: val.saleFinishedProductAttrValues.filter(
        (i) => !i.attrValueDevelop.includes('$$_CLEAR')
      )
    }
  })
}

async function submitAction() {
  let form = {
    ...appendWidgetRef.value.form,
    mainProductName: productName.value,
    finishedProductCode: `${CODE_ENUM.PRODUCT_CODE}-${appendWidgetRef.value.form.finishedProductCode}`,
    productCateCode: ''
  }
  form.craftAttrRelList = flatDeleteImg(form.craftAttrRelList)
  form.proprietaryAttrList = form.proprietaryAttrList.map((val, index) => {
    return {
      ...val,
      // sortNo: index
    }
  })
  form.materialAttrList = form.materialAttrList.map((val, index) => {
    return {
      ...val,
      // sortNo: index
    }
  })
  const valid = await appendWidgetRef.value.formValid().catch((e) => {
    console.log(e)
  })
  if (!valid) return
  submitLoading.value = true
  const [err, res] = await to(ProductAPI.saveProduct(form))
  if (!err) {
    ElMessage.success('新建成功')
    addWidget.value = false
    addWidgetRef.value?.handleConditionChange?.()
    selectWidgetRef.value?.handleConditionChange?.()
    const format = (list) =>
      list?.forEach((i) => {
        i.attrName = i.productAttrName
        i.attrCode = i.productAttrCode
      })
    ;['materialAttrList', 'craftAttrRelList', 'proprietaryAttrList'].forEach(
      (list) => format(form[list])
    )
    emit('add-widget', [form])
  }
  submitLoading.value = false
}
</script>

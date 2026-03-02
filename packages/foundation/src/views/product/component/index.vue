<template>
  <div class="app-container">
    <el-row justify="center">
      <el-col :span="18" v-if="initLoading">
        <el-skeleton :rows="18"></el-skeleton>
      </el-col>
      <el-col :span="18" v-else>
        <div class="append-header">
          <router-link
            v-if="!props.showSubmit"
            :to="{ name: ROUTE_NAME_ENUM.PRODUCT_ROUTE }"
            style="display: flex"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              {{ Pagetitle }}
            </h2>
          </router-link>
          <h2 v-else>新增产品</h2>
        </div>
        <div v-if="!dialogOpen.loadSetupDialog">
          <product-form ref="infoFormRef" :detail="form" />
          <productTableInfo
            ref="infoTableRef"
            :config="configs"
            :widget="widgets"
            :detail="form"
            :alldata="allData"
            :showSubmit="props.showSubmit"
          />
          <logItem
            v-if="route.name === ROUTE_NAME_ENUM.PRODUCT_DETAIL_ROUTE"
            :code="CODE_ENUM.PRODUCT_CODE + '-' + form.finishedProductCode"
          ></logItem>
        </div>
        <div v-else>
          <el-skeleton :rows="17" animated />
        </div>
        <div v-if="props.showSubmit" class="mt-4">
          <el-button type="primary" @click="handleSubmit"> 提交 </el-button>
        </div>
      </el-col>
    </el-row>
    <!-- 保存加载框 -->
    <load-save
      v-if="dialogOpen.loadSetupDialog"
      :open="dialogOpen.loadSetupDialog"
      :setup-key="SETUP_STORAGE_KEY"
      @close="dialogOpen.loadSetupDialog = false"
      @change="(val) => loadSaveData(val)"
    />
    <qy-dialog
      title="产品预览"
      :width="1100"
      :layout="false"
      draggable
      v-model="previewDialog"
    >
      <preview :product-detail="productDetail" />
    </qy-dialog>
    <qy-dialog
      v-model="isSimpleDialog"
      title="属性循环引用"
      :width="500"
      draggable
    >
      <circular-reference :is-simple="isSimple" />
    </qy-dialog>
  </div>
</template>

<script setup>
// import { ProductAPI, GlobalAPI } from '@/api/system'
import { ProductAPI, GlobalAPI } from '@api/index'
import { useReload } from '@qiyin/hooks'
import productForm from './productForm.vue'
import productTableInfo from './productTableInfo/index.vue'
import loadSave from '@/components/LoadSave'
import { afterSubmit, useBottomBar, useConfig, usePageTitle } from '@/hooks'
import { ElButton, ElMessage } from 'element-plus'
import { CODE_ENUM, ROUTE_NAME_ENUM, SETUP_ENUM } from '@/utils/enum'
import preview from '@qiyin/components/productPreview'
import { nestedWidgets } from '@qiyin/utils'
import to from 'await-to-js'
import logItem from '@/components/Log'
import circularReference from '@/components/CircularReference'
import qyDialog from '@qiyin/components/qyDialog'
import { ref, toRef } from 'vue'

const route = useRoute()
const router = useRouter()

const initLoading = ref(true)
const infoFormRef = ref(null)
const infoTableRef = ref(null)
const config = ref([])
const dialogOpen = reactive({
  loadSetupDialog: false
})
const isSimple = ref(null)
const isSimpleDialog = ref(false)
const submitLoading = ref(false)
const submitLoading2 = ref(false)
const previewLoading = ref(false)
const widgets = ref([])
const previewDialog = ref(false)
const form = reactive({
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
  parentProductCode: '',
  viewRuleList: []
})
const allData = ref([])

const props = defineProps({
  showSubmit: {
    type: Boolean,
    default: false
  },
  onlyattrKeyType: {
    type: String,
    default: ''
  }
})

const useSubmit = afterSubmit()
const emit = defineEmits(['on-submit'])
const productDetail = ref([])
const isCopy = ref(route.query?.finishedProductCode)
provide('productName', toRef(form, 'finishedProductCode'))

const SETUP_STORAGE_KEY = SETUP_ENUM.SETUP_PRODUCT
const Pagetitle = usePageTitle({
  [ROUTE_NAME_ENUM.PRODUCT_APPEND_ROUTE]: '新增产品',
  [ROUTE_NAME_ENUM.PRODUCT_EDIT_ROUTE]: '编辑产品',
  [ROUTE_NAME_ENUM.PRODUCT_DETAIL_ROUTE]: '产品详情'
})

function getBottomBar() {
  if (route.name === ROUTE_NAME_ENUM.PRODUCT_EDIT_ROUTE) {
    return h('div', {}, [
      h(
        ElButton,
        {
          type: 'primary',
          loading: submitLoading.value,
          onClick: async () => {
            let err, res
            if (route.name === ROUTE_NAME_ENUM.PRODUCT_EDIT_ROUTE) {
              ;[err, res] = await to(update())
            } else {
              ;[err, res] = await to(save())
            }
            if (res && res.code === 200) {
              // router.push({ name: ROUTE_NAME_ENUM.PRODUCT_ROUTE })
              useSubmit({ to: ROUTE_NAME_ENUM.PRODUCT_ROUTE })
            }
          }
        },
        { default: () => '提交' }
      ),
      h(
        ElButton,
        {
          onClick() {
            saveSetup()
          }
        },
        { default: () => '保存' }
      ),
      h(
        ElButton,
        {
          type: 'success',
          plain: true,
          loading: previewLoading.value,
          onClick() {
            handleProductPreview()
          }
        },
        { default: () => '预览' }
      )
    ])
  } else if (route.name === ROUTE_NAME_ENUM.PRODUCT_APPEND_ROUTE) {
    return h('div', {}, [
      h(
        ElButton,
        {
          type: 'primary',
          loading: submitLoading.value,
          onClick: async () => {
            let err, res
            if (route.name === ROUTE_NAME_ENUM.PRODUCT_EDIT_ROUTE) {
              ;[err, res] = await to(update())
            } else {
              ;[err, res] = await to(save())
            }
            if (!err) {
              // router.push({ name: ROUTE_NAME_ENUM.PRODUCT_ROUTE })
              useSubmit({ to: ROUTE_NAME_ENUM.PRODUCT_ROUTE })
            }
          }
        },
        { default: () => '提交' }
      ),
      h(
        ElButton,
        {
          onClick() {
            saveSetup()
          }
        },
        { default: () => '保存' }
      )
    ])
  } else {
    return h('div', {}, [
      h(
        ElButton,
        {
          type: 'success',
          plain: true,
          loading: previewLoading.value,
          onClick() {
            handleProductPreview()
          }
        },
        { default: () => '预览' }
      )
    ])
  }
}

if (!props.showSubmit) {
  useBottomBar(
    (h) => {
      return getBottomBar()
    },
    { id: 'productBottomBar' }
  )
}

function saveSetup() {
  const setup = {
    form,
    widgets: widgets.value
  }
  localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(setup))
  ElMessage.success('保存成功')
}

// 加载保存数据
function loadSaveData(val) {
  Object.assign(form, val.form)
  widgets.value = val.widgets
}

async function handleSubmit() {
  submitLoading2.value = true
  let res, err
  if (route.name === ROUTE_NAME_ENUM.PRODUCT_EDIT_ROUTE) {
    ;[err, res] = await to(update())
  } else {
    ;[err, res] = await to(save())
  }

  submitLoading2.value = false
  // emit('on-submit')
}
async function save() {
  const valid = await Promise.all([
    infoFormRef.value.valid(),
    infoTableRef.value.valid()
  ])
  if (!valid.every(Boolean)) return
  submitLoading.value = true
  const res = await ProductAPI.saveProduct({
    ...infoTableRef.value.getForm(),
    ...infoFormRef.value.getForm()
  })
  ElMessage.success('提交成功')
  emit('on-submit')
  return res
}

async function update() {
  const valid = await Promise.all([
    infoFormRef.value.valid(),
    infoTableRef.value.valid()
  ])
  if (!valid.every(Boolean)) return
  infoTableRef.value.getForm()
  submitLoading.value = true
  const res = await ProductAPI.updateProduct({
    ...infoTableRef.value.getForm(),
    ...infoFormRef.value.getForm()
  })
  ElMessage.success('编辑成功')
  return res
}
const { configs, getConfig } = useConfig(1)
async function init() {
  initLoading.value = true
  if (route.query.productCateCode) {
    form.productCateCode = route.query.productCateCode
  }
  // await getKeyType()
  await getConfig()

  const setup = localStorage.getItem(SETUP_STORAGE_KEY)
  if (setup && route.name === ROUTE_NAME_ENUM.PRODUCT_APPEND_ROUTE)
    dialogOpen.loadSetupDialog = true

  if (
    route.name === ROUTE_NAME_ENUM.PRODUCT_EDIT_ROUTE ||
    route.query.finishedProductCode
  ) {
    const res = await getDetails()

    isSimple.value = res.is_simple
    isSimpleDialog.value = !!res.is_simple
    if (!props.showSubmit) {
      editInit(res.data)
    }
  }
  submitLoading.value = false
  initLoading.value = false
}

async function getDetails() {
  const res = await ProductAPI.getProductDetails({
    code: route.query.finishedProductCode
  })
  return res
}

function forDefalut(data) {
  data.saleFinishedProductAttrValues.unshift({
    attrValueDisplay: '清空',
    attrValueDevelop: `$$_CLEAR_${data.productAttrCode}`,
    sortNo: 0
  })
  return data
}

function editInit(detailRes) {
  function formatAttr(item) {
    if (!item) return null
    return {
      productAttrCode: item.attrCode,
      productAttrName: item.attrName,
      productAttrType: item.attrKeyType,
      productAttrDefault: item.attrValueDefault,
      isMulti: item.attrIsMulti,
      sortNo: item.sortNo,
      CodeList: item,
      productVoList: item?.productVoList,
      spuVoList: item?.spuVoList,
      craftVoList: item?.craftVoList,
      saleFinishedProductAttrValues:
        item?.basicAttributeLimitList?.map((i) => ({
          attrValueDevelop: i.attrLimitDevelopValue,
          attrValueDisplay: i.attrLimitDisplayValue,
          attrLimitImage: i.image,
          sortNo: i.sortNo,
          curStatus: i.curStatus
        })) || null
    }
  }
  for (const prop in form) {
    if (prop in detailRes) form[prop] = detailRes[prop]
  }
  form.finishedProductCode = detailRes.finishedProductCode.match(/FP-(.*)/)[1]
  form.updateVersion = detailRes.updateVersion
  form.materialAttrList =
    detailRes?.materialAttrList?.map(formatAttr).map(formatAttrImage) || []
  form.proprietaryAttrList =
    detailRes?.proprietaryAttrList?.map(formatAttr) || []
  form.craftAttrRelList =
    detailRes?.craftAttrList?.map(formatAttr).map(forDefalut) || []
  // detailRes?.craftAttrList?.map(formatAttr).map(forDefalut)
  form.productCateCode = detailRes.productCateCode
  const nestWidgets = nestedWidgets(
    detailRes?.widgetList || [],
    detailRes.finishedProductCode
  )
  widgets.value = nestWidgets
  allData.value = detailRes
}

function formatAttrImage(item) {
  item.spuVoList?.map((val) => {
    val.selectSkus.map((iitem) => {
      const curIndex = item.saleFinishedProductAttrValues.findIndex(
        (value) => value.attrValueDevelop === iitem.originMaterialSkuCode
      )
      if (curIndex > -1) {
        iitem.attrLimitImage =
          item.saleFinishedProductAttrValues[curIndex].attrLimitImage
      }
    })
  })
  return item
}

// async function getKeyType () {
//   const { data: configRes } = await GlobalAPI.getConfig(1)
//   config.value = [{ globalKey: '', globalValue: '全部类型' }, ...configRes]
//   return config.value
// }

async function handleProductPreview() {
  if (isSimple.value) {
    isSimpleDialog.value = true
    return
  }
  const valid = await Promise.all([
    infoFormRef.value.valid(),
    infoTableRef.value.valid()
  ])
  if (!valid.every(Boolean)) return
  previewLoading.value = true
  const [err, res] = await to(getDetails())
  if (!err) {
    const nestWidgets = nestedWidgets(
      res.data?.widgetList || [],
      res.data.finishedProductCode
    )
    productDetail.value = [
      {
        ...res.data,
        children: nestWidgets
      }
    ]
  }
  previewLoading.value = false
  previewDialog.value = true
}
useReload('finishedProductCode', init)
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
</style>

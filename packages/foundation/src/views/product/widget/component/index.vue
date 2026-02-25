<template>
  <div>
    <div :class="[props.embed ? 'w-full' : 'w-8/12 mx-auto']">
      <div v-if="!embed" class="append-header">
        <router-link
          :to="{ name: ROUTE_NAME_ENUM.WIDGET_ROUTE }"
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
      </div>
      <div v-if="!initLoading">
        <widget-form
          ref="infoFormRef"
          :detail="form"
          :edit="props.edit"
          :see-tag="props.seeTag"
          :edit-tag="props.editTag"
          :product-name="props.productName"
        />
        <widget-table-info
          ref="infoTableRef"
          :config="configs"
          :widget="widgets"
          :detail="form"
        />
        <logItem
          v-if="isReadOnly"
          :code="CODE_ENUM.PRODUCT_CODE + '-' + form.finishedProductCode"
        ></logItem>
      </div>
      <div v-else>
        <el-skeleton :rows="17" animated />
      </div>
    </div>

    <!-- 保存加载框 -->
    <load-save
      v-if="dialogOpen.loadSetupDialog"
      :open="dialogOpen.loadSetupDialog"
      :setup-key="SETUP_STORAGE_KEY"
      @close="dialogOpen.loadSetupDialog = false"
      @change="(val) => loadSaveData(val)"
    />
  </div>
</template>

<script setup name="AppendWidget">
// import { ProductAPI, GlobalAPI } from '@/api/system'
import { useReload } from '@qiyin/hooks'
import { ProductAPI, GlobalAPI } from '@api/index'
import widgetForm from './widgetForm.vue'
import widgetTableInfo from './widgetTableInfo'
import loadSave from '@/components/LoadSave'
import { useBottomBar, useConfig, usePageTitle, afterSubmit } from '@/hooks'
import { ElButton, ElMessage } from 'element-plus'
import { CODE_ENUM, ROUTE_NAME_ENUM, SETUP_ENUM } from '@/utils/enum'
import to from 'await-to-js'
import logItem from '@/components/Log'

const props = defineProps({
  /**
   * 是否是新增产品里的添加部件里嵌入的
   */
  embed: {
    type: Boolean,
    default: false
  },
  /**
   * 是否是新增产品里的添加部件点击某一部件后传入默认值
   */
  embedCode: {
    type: String,
    default: undefined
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
  },
  /**
   * 如果是嵌入的，产品名作为部件的分类传入
   */
  productName: {
    type: String,
    default: ''
  }
})
// spu 临时存储 && 选中的行对象
const route = useRoute()
const router = useRouter()
const useSubmit = afterSubmit()
const initLoading = ref(true)
const infoFormRef = ref(null)
const infoTableRef = ref(null)
const config = ref([])
const dialogOpen = reactive({
  loadSetupDialog: false
})
const submitLoading = ref(false)
const widgets = ref([])
const form = reactive({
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
})
const isEdit = computed(
  () => props.edit || route.name === ROUTE_NAME_ENUM.WIDGET_EDIT_ROUTE
)

const SETUP_STORAGE_KEY = SETUP_ENUM.SETUP_WIDGET
const isReadOnly = computed(
  () => route.name === ROUTE_NAME_ENUM.WIDGET_DETAIL_ROUTE
)

if (!isReadOnly.value && !props.embed) {
  useBottomBar((h) => {
    return h('div', {}, [
      h(
        ElButton,
        {
          type: 'primary',
          loading: submitLoading.value,
          onClick: async () => {
            submitLoading.value = true
            let err, res
            if (isEdit.value) {
              ;[err, res] = await to(update())
            } else {
              ;[err, res] = await to(save())
            }
            if (res && res.code === 200) {
              // router.push({ name: ROUTE_NAME_ENUM.WIDGET_ROUTE })
              useSubmit({ to: ROUTE_NAME_ENUM.WIDGET_ROUTE })
            }
            submitLoading.value = false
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
  })
}

defineExpose({
  formValid,
  form
})

function saveSetup() {
  const setup = {
    form
  }
  localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(setup))
  ElMessage.success('保存成功')
}

async function formValid() {
  if (!infoFormRef.value) return
  const valid = await Promise.all([infoFormRef.value.valid()])
  return valid
}

function loadSaveData(val) {
  Object.assign(form, val.form)
}

const Pagetitle = usePageTitle({
  [ROUTE_NAME_ENUM.WIDGET_APPEND_ROUTE]: '新增部件',
  [ROUTE_NAME_ENUM.WIDGET_EDIT_ROUTE]: '编辑部件',
  [ROUTE_NAME_ENUM.WIDGET_DETAIL_ROUTE]: '部件详情'
})

async function save() {
  const valid = await Promise.all([infoFormRef.value.valid()])
  if (!valid.every(Boolean)) return
  const res = await ProductAPI.saveProduct({
    ...infoFormRef.value.getForm(),
    ...infoTableRef.value.getForm()
  })
  ElMessage.success('提交成功')
  return res
}

async function update() {
  const valid = await Promise.all([infoFormRef.value.valid()])
  if (!valid.every(Boolean)) return
  const res = await ProductAPI.updateProduct({
    ...infoFormRef.value.getForm(),
    ...infoTableRef.value.getForm()
  })
  ElMessage.success('编辑成功')
  return res
}
const { configs, getConfig } = useConfig(1)
// getConfig()

async function init() {
  if (route.query.catePartCode) {
    form.catePartCode = route.query.catePartCode
  }
  // await getKeyType()
  await getConfig()

  const setup = localStorage.getItem(SETUP_STORAGE_KEY)
  if (setup && route.name === ROUTE_NAME_ENUM.WIDGET_APPEND_ROUTE)
    dialogOpen.loadSetupDialog = true

  if (isEdit.value || route.query.finishedProductCode || props.embedCode) {
    await editInit()
  }
  initLoading.value = false
}

function forDefalut(data) {
  data.saleFinishedProductAttrValues.unshift({
    attrValueDisplay: '清空',
    attrValueDevelop: `$$_CLEAR_${data.productAttrCode}`,
    sortNo: 0
  })
  return data
}

async function editInit() {
  const code = props.embed ? props.embedCode : route.query.finishedProductCode
  // 没有选择部件的 新建部件
  if(!code) return
  const { data: productDetailRes } = await ProductAPI.getWidgetDetails({
    code
  })

  function formatAttr(item) {
    if (!item) return null
    return {
      productAttrCode: item.attrCode,
      productAttrName: item.attrName,
      productAttrType: item.attrKeyType,
      productAttrDefault: item.attrValueDefault,
      isMulti: item.attrIsMulti,
      sortNo: item.sortNo,
      spuVoList: item?.spuVoList,
      saleFinishedProductAttrValues:
        item?.basicAttributeLimitList?.map((i) => ({
          attrValueDevelop: i.attrLimitDevelopValue,
          attrValueDisplay: i.attrLimitDisplayValue,
          attrLimitImage:i.image,
          sortNo: i.sortNo,
          curStatus: i.curStatus
        })) || null
    }
  }
  for (const prop in form) {
    if (prop in productDetailRes) {
      if (prop === 'productCateCode' && props.embed) {
        continue
      }
      form[prop] = productDetailRes[prop]
    }
  }
  form.finishedProductCode =
    productDetailRes.finishedProductCode.match(/FP-(.*)/)[1]
  form.updateVersion = productDetailRes.updateVersion
  form.materialAttrList =
    productDetailRes.materialAttrList?.map(formatAttr).map(formatAttrImage) || []
  form.proprietaryAttrList =
    productDetailRes.proprietaryAttrList?.map(formatAttr) || []
  form.craftAttrRelList =
    productDetailRes.craftAttrList?.map(formatAttr).map(forDefalut) || []
  form.productCateCode = productDetailRes.productCateCode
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
// const isCopy = ref(route.query?.finishedProductCode)
// onActivated(async () => {
//   if (!isReadOnly.value) {
//   useBottomBar((h) => {
//     return h('div', {}, [
//       h(
//         ElButton,
//         {
//           type: 'primary',
//           loading: submitLoading.value,
//           onClick: async () => {
//             submitLoading.value = true
//             let err, res
//             if (isEdit.value) {
//               ;[err, res] = await to(update())
//             } else {
//               ;[err, res] = await to(save())
//             }
//             if (res && res.code === 200) {
//               router.push({ name: ROUTE_NAME_ENUM.WIDGET_ROUTE })
//             }
//             submitLoading.value = false
//           }
//         },
//         { default: () => '提交' }
//       ),
//       h(
//         ElButton,
//         {
//           onClick() {
//             saveSetup()
//           }
//         },
//         { default: () => '保存' }
//       )
//     ])
//   })
// }

//   if (isCopy.value !== route.query?.finishedProductCode && route.query?.finishedProductCode) {
//     isCopy.value = route.query?.finishedProductCode
//     // 复制的部件不一样时
//     init()
//   }
// })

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
:deep(.link-code) {
  color: blue;
  text-decoration: underline;
}
</style>

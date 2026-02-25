<template>
  <div>
    <div class="flex items-center pl-5">
      <router-link
        to="/formulaStrategy/policyGroup/policyGroupList"
        style="display: flex"
        class="hover:text-blue-500 transition-colors"
      >
        <el-icon :size="24" style="margin: auto; margin-right: 8px">
          <Back />
        </el-icon>
        <h2>多规格报价</h2>
      </router-link>
    </div>
    <div class="flex justify-between mb-8 mt-4 h-[68px]">
      <div>
        <el-button type="primary" class="ml-8" @click="orgFlag = true"
          ><span v-if="selectOrg.length">{{
            selectOrg[0].strategyGroupName
          }}</span
          ><span v-else>选择策略组</span>
        </el-button>
      </div>
      <div class="flex">
        <el-button
          type="primary"
          class="mr-4"
          @click="open"
          :disabled="selectOrg.length === 0"
        >
          <span v-if="selectProd.length"
            >{{ selectProd[0].finishedProductName }}
          </span>
          <span v-else>选择产品</span></el-button
        ><el-select
          v-model="selectType"
          placeholder="请选择策略"
          size="default"
          style="width: 240px"
          class="mr-4"
          :disabled="selectOrg.length === 0"
        >
          <el-option
            v-for="item in strategyType"
            :key="item.strategyTypeCode"
            :label="item.strategyTypeName"
            :value="item.strategyTypeCode"
          />
        </el-select>
        <el-upload
          ref="upload"
          class="upload-demo"
          :action="action"
          :limit="1"
          :on-success="uploadfile"
          :on-exceed="handleExceed"
          :on-remove="delFile"
          :file-list="fileList"
          :before-upload="beforeUpload"
        >
          <template #trigger>
            <el-button
              type="primary"
              class="mr-4"
              :disabled="selectOrg.length === 0"
            >
              导入excel</el-button
            >
          </template>
        </el-upload>
        <el-button
          type="primary"
          @click="load"
          :disabled="
            fileData.length == 0 ||
            selectOrg.length === 0 ||
            selectProd.length === 0 ||
            loading
          "
          >计算并导出</el-button
        >
      </div>
    </div>
    <div v-if="selectOrg.length && ware != null">
      <div v-if="loading"></div>
      <preview
        v-else
        @proprietary-attr-input-confirm="handleAttrInputConfirm"
        @attribute-change="handleAttributeChange"
        @reset-all-widget-value="handleResetValue"
        @craft-change="handleCraftChange"
        ref="productRef"
        proprietary-attr-input
        :product-detail="productDetail"
        :regular-attr="ware?.wareAttrRelList"
      />
    </div>

    <el-dialog
      v-model="prodFlag"
      title="选择产品"
      width="800"
      @close="prodFlag = false"
      close-on-press-escape
      draggable
      z-index="2000"
    >
      <div class="mb-2 h-[24px] leading-6">
        选中的产品：<el-tag v-if="selection.length">{{
          selection[0]?.finishedProductName
        }}</el-tag>
      </div>
      <el-table
        :data="prodList"
        border
        @row-click="handleCurrentChange"
        highlight-current-row
        class="mb-4"
      >
        <el-table-column property="finishedProductCode" label="产品编码" />
        <el-table-column property="finishedProductName" label="产品名称" />
      </el-table>
      <div class="flex justify-end">
        <el-button type="primary" class="mr-4" @click="save">确定</el-button>
        <el-button @click="prodFlag = false">取消</el-button>
      </div>
    </el-dialog>
    <Org
      v-if="orgFlag"
      :open="orgFlag"
      :defaultCodes="selectOrg.map((i) => i.strategyGroupCode)"
      @close="orgFlag = false"
      @save="saveOrg"
    ></Org>
  </div>
</template>
<script setup name="MultipleOffers">
import { OrgAPI, ProductAPI, QuoteAPI } from '@/api/__generated__/index'
import { useRoute } from 'vue-router'
import preview from '@qiyin/components/productPreview'
import { ElMessage } from 'element-plus'
import { nextTick } from 'vue'
import html2canvas from 'html2canvas'
import Exrel from '@/plugins/download'
import Org from '@/components/selectOrg/index'
import formModel from '@/store/modules/formModel'
import { useDebounceFn } from '@vueuse/core'
const route = useRoute()
const prodFlag = ref(false)
const strategyType = ref([])
const selectProd = ref([])
const prodList = ref([])
const split = ref(true)
const productDetail = ref([])
const productRef = ref(null)
const loading = ref(false)
const ware = ref(null)
const selectType = ref('')
const selection = ref([])
const fileData = ref([])
const orgDetail = ref(null)
const selectOrg = ref([])
const orgFlag = ref(false)
const upload = ref(null)
const fileList = ref([])
const action = ref(
  import.meta.env.VITE_APP_BASE_API + '/quote/importProductInfo'
)
const getOrgDetail = async () => {
  selectProd.value = []
  strategyType.value = []
  orgDetail.value = null
  prodList.value = []
  selectType.value = ''
  ware.value = null
  const { data } = await OrgAPI.getOrg({
    code: selectOrg.value[0].strategyGroupCode
  })
  orgDetail.value = data
  prodList.value = data.orgProductRels
  strategyType.value = data.orgLimitVOList
  if (data.orgLimitVOList.length) {
    selectType.value = data.orgLimitVOList[0].strategyTypeCode
  }

  if (data.orgProductRels.length) {
    selectProd.value = [data.orgProductRels[0]]
  }

  getProd()
}
const getProd = async (val) => {
  if (selectProd.value.length == 0) return ElMessage.error('策略组没有产品')
  loading.value = true
  const res = await ProductAPI.getProductDetails({
    code: selectProd.value[0].finishedProductCode
  })

  ware.value = { productDetailsVo: res.data }
  const nestWidgets = nestedWidgets(
    ware.value?.productDetailsVo?.widgetList || [],
    ware.value?.productDetailsVo?.finishedProductCode
  )
  productDetail.value = [
    {
      ...ware.value.productDetailsVo,
      children: nestWidgets
    }
  ]
  loading.value = false
}
const save = () => {
  prodFlag.value = false
  selectProd.value = selection.value
  getProd()
}
const open = () => {
  prodFlag.value = true
  selection.value = selectProd.value
}
const handleCurrentChange = (val) => {
  selection.value[0] = val
}
const handleExceed = async (files) => {
  let arr = files[0].name.split('.')
  if (arr[arr.length - 1] != 'xlsx') {
    ElMessage.error('请选择excel文件')
    return false
  }
  fileList.value = files

  upload.value.handleStart(files[0])
  upload.value.submit()
}
const beforeUpload = (file) => {
  let arr = file.name.split('.')
  if (arr[arr.length - 1] != 'xlsx') {
    ElMessage.error('请选择excel文件')
    return false
  }
}
const uploadfile = async (res) => {
  fileData.value = res.data
  ElMessage.success('导入成功')
}
const uploadError = () => {
  ElMessage.error('导入失败')
}
const quote = async () => {
  if (selectType.value == '') return ElMessage.error('请选择策略类型')
  let arr = strategyType.value.filter(
    (i) => i.strategyTypeCode === selectType.value
  )
  const form = productRef.value.getForm()

  const body = {
    quoteInfoDTOList: fileData.value,
    product: {
      ...form[0],
      split: true,
      cutSpace: '1.5',
      cutShortLayer: '15',
      cutLongLayer: '10'
    },
    userRole: {
      strategyTypeCode: arr[0].strategyTypeCode,
      strategyTypeName: arr[0].strategyTypeName
    }
  }

  const res = await Exrel.name(
    '/quote/quoteProductDiff',
    body,
    ware.value.productDetailsVo.finishedProductName
  )
  fileData.value = []
  fileList.value = []
}
const load = useDebounceFn(quote, 500)

const saveOrg = (selection) => {
  selectOrg.value = selection
  if (selection.length) {
    getOrgDetail()
  } else {
    prodList.value = []
    selectProd.value = []
    strategyType.value = []
    selectType.value = ''
  }
  orgFlag.value = false
}
const delFile = (file) => {
  fileData.value = []
}
const emit = defineEmits(['productCache', 'clearCache'])

function handleAttrInputConfirm(form) {
  emit('productCache', form)
}

function handleAttributeChange([form], attrContent, attrItem, value) {
  const index = form.own_attr.findIndex((attr) => attr === attrItem)
  if (index <= -1) {
    emit('clearCache')
  }
}

function handleCraftChange() {
  emit('clearCache')
}

function nestedWidgets(list, productCode) {
  const ret = []
  for (const widget of list) {
    widget.children = widget.children || []
    if (!widget.parentProductCode) {
      continue
    }
    if (widget.parentProductCode === productCode) {
      ret.push(widget)
    } else {
      const parent = list.find(
        (i) => i.finishedProductCode === widget.parentProductCode
      )
      if (!parent) continue
      if (!parent.children) parent.children = []
      parent.children.push(widget)
    }
  }
  return ret
}

function saveAsImg() {
  html2canvas(document.querySelector('.product-preview')).then(
    function (canvas) {
      var link = document.createElement('a')
      link.download = 'screenshot.png'
      link.href = canvas.toDataURL('image/png')
      link.click()
    }
  )
}

function handleResetValue(product) {
  emit('clearCache')
}
</script>

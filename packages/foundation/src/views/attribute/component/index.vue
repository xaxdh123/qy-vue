<template>
  <div>
    <!-- <el-skeleton :loading="!loadingSkeleton" :rows="17"> -->
    <el-row justify="center">
      <el-col :span="18" v-if="loadingSkeleton">
        <div class="append-header">
          <router-link
            v-if="!props.showSubmit"
            :to="{ name: ROUTE_NAME_ENUM.ATTR_ROUTE }"
            style="display: flex"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              <!-- {{ route.name === ROUTE_NAME_ENUM.ATTR_EDIT_ROUTE ? '编辑属性' : '新增属性' }} -->
              {{ Pagetitle }}
            </h2>
          </router-link>
          <h2 v-else>
            <!-- {{ route.name === ROUTE_NAME_ENUM.ATTR_EDIT_ROUTE ? '编辑属性' : '新增属性' }} -->
            {{ Pagetitle }}
          </h2>
        </div>
        <appendTop
          ref="refFormData"
          :form="form"
          :show-submit="props.showSubmit"
          :table-data-tem="tableData"
          :categories="categories"
          :units="units"
          :load-setup-tag="loadSetupTag"
          :loading-skeleton="loadingSkeleton"
          @attr-multi="
            (data) => {
              attrIsMulti = data
            }
          "
        />
        <appendDody
          ref="ReftableData"
          :form="form"
          :show-submit="props.showSubmit"
          :type-options="typeOptions"
          :table-data-tem="tableData"
          :load-setup-tag="loadSetupTag"
          :loading-skeleton="loadingSkeleton"
          :attr-is-multi="attrIsMulti"
          :attr-templates="attrTemplates"
          :attr-select-templates="attrSelectTemplates"
          :model-template="modelTemplate"
        />
        <div v-if="props.showSubmit" class="mt-4">
          <el-button type="primary" @click="handleSubmit"> 提交 </el-button>
        </div>
      </el-col>
      <el-col :span="18" v-else>
        <el-skeleton :rows="17" animated />
      </el-col>
    </el-row>
    <!-- </el-skeleton> -->
    <qy-dialog
      v-model="loadSetupDialog"
      title="加载保存内容"
      width="300px"
      draggable
      :layout="false"
      @cancel="loadSetupDialog = false"
    >
      <span>是否加载上次保存的内容</span>
      <template #footer>
        <span class="dialog-footer">
          <el-button
            type="danger"
            @click="
              () => {
                removeSetup()
                loadSetupDialog = false
              }
            "
            >舍弃</el-button
          >
          <el-button
            type="primary"
            @click="
              () => {
                loadSetup()
                loadSetupDialog = false
              }
            "
          >
            加载
          </el-button>
        </span>
      </template>
    </qy-dialog>
    <qy-dialog
      v-model="isSimpleDialog"
      title="属性循环引用"
      :layout="false"
      :width="600"
      draggable
    >
      <circular-reference :is-simple="isSimple" />
    </qy-dialog>
  </div>
</template>
<!-- <script>
export default {
  name: location.pathname.split('/').at(-1)
}
</script> -->
<script setup>
import {
  AttributeAPI,
  basicCategoryAPI,
  GlobalAPI,
  CraftAPI,
  BasicModel,
  MaterialAPI
} from '@/api/system'
import appendDody from './append-body.vue'
import appendTop from './append-top.vue'
import { ElMessage, ElButton } from 'element-plus'
import { usePageTitle, usePinyin, afterSubmit, useConfig } from '@/hooks'
import { useReload, useBottomBar } from '@qiyin/hooks'
import {
  CODE_ENUM,
  KEY_TYPE_ENUM,
  ROUTE_NAME_ENUM,
  SETUP_ENUM
} from '@/utils/enum'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import to from 'await-to-js'
import circularReference from '@/components/CircularReference'

const ReftableData = ref(null)
const attrIsMulti = ref(null)
const refFormData = ref(null)
const loadingSkeleton = ref(false)
const route = useRoute()
const router = useRouter()
const categories = ref([])
const tableData = ref([])
const attrTemplates = ref([])
const attrSelectTemplates = ref([])
const submitLoading = ref(false)
const submitLoading2 = ref(false)
const loadSetupTag = ref(false)
const loadSetupDialog = ref(false)

const isSimpleDialog = ref(false)
const isSimple = ref(null)

const modelTemplate = ref('')

const form = reactive({
  attrName: '',
  attrCode: '',
  attrUnit: '',
  attrIsMulti: 0,
  attrValueDefault: {
    // 多选
    multi: [],
    // tag单选
    forgeMulti: [],
    // input
    single: {}
  },
  attrValueType: '',
  attrKeyType: '',
  remark: '',
  sortNo: 1,
  curStatus: 0,
  isDel: 0,
  attrCateCode: route.query.attrCateCode || '',
  spuVoList: []
})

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

const firstLetter = usePinyin(toRef(form, 'attrName'))
const useSubmit = afterSubmit()
const SETUP_STORAGE_KEY = SETUP_ENUM.SETUP_ATTR
watch(firstLetter, () => {
  if (route.name !== ROUTE_NAME_ENUM.ATTR_EDIT_ROUTE) {
    form.attrCode = firstLetter.value
  }
})

const Pagetitle = usePageTitle({
  [ROUTE_NAME_ENUM.ATTR_APPEND_ROUTE]: '新增属性',
  [ROUTE_NAME_ENUM.ATTR_EDIT_ROUTE]: '编辑属性'
})
/* 底部提交 */
if (!props.showSubmit) {
  useBottomBar((h) => {
    return h('div', {}, [
      h(
        ElButton,
        {
          type: 'primary',
          loading: submitLoading.value,
          onClick: async () => {
            submitLoading.value = true
            let res, err
            if (route.name === ROUTE_NAME_ENUM.ATTR_EDIT_ROUTE) {
              ;[err, res] = await to(updateAttribute())
            } else {
              ;[err, res] = await to(saveAttribute())
            }
            if (!err) {
              useSubmit({ to: ROUTE_NAME_ENUM.ATTR_ROUTE })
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
  }, { id: 'AttributeBottomBar'})
}

const emit = defineEmits(['on-submit'])

function saveSetup() {
  const setup = {
    form: {
      ...refFormData.value.form,
      attrValueDefault: ReftableData.value.form.attrValueDefault,
      attrKeyType: ReftableData.value.form.attrKeyType
    },
    tableData: ReftableData.value.tableData,
    attrSelectTemplates: ReftableData.value.attrSelectTemplates,
    currentTemplate: ReftableData.value.currentTemplate
  }
  localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(setup))
  ElMessage.success('保存成功')
}

const { getConfig: g1, configs: units } = useConfig(2)
const { getConfig: g2, configs: typeOptions } = useConfig(1)

async function init() {
  loadingSkeleton.value = false
  const res = await basicCategoryAPI.getCategoryList()
  await g1()
  await g2()

  if (props.onlyattrKeyType) {
    const attrTemplateRes = await BasicModel.getModel({
      page: 1,
      pageSize: 10,
      category: [],
      type: props.onlyattrKeyType ? props.onlyattrKeyType : ''
    })
    attrTemplates.value = attrTemplateRes.data.records
  }

  const tree = arrayToTree(res.data, 'cateAttrCode')
  addPropertyToTree(tree, 'cateName', 'cateAttrCode')
  categories.value = tree

  form.attrKeyType = typeOptions.value[0].globalKey
  form.attrUnit = units.value[0].globalKey
  const setup = localStorage.getItem(SETUP_STORAGE_KEY)
  if (setup && route.name === ROUTE_NAME_ENUM.ATTR_APPEND_ROUTE) {
    loadSetupDialog.value = true
  }
  if (route.name === ROUTE_NAME_ENUM.ATTR_EDIT_ROUTE || route.query.attrCode) {
    if (!props.showSubmit) await editInit()
  }
  loadingSkeleton.value = true
}

async function handleSubmit() {
  submitLoading2.value = true
  let res, err
  if (route.name === ROUTE_NAME_ENUM.ATTR_EDIT_ROUTE) {
    ;[err, res] = await to(updateAttribute())
  } else {
    ;[err, res] = await to(saveAttribute())
  }

  submitLoading2.value = false
}

async function saveAttribute() {
  if (!ReftableData.value.formRef) return
  let attrValueDefault = ''
  if (
    ReftableData.value.form.attrKeyType === KEY_TYPE_ENUM.INTEGER ||
    ReftableData.value.form.attrKeyType === KEY_TYPE_ENUM.TEXT
  ) {
    attrValueDefault = ReftableData.value.form.attrValueDefault.single.value
  } else if (
    (refFormData.value.form.attrIsMulti < 1 &&
      ReftableData.value.form.attrKeyType !== KEY_TYPE_ENUM.INTEGER) ||
    (refFormData.value.form.attrIsMulti < 1 &&
      ReftableData.value.form.attrKeyType !== KEY_TYPE_ENUM.TEXT)
  ) {
    attrValueDefault = ReftableData.value.form.attrValueDefault.forgeMulti
      .map((i) => i.value)
      .join(',')
  } else {
    attrValueDefault = ReftableData.value.form.attrValueDefault.multi
      .map((i) => i.value)
      .join(',')
  }
  const validateRes = await Promise.all([
    refFormData.value.formRef.validate(),
    ReftableData.value.formRef.validate()
  ]).catch((e) => {
    ElMessage.warning('缺少必填/必选值')
    console.log(e)
  })
  if (!validateRes.every(Boolean)) return
  const res = await AttributeAPI.saveBasic({
    ...refFormData.value.form,
    attrKeyType: ReftableData.value.form.attrKeyType,
    modelCode:
      typeof ReftableData.value.currentTemplate === 'string' &&
      ReftableData.value.currentTemplate !== ''
        ? ReftableData.value.currentTemplate
        : '',
    attrCateCode:
      typeof refFormData.value.form.attrCateCode === 'string'
        ? refFormData.value.form.attrCateCode
        : refFormData.value.form.attrCateCode[
            refFormData.value.form.attrCateCode.length - 1
          ],
    attrCode: `${CODE_ENUM.ATTR_CODE}-${refFormData.value.form.attrCode}`,
    attrValueDefault: attrValueDefault ? attrValueDefault : '$$_EMPTY',
    basicAttributeLimitList: ReftableData.value.tableData.map((i) => ({
      attrLimitDisplayValue: i.label,
      attrLimitDevelopValue: i.value,
      image: i?.image,
      sortNo: i.sortNo
    }))
  })
  ElMessage.success('提交成功')
  emit('on-submit')
  return res
}

async function updateAttribute() {
  let attrValueDefault = ''
  if (
    ReftableData.value.form.attrKeyType === KEY_TYPE_ENUM.INTEGER ||
    ReftableData.value.form.attrKeyType === KEY_TYPE_ENUM.TEXT
  ) {
    attrValueDefault = ReftableData.value.form.attrValueDefault.single.value
  } else if (
    (refFormData.value.form.attrIsMulti < 1 &&
      ReftableData.value.form.attrKeyType !== KEY_TYPE_ENUM.INTEGER) ||
    (refFormData.value.form.attrIsMulti < 1 &&
      ReftableData.value.form.attrKeyType !== KEY_TYPE_ENUM.TEXT)
  ) {
    attrValueDefault = ReftableData.value.form.attrValueDefault.forgeMulti
      .map((i) => i.value)
      .join(',')
  } else {
    attrValueDefault = ReftableData.value.form.attrValueDefault.multi
      .map((i) => i.value)
      .join(',')
  }
  const validate = await Promise.all([
    refFormData.value.formRef.validate(),
    ReftableData.value.formRef.validate()
  ]).catch((e) => {
    ElMessage.warning('缺少必填/必选值')
    console.log(e)
  })
  if (!validate.every(Boolean)) return
  const res = await AttributeAPI.updateBasic({
    ...refFormData.value.form,
    attrKeyType: ReftableData.value.form.attrKeyType,
    modelCode:
      typeof ReftableData.value.currentTemplate === 'string' &&
      ReftableData.value.currentTemplate !== ''
        ? ReftableData.value.currentTemplate
        : '',
    attrCateCode:
      typeof refFormData.value.form.attrCateCode === 'string'
        ? refFormData.value.form.attrCateCode
        : refFormData.value.form.attrCateCode[
            refFormData.value.form.attrCateCode.length - 1
          ],
    attrCode: `${CODE_ENUM.ATTR_CODE}-${refFormData.value.form.attrCode}`,
    attrValueDefault: attrValueDefault ? attrValueDefault : '$$_EMPTY',
    basicAttributeLimitList: ReftableData.value.tableData.map((i) => ({
      attrLimitDisplayValue: i.label,
      attrLimitDevelopValue: i.value,
      image: i?.image,
      sortNo: i.sortNo
    }))
  })
  ElMessage.success('编辑成功')
  return res
}

function loadSetup() {
  let setup
  try {
    setup = JSON.parse(localStorage.getItem(SETUP_STORAGE_KEY))
  } catch (e) {
    removeSetup()
    ElMessage.error('读取保存失败')
    loadSetupDialog.value = false
  }
  loadSetupTag.value = true
  Object.assign(form, setup.form)
  tableData.value = setup.tableData
  attrSelectTemplates.value = setup.attrSelectTemplates
  modelTemplate.value = setup.currentTemplate
}

function removeSetup() {
  localStorage.removeItem(SETUP_STORAGE_KEY)
  loadSetupTag.value = false
}

function limitAdapter(limit) {
  return {
    tem: true,
    label: limit.attrLimitDisplayValue,
    value: limit.attrLimitDevelopValue,
    sortNo: limit.sortNo,
    image: limit.image,
    model: limit?.model || null
  }
}

function formatDefaultValue(value, list) {
  if (!value) return []
  // eslint-disable-next-line array-callback-return
  return value.split(',').map((value) => {
    const target = list.find((i) => i.attrLimitDevelopValue === value)
    if (target) {
      return limitAdapter(target)
    } else {
      return {
        tem: true,
        label: value,
        value: value,
        sortNo: 0,
        image: null,
        model: null
      }
    }
  })
}

async function fromCraftInit(attributeDetail) {
  const codes = attributeDetail.basicAttributeLimitList.map(
    (i) => i.attrLimitDevelopValue
  )
  const { data } = await CraftAPI.batchDetails(codes)
  attributeDetail.basicAttributeLimitList.forEach((item, index) => {
    item.model = data[index]
  })
}

async function editInit() {
  const res = await AttributeAPI.getDetails({
    code: route.query.attrCode
  })
  const attrTemplateRes = await BasicModel.getModel({
    page: 1,
    pageSize: 20,
    category: [],
    type: res.data.attrKeyType
  })
  attrTemplates.value = attrTemplateRes.data.records
  isSimple.value = res.is_simple
  isSimpleDialog.value = !!res.is_simple
  const attributeDetail = res.data
  if (attributeDetail.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT) {
    await fromCraftInit(attributeDetail)
  }
  Object.assign(form, attributeDetail)
  form.attrValueDefault = {
    multi: [],
    single: {},
    forgeMulti: []
  }
  if (
    form.attrKeyType === KEY_TYPE_ENUM.INTEGER ||
    form.attrKeyType === KEY_TYPE_ENUM.TEXT
  ) {
    form.attrValueDefault.single.value = attributeDetail.attrValueDefault
  } else if (
    (form.attrIsMulti < 1 && form.attrKeyType !== KEY_TYPE_ENUM.INTEGER) ||
    (form.attrIsMulti < 1 && form.attrKeyType !== KEY_TYPE_ENUM.TEXT)
  ) {
    form.attrValueDefault.forgeMulti = formatDefaultValue(
      attributeDetail.attrValueDefault,
      attributeDetail.basicAttributeLimitList
    )
  } else {
    form.attrValueDefault.multi = formatDefaultValue(
      attributeDetail.attrValueDefault
        .split(',')
        .filter((val) => val !== '$$_EMPTY')
        .join(),
      attributeDetail.basicAttributeLimitList
    )
  }
  form.attrCode = form.attrCode.split(CODE_ENUM.ATTR_CODE + '-')[1]
  attrTemplates.value.forEach((item) => {
    if (item.limitModelType === form.attrKeyType) {
      attrSelectTemplates.value.push(item)
    }
  })
  tableData.value = attributeDetail.basicAttributeLimitList
    ? attributeDetail.basicAttributeLimitList.map((i) => limitAdapter(i))
    : []
  tableData.value.forEach((value) => {
    form.spuVoList.forEach((val) => {
      // eslint-disable-next-line array-callback-return
      const arr = val.selectSkus.filter(
        (item) => item.originMaterialSkuCode === value.value
      )
      if (arr.length) {
        value.spu = arr[0].materialSpuCode
      }
    })
  })
}

useReload('attrCode', () => {
  init()
})

init()
</script>

<style lang="scss" scoped>
.append-header {
  display: flex;
  align-items: center;

  .el-icon {
    font-size: 1.3rem;
    margin-right: 8px;
    cursor: pointer;
  }
}

.attribute-type-container {
  border: 1px solid #cccccc;
  padding: 14px 40px;
}

.table-wrapper {
  width: 100%;
}
</style>

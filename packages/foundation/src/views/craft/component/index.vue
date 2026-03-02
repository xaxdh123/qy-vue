<template>
  <div>
    <el-row justify="center">
      <el-col :span="18">
        <div class="append-header">
          <router-link
            v-if="!props.showSubmit"
            :to="{ name: ROUTE_NAME_ENUM.CRAFT_ROUTE }"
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
          <h2 v-else>{{ Pagetitle }}</h2>
        </div>
        <div v-if="!initLoading && !dialogOpen.loadSetupDialog">
          <craft-form ref="infoformRef" :detail="form" :config="configs" />
          <craftInfo ref="infoTableRef" :detail="form" :config="configs" />
          <div v-if="props.showSubmit" class="mt-4">
            <el-button type="primary" @click="handleSubmit"> 提交 </el-button>
          </div>
        </div>
        <div v-else>
          <el-skeleton :rows="17" animated />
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
  </div>
</template>

<script setup>
// import { CraftAPI, GlobalAPI } from '@/api/system'
import { CraftAPI, GlobalAPI } from '@api/index'
import craftForm from './craftFormInfo/index.vue'
import craftInfo from './craftInfo/index'
import loadSave from '@/components/LoadSave'
import {
  useBottomBar,
  useConfig,
  usePageTitle,
  usePinyin,
  afterSubmit
} from '@/hooks'
import { ElButton, ElMessage } from 'element-plus'
import { CODE_ENUM, ROUTE_NAME_ENUM, SETUP_ENUM } from '@/utils/enum'
import { useReload } from '@qiyin/hooks'
import to from 'await-to-js'
import { isVNode, onActivated } from 'vue'
import { safeParse } from '@qiyin/utils'

const route = useRoute()
const router = useRouter()
const emptyValue = ref('$$_EMPTY')
const infoformRef = ref(null)
const infoTableRef = ref(null)
// const config = ref([])
const initLoading = ref(true)
const dialogOpen = reactive({
  loadSetupDialog: false
})
const submitLoading = ref(false)
const submitLoading2 = ref(false)
const form = reactive({
  requiredAttrRel: {
    craftAttrCode: '',
    craftAttrName: '',
    craftAttrType: '',
    craftAttrDefaultValue: '',
    sortNo: 0,
    effectCraftAttrValue: []
  },
  effectCraftMutexRels: [],
  proprietaryCraftAttrRels: [],
  materialCraftAttrRels: [],
  craftRequired: 0,
  craftCateCode: '',
  effectCraftCode: '',
  effectCraftName: '',
  remark: '',
  sortNo: 0,
  curStatus: 0,
  isDel: 0
})
const props = defineProps({
  showSubmit: {
    type: Boolean,
    default: false
  }
})
const Pagetitle = usePageTitle({
  [ROUTE_NAME_ENUM.CRAFT_APPEND_ROUTE]: '新增工艺',
  [ROUTE_NAME_ENUM.CRAFT_DETAIL_ROUTE]: '工艺详情',
  [ROUTE_NAME_ENUM.CRAFT_EDIT_ROUTE]: '工艺编辑'
})
const emit = defineEmits(['on-submit'])
const useSubmit = afterSubmit()
const firstLetter = usePinyin(toRef(form, 'effectCraftName'))
watch(firstLetter, () => {
  if (route.name === ROUTE_NAME_ENUM.CRAFT_APPEND_ROUTE || props.showSubmit) {
    form.effectCraftCode = firstLetter.value
  }
})

watch(
  () => form.craftRequired,
  () => {
    if (form.craftRequired && !form.requiredAttrRel) {
      form.requiredAttrRel = {
        craftAttrCode: '',
        craftAttrName: '',
        craftAttrType: '',
        craftAttrDefaultValue: '',
        sortNo: 0,
        effectCraftAttrValue: []
      }
    }
  }
)
const SETUP_STORAGE_KEY = SETUP_ENUM.SETUP_CRAFT

if (route.name !== ROUTE_NAME_ENUM.CRAFT_DETAIL_ROUTE && !props.showSubmit) {
  useBottomBar((h) => {
    return h('div', [
      h(
        ElButton,
        {
          type: 'primary',
          loading: submitLoading.value,
          onClick: async () => {
            submitLoading.value = true
            let err,
              res
              // eslint-disable-next-line prefer-const
            ;[err, res] = await to(save())
            if (res && res.code === 200) {
              useSubmit({ to: ROUTE_NAME_ENUM.CRAFT_ROUTE })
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

function saveSetup() {
  const setup = {
    form
  }
  localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(setup))
  ElMessage.success('保存成功')
}

function loadSaveData(val) {
  Object.assign(form, val.form)
}

async function handleSubmit() {
  submitLoading2.value = true
  let res,
    err
    // eslint-disable-next-line prefer-const
  ;[err, res] = await to(save())
  submitLoading2.value = false
}
function flatSort(widget, ret = []) {
  widget.forEach((val) => {
    val.effectCraftAttrValue.forEach((item, index) => {
      item.sortNo = index
    })
  })
  return widget
}

function hasEmpty(values) {
  return values.some((attr) => attr.attrLimitDevelopValue === emptyValue.value)
}

function withEmpty(form) {
  if (!form.craftRequired || form.requiredAttrRel === null)
    return form.requiredAttrRel
  const values = hasEmpty(form.requiredAttrRel.effectCraftAttrValue)
    ? form.requiredAttrRel.effectCraftAttrValue
    : [
        {
          attrLimitDevelopValue: emptyValue.value,
          attrLimitDisplayValue: '无',
          sortNo: 0
        },
        ...form.requiredAttrRel.effectCraftAttrValue
      ]
  return {
    ...form.requiredAttrRel,
    effectCraftAttrValue: values
  }
}

async function save() {
  const valid = await Promise.all([infoformRef.value.valid()])
  if (!valid.every(Boolean)) return
  submitLoading.value = false
  const run =
    route.name === ROUTE_NAME_ENUM.CRAFT_EDIT_ROUTE
      ? CraftAPI.updateCraft
      : CraftAPI.saveCraft
  const res = await run({
    ...infoTableRef.value.getForm(),
    ...infoformRef.value.getForm(),
    materialCraftAttrRels: flatSort(
      infoTableRef.value.getForm().materialCraftAttrRels
    ),
    proprietaryCraftAttrRels: flatSort(
      infoTableRef.value.getForm().proprietaryCraftAttrRels
    ),
    requiredAttrRel: infoformRef.value.getForm().craftRequired
      ? withEmpty(infoformRef.value.getForm())
      : null,
    effectCraftCode: `${CODE_ENUM.CRAFT_CODE}-${
      infoformRef.value.getForm().effectCraftCode
    }`,
    updateVersion: form.updateVersion,
    mutexAttrRelList: form.proprietaryCraftAttrRels
      .filter((attr) => attr.isMutexAttr)
      .map((attr) => ({
        attrCode: attr.craftAttrCode
      }))
  })
  route.name === ROUTE_NAME_ENUM.CRAFT_EDIT_ROUTE
    ? ElMessage.success('编辑成功')
    : ElMessage.success('提交成功')
  emit('on-submit')
  return res
}
const { configs, getConfig } = useConfig(1)
async function init() {
  // await getKeyType()
  await getConfig()
  const setup = localStorage.getItem(SETUP_STORAGE_KEY)
  if (
    route.name !== ROUTE_NAME_ENUM.CRAFT_EDIT_ROUTE &&
    route.name !== ROUTE_NAME_ENUM.CRAFT_DETAIL_ROUTE
  ) {
    if (setup) dialogOpen.loadSetupDialog = true
  }
  if (
    route.name === ROUTE_NAME_ENUM.CRAFT_EDIT_ROUTE ||
    route.query.effectCraftCode
  ) {
    if (!props.showSubmit) await editInit()
  }
  initLoading.value = false
}

function formatAttrImage(item) {
  item.spuVoList?.map((val) => {
    val.selectSkus.map((iitem) => {
      const curIndex = item.effectCraftAttrValue.findIndex(
        (value) => value.attrLimitDevelopValue === iitem.originMaterialSkuCode
      )
      if (curIndex > -1) {
        iitem.attrLimitImage =
          item.effectCraftAttrValue[curIndex].attrLimitImage
      }
    })
  })
  return item
}

async function editInit() {
  const { data: craftDetailRes } = await CraftAPI.craftDetails({
    code: route.query.effectCraftCode
  })
  function formatAttr(item) {
    if (!item) return null
    return {
      craftAttrCode: item.attrCode,
      craftAttrDefaultValue: item.attrValueDefault,
      craftAttrName: item.attrName,
      attrIsMulti: item.attrIsMulti,
      craftAttrType: item.attrKeyType,
      spuVoList: item?.spuVoList,
      isMutexAttr: safeParse(craftDetailRes.mutexAttrRelList).map(i => i.attrCode).includes(item.attrCode),
      effectCraftAttrValue:
        item?.basicAttributeLimitList.map((i) => ({
          attrLimitDevelopValue: i.attrLimitDevelopValue,
          attrLimitDisplayValue: i.attrLimitDisplayValue,
          attrLimitImage: i.image,
          sortNo: i.sortNo
        })) || null
    }
  }
  for (const prop in form) {
    if (prop in craftDetailRes) form[prop] = craftDetailRes[prop]
  }
  form.updateVersion = craftDetailRes.updateVersion
  form.materialCraftAttrRels =
    craftDetailRes.materialCraftAttrRels
      ?.map(formatAttr)
      .map(formatAttrImage) || []
  form.proprietaryCraftAttrRels =
    craftDetailRes.proprietaryCraftAttrRels?.map(formatAttr) || []
  form.requiredAttrRel = craftDetailRes?.requiredAttrRel
    ? formatAttr(craftDetailRes.requiredAttrRel)
    : null
  form.requiredAttrRel = withEmpty(form)
  // if (route.name === ROUTE_NAME_ENUM.CRAFT_EDIT_ROUTE) {
  form.effectCraftCode = form.effectCraftCode.split(
    CODE_ENUM.CRAFT_CODE + '-'
  )[1]
  // }
}

useReload('effectCraftCode', () => {
  editInit()
})

// async function getKeyType () {
//   const { data: configRes } = await GlobalAPI.getConfig(1)
//   config.value = [{ globalKey: '', globalValue: '全部类型' }, ...configRes]
//   return config.value
// }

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

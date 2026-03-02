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
            :to="{ name: ROUTE_NAME_ENUM.COMMODITY_ROUTE }"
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
          <h2 v-else>新增商品</h2>
        </div>
        <div v-if="!dialogOpen.loadSetupDialog">
          <commodity-form ref="infoformRef" :detail="form" :config="configs" />
          <commodityInfo ref="infoTableRef" :detail="form" :config="configs" />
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
// import { SellingAPI, GlobalAPI } from '@/api/system'
import { SellingAPI, GlobalAPI } from '@api/index'
import commodityForm from './commodityFormInfo/index.vue'
import commodityInfo from './commodityInfo/index'
import loadSave from '@/components/LoadSave'
import { useReload } from '@qiyin/hooks'
import {
  afterSubmit,
  useBottomBar,
  useConfig,
  usePageTitle,
  usePinyin
} from '@/hooks'
import { ElButton, ElMessage } from 'element-plus'
import { CODE_ENUM, ROUTE_NAME_ENUM, SETUP_ENUM } from '@/utils/enum'
import to from 'await-to-js'
import { isVNode, onActivated } from 'vue'
import { amountFormatRatio } from '@qiyin/utils'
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
const useSubmit = afterSubmit()
const submitLoading = ref(false)
const submitLoading2 = ref(false)
const form = reactive({
  sellingWareCode: '',
  sellingWareCateCode: '',
  sellingWareDescription: '',
  sellingWareIntroduce: '',
  sellingWareName: '',
  curStatus: 0,
  sortNo: 0,
  isDel: 0,
  updateVersion: 0,
  finishedProductCode: '',
  wareAttrRelList: [],
  productDetailsVo: {},
  sellingWareUrl: '',
  sellingWareMaxNum: 99999999,
  sellingWareMinNum: 0,
  sellingWareSellNum: 0,
  sellingWarePerPrice: 0,
  sellingWareTypeCode: '',
  sellingWareStockNum: 99999999,
  sellingWarePerWeight: '',
  wareVisibleList: [],
  sellingWareCostPrice:0,
  sellingWareBasePrice:0,
  sellingWareExternalLinks:''

})
const props = defineProps({
  showSubmit: {
    type: Boolean,
    default: false
  }
})
const Pagetitle = usePageTitle({
  [ROUTE_NAME_ENUM.COMMODITY_APPEND_ROUTE]: '新增商品',
  [ROUTE_NAME_ENUM.COMMODITY_DETAIL_ROUTE]: '商品详情',
  [ROUTE_NAME_ENUM.COMMODITY_EDIT_ROUTE]: '商品编辑'
})
const emit = defineEmits(['on-submit'])
const firstLetter = usePinyin(toRef(form, 'sellingWareName'))
watch(firstLetter, () => {
  if (
    route.name === ROUTE_NAME_ENUM.COMMODITY_APPEND_ROUTE ||
    props.showSubmit
  ) {
    form.sellingWareCode = firstLetter.value
  }
})

const SETUP_STORAGE_KEY = SETUP_ENUM.SETUP_COMMODITY
if (route.name !== ROUTE_NAME_ENUM.COMMODITY_DETAIL_ROUTE) {
  useBottomBar(
    (h) => {
      return h('div', {}, [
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
                // router.push({ name: ROUTE_NAME_ENUM.COMMODITY_ROUTE })
                useSubmit({ to: ROUTE_NAME_ENUM.COMMODITY_ROUTE })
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
    },
    { id: 'Commodity' }
  )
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
async function save() {
  const valid = await Promise.all([infoformRef.value.valid()])
  if (!valid.every(Boolean)) return
  if (!infoTableRef.value.getForm().finishedProductCode)
    return ElMessage.warning('请选择产品')
  submitLoading.value = false
  const run =
    route.name === ROUTE_NAME_ENUM.COMMODITY_EDIT_ROUTE
      ? SellingAPI.updateSellingWare
      : SellingAPI.saveSellingWare

  const wareAttrRelList = infoTableRef.value
    .getForm()
    .wareAttrRelList.map((item) => {
      return {
        ...item,
        sellingWareCode: 'SW-' + infoformRef.value.getForm().sellingWareCode
      }
    })

  let obj = infoformRef.value.getForm()
  let str = ''
  if (obj.curStatus != 0) {
    console.log(infoformRef.value.curStatus())

    let arr = infoformRef.value.curStatus().filter((i) => i === '商城')
    let arr2 = infoformRef.value.curStatus().filter((i) => i === '小程序')
    let arr3 = infoformRef.value.curStatus().filter((i) => i === '小程序热门')
    let arr4 = infoformRef.value.curStatus().filter((i) => i === '后台')
    if (arr.length) {
      str += '1'
    } else {
      str += '0'
    }
    if (arr2.length) {
      str += '1'
    } else {
      str += '0'
    }
    if (arr3.length) {
      str += '1'
    } else {
      str += '0'
    }
    if (arr4.length) {
      str += '1'
    } else {
      str += '0'
    }
    str = parseInt(str, 2)
  }
  const body = {
    ...infoformRef.value.getForm(),
    ...infoTableRef.value.getForm(),
    sellingWareCode: 'SW-' + infoformRef.value.getForm().sellingWareCode,
    wareAttrRelList,
    sellingWarePerPrice: Math.round(
      infoformRef.value.getForm().sellingWarePerPrice * 100
    ),
    curStatus: obj.curStatus != 0 ? str : 0,
    sellingWareCostPrice: infoformRef.value.getForm().sellingWareCostPrice
      ? infoformRef.value.getForm().sellingWareCostPrice * 100
      : infoformRef.value.getForm().sellingWareCostPrice,
    sellingWareBasePrice: infoformRef.value.getForm().sellingWareBasePrice
      ? infoformRef.value.getForm().sellingWareBasePrice * 100
      : infoformRef.value.getForm().sellingWareBasePrice,
    updateVersion: form.updateVersion
  }
  console.log(body)
  const res = await run(body)
  route.name === ROUTE_NAME_ENUM.COMMODITY_EDIT_ROUTE
    ? ElMessage.success('编辑成功')
    : ElMessage.success('提交成功')
  emit('on-submit')
  return res
}
const { configs, getConfig } = useConfig(1)
async function init() {
  // await getKeyType()
  initLoading.value = true
  await getConfig()
  const setup = localStorage.getItem(SETUP_STORAGE_KEY)
  if (
    route.name !== ROUTE_NAME_ENUM.COMMODITY_EDIT_ROUTE &&
    route.name !== ROUTE_NAME_ENUM.COMMODITY_DETAIL_ROUTE
  ) {
    if (setup) dialogOpen.loadSetupDialog = true
  }
  if (
    route.name === ROUTE_NAME_ENUM.COMMODITY_EDIT_ROUTE ||
    route.query?.sellingWareCode
  ) {
    if (!props.showSubmit) await editInit()
  }
  initLoading.value = false
}

async function editInit() {
  const { data: commodityDetailRes } = await SellingAPI.getSellingWareDetails({
    code: route.query.sellingWareCode
  })

  for (const prop in form) {
    if (prop in commodityDetailRes) form[prop] = commodityDetailRes[prop]
  }
  if (form.curStatus != 0) {
    form.curStatus = decimalToBinary(form.curStatus)
    console.log(form.curStatus)
  }

  form.updateVersion = commodityDetailRes.updateVersion
  form.sellingWarePerPrice = amountFormatRatio(form.sellingWarePerPrice / 100)
  form.sellingWareCostPrice =form.sellingWareCostPrice ? amountFormatRatio(form.sellingWareCostPrice / 100):form.sellingWareCostPrice 
  form.sellingWareBasePrice =form.sellingWareBasePrice ? amountFormatRatio(form.sellingWareBasePrice / 100):form.sellingWareBasePrice 

  // if (route.name === ROUTE_NAME_ENUM.COMMODITY_EDIT_ROUTE) {
  form.sellingWareCode = form.sellingWareCode.slice(3)
  // }
}
function decimalToBinary(decimal) {
  // 将十进制数转换为二进制字符串
  const binaryStr = decimal.toString(2)

  // 补齐为四位
  const paddedBinaryStr = binaryStr.padStart(4, '0')

  return paddedBinaryStr
}
useReload('sellingWareCode', init)

init()
</script>

<style lang="scss" scoped>
.append-header {
  display: flex;
  align-items: center;
  h2 {
    margin-left: 6px;
  }
}
</style>

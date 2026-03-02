<template>
  <div>
    <el-form
      ref="formRef"
      :label-width="110"
      :rules="rules"
      :model="form"
      label-position="right"
    >
      <el-row justify="space-between">
        <el-col :span="10">
          <el-form-item label="名称" prop="sellingWareName">
            <el-input
              ref="formRefName"
              v-model="form.sellingWareName"
              autofocus
              maxlength="28"
              show-word-limit
              :disabled="isReadOnly"
            />
          </el-form-item>
          <el-form-item label="分类" prop="sellingWareCateCode">
            <el-tree-select
              v-model="form.sellingWareCateCode"
              class="w-full"
              :data="categories"
              placeholder="请选择分类"
              check-strictly
              :disabled="isReadOnly"
              :render-after-expand="false"
            />
          </el-form-item>
          <el-form-item
            label="商品主图"
            prop="sellingWareUrl"
            tooltip-effect="dark"
          >
            <uploadImageComp
              download
              class="ml-2 !w-[128px] !h-[128px]"
              :disabled="isReadOnly"
              :modelValue="form.sellingWareUrl"
              remove
              @successUpload="
                (data) => {
                  form.sellingWareUrl = data[0]?.url ? data[0]?.url : ''
                }
              "
            />

            <!-- <el-upload
              :class="isReadOnly ? 'avatar-disable' : 'avatar-uploader'"
              :show-file-list="false"
              :disabled="isReadOnly"
              :http-request="(opts) => uploadImage(opts, false)"
            >
              <img
                v-if="form.sellingWareUrl"
                :src="form.sellingWareUrl"
                class="avatar h-full w-full"
              />
              <el-icon v-else class="avatar-uploader-icon">
                <Plus />
              </el-icon>
            </el-upload> -->
          </el-form-item>
          <el-form-item label="最小购买数量" prop="sellingWareMinNum">
            <el-input
              v-model.number="form.sellingWareMinNum"
              :disabled="isReadOnly"
            />
          </el-form-item>
          <el-form-item label="商品定价" prop="sellingWarePerPrice">
            <el-input
              v-model="form.sellingWarePerPrice"
              :disabled="isReadOnly"
            />
          </el-form-item>
          <el-form-item label="商品起步费" prop="sellingWareBasePrice">
            <el-input
              v-model="form.sellingWareBasePrice"
              :disabled="isReadOnly"
            />
          </el-form-item>
          <el-form-item label="商品库存数量" prop="sellingWareStockNum">
            <el-input
              v-model.number="form.sellingWareStockNum"
              :disabled="isReadOnly"
            />
          </el-form-item>
          <el-form-item label="排序" prop="sortNo">
            <el-input v-model.number="form.sortNo" :disabled="isReadOnly" />
          </el-form-item>
          <el-form-item label="商品可见" >
            <el-checkbox-group v-model="manageCheckList" :disabled="isReadOnly" >
              <el-checkbox v-for="item in manageList" :label="item.visibleName" :value="item.visibleId" />
            </el-checkbox-group>
          </el-form-item>
        </el-col>
        <el-col :span="10">
          <el-form-item label="编码" prop="sellingWareCode">
            <el-input
              v-model="form.sellingWareCode"
              placeholder="输入名称后自动填充"
              maxlength="28"
              show-word-limit
              :disabled="
                (route.name === ROUTE_NAME_ENUM.COMMODITY_EDIT_ROUTE ||
                  isReadOnly) &&
                !props.showSubmit
              "
            >
              <template #prepend> {{ CODE_ENUM.COMMODITY_CODE }}- </template>
            </el-input>
          </el-form-item>
          <el-form-item label="商品类型" prop="sellingWareTypeCode">
            <el-select
              v-model="form.sellingWareTypeCode"
              class="w-full"
              placeholder="请选择类型"
              :disabled="isReadOnly"
            >
              <el-option
                v-for="item in options"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="说明" prop="sellingWareDescription">
            <el-input
              v-model="form.sellingWareDescription"
              :rows="6"
              type="textarea"
              maxlength="100"
              show-word-limit
              :disabled="isReadOnly"
              placeholder="请输入说明"
            />
          </el-form-item>
          <el-form-item label="最大购买数量" prop="sellingWareMaxNum">
            <el-input
              v-model.number="form.sellingWareMaxNum"
              :disabled="isReadOnly"
            />
          </el-form-item>
          <el-form-item label="商品销量" prop="sellingWareSellNum">
            <el-input
              v-model.number="form.sellingWareSellNum"
              :disabled="isReadOnly"
            />
          </el-form-item>
          <el-form-item label="商品重量" prop="sellingWarePerWeight">
            <el-input
              v-model.number="form.sellingWarePerWeight"
              :disabled="isReadOnly"
            />
            
          </el-form-item>
          <el-form-item label="商品成本" prop="sellingWareCostPrice">
            <el-input
              v-model.number="form.sellingWareCostPrice"
              :disabled="isReadOnly"
            />
            
          </el-form-item>
          <el-form-item label="链接" prop="sellingWareExternalLinks">
            <el-input
              v-model.number="form.sellingWareExternalLinks"
              :disabled="isReadOnly"
            />
            
          </el-form-item>
          <el-form-item label="状态" prop="curStatus">
            <el-radio-group
              v-model.number="form.curStatus"
              :disabled="isReadOnly"
              @change="changeRadio"
            >
              <div class="flex items-center">
                <el-radio :label="1" size="large"> 上架 </el-radio>
                <el-checkbox-group
                  v-model="checkList"
                  @change="changecur"
                  v-show="form.curStatus === 1"
                >
                  <div class="mr-2 flex items-center">
                    <el-checkbox label="后台" />
                    <el-checkbox label="商城" />
                    <el-checkbox label="小程序" />
                    <el-checkbox label="小程序热门" />
                  </div>
                </el-checkbox-group>
                <el-radio :label="0" size="large"> 下架 </el-radio>
              </div>
            </el-radio-group>
          </el-form-item>
        
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>
<script setup>
import { ElMessage } from 'element-plus'
// import { SellingAPI } from '@/api/system'
import { UploadAPI } from '@/api/system'
import { GlobalAPI, SellingAPI,WareAPI } from '@api/index'
import { usePinyin } from '@/hooks'
import { CODE_ENUM, ROUTE_NAME_ENUM, SETUP_ENUM } from '@/utils/enum'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { compressImage } from '@qiyin/utils'
import uploadImageComp from '@qiyin/components/imageUpload'

const props = defineProps({
  detail: {
    type: Object,
    default: null
  }
})
const options = ref([])
const route = useRoute()
const formRef = ref(null)
const categories = ref([])
const checkList = ref(['后台', '商城', '小程序', '小程序热门'])
const manageCheckList=ref([])
const manageList=ref([])
const dialogOpen = reactive({
  mutexCraft: false,
  requiredAttribute: false
})
const form = props.detail
  ? props.detail
  : [
      {
        sellingWareCateCode: '',
        sellingWareCode: '',
        sellingWareName: '',
        sellingWareDescription: '',
        sortNo: 0,
        curStatus: 0,
        isDel: 0,
        sellingWareUrl: '',
        sellingWareMaxNum: 9999999999,
        sellingWareMinNum: 0,
        sellingWareSellNum: 0,
        sellingWarePerPrice: 0,
        sellingWareTypeCode: '',
        sellingWareStockNum: 9999999999,
        sellingWarePerWeight: '',
        sellingWareExternalLinks:''
      }
    ]
const rules = reactive({
  sellingWareCode: [
    {
      required: true,
      message: '缺少商品编码',
      trigger: 'blur'
    }
  ],
  sellingWareName: [
    {
      required: true,
      message: '缺少商品名称',
      trigger: 'blur'
    }
  ],
  sellingWareCateCode: [
    {
      required: true,
      message: '缺少商品分类',
      trigger: 'change'
    }
  ],
  sellingWareTypeCode: [
    {
      required: true,
      message: '缺少商品类型',
      trigger: 'blur'
    }
  ],
  sellingWarePerWeight: [
    {
      required: true,
      message: '缺少商品重量',
      trigger: 'change'
    }
  ],
  sellingWareStockNum: [
    {
      required: true,
      message: '缺少商品库存数量',
      trigger: 'blur'
    }
  ],
  sellingWarePerPrice: [
    {
      required: true,
      message: '缺少商品定价',
      trigger: 'blur'
    }
  ],
  sellingWareSellNum: [
    {
      required: true,
      message: '缺少商品销量',
      trigger: 'blur'
    }
  ],
  sellingWareMinNum: [
    {
      required: true,
      message: '缺少最小购买数量',
      trigger: 'blur'
    }
  ],
  sellingWareUrl: [
    {
      required: true,
      message: '缺少商品主图',
      trigger: 'blur'
    }
  ],
  sellingWareMaxNum: [
    {
      required: true,
      message: '缺少最大购买数量',
      trigger: 'blur'
    }
  ],

  curStatus: [
    {
      required: true,
      message: '缺少商品状态',
      trigger: 'blur'
    }
  ],
  sortNo: [
    {
      required: true,
      message: '缺少商品排序',
      trigger: 'blur'
    }
  ]
})

const firstLetter = usePinyin(toRef(form, 'sellingWareName'))
watch(firstLetter, () => {
  if (
    route.name === ROUTE_NAME_ENUM.COMMODITY_APPEND_ROUTE ||
    props.showSubmit
  ) {
    form.sellingWareCode = firstLetter.value
  }
})
const labelValue = ref()
// 表单名称
const formRefName = ref()
const routeName = route.name
onMounted(() => {
  if (props.detail && form.curStatus != 0) {
    console.log(form.curStatus, 1111)

    checkList.value = []
    if (form.curStatus[0] == 1) {
      checkList.value.push('商城')
    }
    if (form.curStatus[1] == 1) {
      checkList.value.push('小程序')
    }

    if (form.curStatus[2] == 1) {
      checkList.value.push('小程序热门')
    }
    if (form.curStatus[3] == 1) {
      checkList.value.push('后台')
    }
    console.log(form.curStatus)
    form.curStatus = 1
  }

  if (routeName === ROUTE_NAME_ENUM.COMMODITY_APPEND_ROUTE) {
    formRefName.value.focus()
  }
})
const SETUP_STORAGE_KEY = SETUP_ENUM.SETUP_COMMODITY
const isReadOnly = computed(
  () => route.name === ROUTE_NAME_ENUM.COMMODITY_DETAIL_ROUTE
)

async function uploadImage(opts, valueUrl) {
  const fileTemp = await compressImage(opts.file, { maxWidth: 1920 })
  var file = new File([fileTemp], opts.file.name, { type: opts.file.type })
  const res = await UploadAPI.upload(file)
  if (res.code === 200) {
    ElMessage.success('上传成功')
    form.sellingWareUrl = res.urls
  }
}

async function init() {
  getCategories()
  getManageList()
  if (route.query.sellingWareCateCode) {
    form.sellingWareCateCode = route.query.sellingWareCateCode
  }

  const setup = localStorage.getItem(SETUP_STORAGE_KEY)
  if (route.name !== ROUTE_NAME_ENUM.COMMODITY_EDIT_ROUTE) {
    if (setup) dialogOpen.loadSetupDialog = true
  }
  if (
    route.name === ROUTE_NAME_ENUM.COMMODITY_EDIT_ROUTE ||
    route.query.sellingWareCode
  ) {
    if (!props.showSubmit) {
      for (const key in form) {
        form[key] = props.detail[key]
      }
      console.log( props.detail,9999)
    }
      manageCheckList.value= props.detail.wareVisibleList
     
  }
}

async function getCategories() {
  const res = await SellingAPI.getCategory()
  const tree = arrayToTree(res.data, 'sellingWareCateCode')
  addPropertyToTree(tree, 'cateName', 'sellingWareCateCode')
  categories.value = tree

  const TypeData = await GlobalAPI.getConfig({ num: 19 })
  options.value = TypeData.data
}
const getManageList=async()=>{
  const res = await  WareAPI.getVisibleWaresPage({
    page: 1,
    pageSize:9999,
    code: '',
    conditions: '',
    visibleName: ''
  })
  if(res.code===200){
  manageList.value = res.data.records
  }
}
defineExpose({
  valid: async () => {
    return formRef.value?.validate()
  },
  getForm: () => ({
    ...form,
    wareVisibleList:manageCheckList.value
  }),
  curStatus: () => {
    return checkList.value
  }
})
const changecur = (val) => {
  checkList.value = val
  if (val.length === 0) {
    form.curStatus = 0
  }
}
const changeRadio = (val) => {
  if (val === 0) {
    checkList.value = []
  } else {
    checkList.value = ['后台', '商城', '小程序', '小程序热门']
  }
}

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
</style>

<template>
  <div class="mx-auto w-9/12">
    <router-link
      :to="{ name: ROUTE_NAME_ENUM.PROCESSCATE_ROUTE }"
      class="my-4 inline-flex items-center hover:text-blue-500 transition-colors"
    >
      <el-icon :size="24" class="mr-2">
        <Back />
      </el-icon>
      <h2 class="my-0">
        {{ title }}
      </h2>
    </router-link>
    <div v-if="initLoading">
      <el-skeleton :rows="17" animated />
    </div>
    <div v-else class="mt-8">
      <el-form
        ref="formRef"
        :label-width="110"
        :rules="rules"
        :model="form"
        label-position="right"
      >
        <div class="grid grid-cols-2 gap-x-20 items-start">
          <el-form-item label="名称" prop="arrangeTypeName">
            <el-input
              ref="formRefName"
              v-model="form.arrangeTypeName"
              autofocus
              :disabled="isDetail"
              maxlength="28"
              show-word-limit
              placeholder="请输入名称"
            />
          </el-form-item>
          <el-form-item label="编码" prop="arrangeTypeCode">
            <el-input
              v-model="form.arrangeTypeCode"
              placeholder="输入名称后自动填充"
              maxlength="28"
              :disabled="isDetail || isEdit"
              show-word-limit
            >
              <template #prepend>
                {{ CODE_ENUM.PROCESSFLOW_TEMPLATE_CODE }}-
              </template>
            </el-input>
          </el-form-item>
          <el-form-item label="类型" prop="limitTableFrom">
            <el-select
              v-model="form.limitTableFrom"
              class="w-full"
              :disabled="isDetail"
              clearable
              @change="handleAttrKeyChange"
            >
              <el-option
                v-for="item in configs"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="关联内容" prop="limitTablePkList">
            <div class="content-wrapper">
              <span v-if="limitTablePkLists.length">
                <el-tag
                  v-for="craft in limitTablePkLists"
                  :key="craft.value"
                  :closable="!isDetail"
                  style="margin-right: 4px"
                  @close="handleCloseMutexCraft(craft)"
                >
                  {{ craft.label }}
                </el-tag>
              </span>
              <span v-else style="margin-right: 4px">
                <el-tag type="info">无关联内容</el-tag>
              </span>
              <el-button
                v-if="!isDetail"
                size="small"
                type="primary"
                @click="addmutexCraft"
              >
                添加
              </el-button>
            </div>
          </el-form-item>
          <el-form-item label="状态" prop="curStatus">
            <el-radio-group
              v-model="form.curStatus"
              :disabled="isDetail"
              style="margin: -4px 20px"
            >
              <el-radio :label="0" size="large"> 启用 </el-radio>
              <el-radio :label="-1" size="large"> 禁用 </el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="排序" prop="sortNo">
            <el-input v-model="form.sortNo" :disabled="isDetail" />
          </el-form-item>
          <el-form-item label="备注" prop="remark">
            <el-input
              v-model="form.remark"
              :disabled="isDetail"
              :rows="4"
              type="textarea"
              maxlength="100"
              show-word-limit
              placeholder="请输入备注，可不填"
            />
          </el-form-item>
        </div>
        <logItem v-if="props.isDetailLog" :code="route.query.arrangeTypeCode" />
      </el-form>
    </div>
    <form-attribute
      v-if="dialogOpen.formAttribute"
      :open="dialogOpen.formAttribute"
      :default-codes="tableTemData"
      title="来源表单-属性"
      @close="dialogOpen.formAttribute = false"
      @add-attribute="handleAddAttributes"
    />
    <limit-num
      :open="dialogOpen.limit"
      title="添加属性"
      @close="dialogOpen.limit = false"
      @add="handleAddAttributes"
    />
    <form-craft
      v-if="dialogOpen.craft"
      :open="dialogOpen.craft"
      :default-codes="limitTablePkLists.map((val) => val.value)"
      @close="dialogOpen.craft = false"
      @add-attribute="handleAddAttributes"
    />
    <form-material
      :open="dialogOpen.material"
      :sku-arr="form.limitTablePkNameList"
      title="来源表单-材质"
      @close="dialogOpen.material = false"
      @add-material="handleAddAttributes"
    />
    <form-product
      v-if="dialogOpen.product"
      :open="dialogOpen.product"
      :default-codes="limitTablePkLists.map((val) => val.value)"
      @close="dialogOpen.product = false"
      @add-attribute="handleAddAttributes"
    />
  </div>
</template>
<script setup lang="jsx">
// import { GlobalAPI, TemplateAPI } from '@/api/system'
import {
  CraftAPI,
  GlobalAPI,
  MaterialAPI,
  ProductAPI,
  TemplateAPI
} from '@api/index'
import formMaterial from '@/components/SubstituteMaterial'
import formCraft from '@/components/FormCraft'
import formProduct from '@/components/FormProduct'
import limitNum from './limitNum.vue'
import formAttribute from '@/components/SelectAttribute'
import { usePinyin, usePageTitle, useConfig, useReload } from '@/hooks'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import { useRequest } from 'vue-request'
import { ElButton, ElMessage } from 'element-plus'
import logItem from '@/components/Log'
import {
  arrayToTree,
  addPropertyToTree,
  noPrefixCode
} from '@/utils/dataProcess'
import { afterSubmit, useBottomBar } from '@/hooks'

const props = defineProps({
  detail: {
    type: Object,
    default: null
  },
  isDetailLog: {
    type: Boolean,
    default: false
  }
})

const title = usePageTitle({
  [ROUTE_NAME_ENUM.PROCESSCATE_EDIT_ROUTE]: '加工类型编辑',
  [ROUTE_NAME_ENUM.PROCESSCATE_DETAIL_ROUTE]: '加工类型详情',
  [ROUTE_NAME_ENUM.PROCESSCATE_APPEND_ROUTE]: '新增加工类型'
})

const spuVoList = ref([])
const limitTablePkLists = ref([])
const router = useRouter()
const route = useRoute()
const isEdit = computed(
  () => route.name === ROUTE_NAME_ENUM.PROCESSCATE_EDIT_ROUTE
)
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.PROCESSCATE_DETAIL_ROUTE
)

const { loading, run, data, error } = useRequest(
  isEdit.value ? TemplateAPI.updateType : TemplateAPI.saveType
)

useBottomBar((h) => {
  return (
    <div>
      {!isDetail.value && (
        <ElButton
          type="primary"
          loading={loading.value}
          onClick={() => submit()}
        >
          提交
        </ElButton>
      )}
    </div>
  )
})

const useSubmit = afterSubmit()

const initLoading = ref(true)
const categories = ref([])
const selection = ref([])
const formRef = ref(null)
const tableRef = ref(null)
const formRefName = ref(null)

const form = reactive({
  arrangeTypeCode: '',
  arrangeTypeName: '',
  limitTableFrom: '',
  limitTablePkList: '',
  remark: '',
  sortNo: 0,
  curStatus: 0,
  isDel: 0,
  updateVersion: 0
})

const rules = reactive({
  arrangeTypeName: [
    {
      required: true,
      message: '缺少加工类型名称',
      trigger: 'blur'
    }
  ],
  arrangeTypeCode: [
    {
      required: true,
      message: '缺少加工类型编码',
      trigger: 'blur'
    }
  ],
  sortNo: [
    {
      required: true,
      message: '缺少加工排序',
      trigger: 'blur'
    }
  ],
  limitTableFrom: [
    {
      required: true,
      message: '缺少加工关联类型',
      trigger: 'blur'
    }
  ],
  curStatus: [
    {
      required: true,
      message: '缺少加工类型状态',
      trigger: 'change'
    }
  ],
  remark: [
    {
      message: '缺少加工类型备注',
      trigger: 'blur'
    }
  ]
})
const dialogOpen = reactive({
  material: false,
  limit: false,
  workshop: false,
  product: false,
  craft: false
})
const arr = ref(null)
const spuArr = ref([])
const { mapping, configs, getConfig } = useConfig(13)

useReload('arrangeTypeCode', init)

function addmutexCraft() {
  const departments = [
    {
      value: 'GC-TT-SKU',
      label: 'material'
    },
    {
      value: 'GC-TT-COUNT',
      label: 'limit'
    },
    {
      value: 'GC-TT-PROD',
      label: 'product'
    },
    {
      value: 'GC-TT-CRAFT',
      label: 'craft'
    }
  ]
  if (!form.limitTableFrom) return ElMessage.warning('请先选择类型')
  arr.value = departments.filter(
    (val) => val.value === form.limitTableFrom
  )[0].label
  // if (form.limitTableFrom === 'GC-TT-SKU') {
  //   updateSpuVoList()
  // }
  dialogOpen[arr.value] = true
}

const firstLetter = usePinyin(toRef(form, 'arrangeTypeName'))
watch(firstLetter, () => {
  if (!isEdit.value) {
    form.arrangeTypeCode = firstLetter.value
    formRef.value?.validateField(['arrangeTypeCode'])
  }
})
async function submit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  const body = {
    ...form,
    arrangeTypeCode:
      CODE_ENUM.PROCESSFLOW_TEMPLATE_CODE + '-' + form.arrangeTypeCode,
    limitTablePkList: limitTablePkLists.value.length
      ? limitTablePkLists.value.map((val) => val.value).join(',')
      : ''
  }
  const res = await run(body)
  if (error.value) return
  ElMessage.success('提交成功')
  useSubmit({ to: ROUTE_NAME_ENUM.PROCESSCATE_ROUTE })
}

// async function updateSpuVoList() {
//   const allcode = limitTablePkLists.value.map((item) => item.value)

//   // 空数组调用getSpuBySku后台500报错,所以判断后赋值
//   if (allcode.length) {
//     const res = await MaterialAPI.getSpuBySku(allcode)
//     spuVoList.value = res.data
//   } else {
//     spuVoList.value = []
//   }
// }

async function handleAttrKeyChange(value) {
  limitTablePkLists.value = []
  form.limitTablePkNameList = []
  // 表格值便更换需要更新spu
  // updateSpuVoList()
}
function putValue(data, code, name) {
  const table = []
  for (const item of data) {
    const valueIndex = limitTablePkLists.value.findIndex(
      (i) => i.value === item[code]
    )
    if (valueIndex > -1) continue
    table.push({
      tem: true,
      label: item[name],
      value: item[code]
    })
  }
  limitTablePkLists.value.push(...table)
}
function handleAddAttributes(data) {
  if (arr.value === 'material') {
    const emitData = []
    for (const item of data) {
      for (const i of item.selectSkus) {
        const target = item.selectSkus.find(
          (j) => j.originMaterialSkuCode === i.originMaterialSkuCode
        )
        if (target) {
          emitData.push({
            tem: true,
            label: target.materialSkuName,
            value: target.originMaterialSkuCode,
            spu: target.materialSpuCode,
            sortNo: 1
          })
        }
      }
    }
    const table = emitData
    limitTablePkLists.value = []
    limitTablePkLists.value.push(...table)
    form.limitTablePkNameList = data
  } else if (arr.value === 'attribute') {
    putValue(data, 'attrCode', 'attrName')
  } else if (arr.value === 'product') {
    putValue(data, 'finishedProductCode', 'finishedProductName')
  } else if (arr.value === 'craft') {
    putValue(data, 'effectCraftCode', 'effectCraftName')
  } else {
    const labelIndex = limitTablePkLists.value.findIndex(
      (i) => i.label === data.label
    )
    if (labelIndex > -1) return ElMessage.error('重复的显示值')
    const valueIndex = limitTablePkLists.value.findIndex(
      (i) => i.value === data.value
    )
    if (valueIndex > -1) return ElMessage.error('重复的出参值')
    limitTablePkLists.value.push({
      tem: true,
      label: data.value,
      value: data.value
    })
    limitTablePkLists.value.push({
      tem: true,
      label: data.label,
      value: data.label
    })
  }
  dialogOpen[arr.value] = false
}
function handleCloseMutexCraft(craft) {
  limitTablePkLists.value = limitTablePkLists.value.filter(
    (i) => i.value !== craft.value
  )
}

async function mapLimit(list, selectList) {
  const limit = list.split(',')
  const table = []
  if (limit[0].startsWith(CODE_ENUM.PRODUCT_CODE)) {
    // const selection = limit.map((val) => {
    //   return new Promise((resolve) => {
    //     ProductAPI.getProductDetails({
    //       code: val
    //     }).then((res) => resolve(res.data))
    //   })
    // })
    // const res = await Promise.all(selection)
    for (const item of selectList) {
      const valueIndex = limitTablePkLists.value.findIndex(
        (i) => i.value === item.finishedProductCode
      )
      if (valueIndex > -1) continue
      table.push({
        tem: true,
        label: item.finishedProductName,
        value: item.finishedProductCode,
        sortNo: 1
      })
    }
    limitTablePkLists.value.push(...table)
  } else if (limit[0].startsWith(CODE_ENUM.CRAFT_CODE)) {
    const selection = limit.map((val) => {
      return new Promise((resolve) => {
        CraftAPI.craftDetails({
          code: val
        }).then((res) => resolve(res.data))
      })
    })
    const res = await Promise.all(selection)
    for (const item of res) {
      const valueIndex = limitTablePkLists.value.findIndex(
        (i) => i.value === item.finishedProductCode
      )
      if (valueIndex > -1) continue
      table.push({
        tem: true,
        label: item.effectCraftName,
        value: item.effectCraftCode,
        sortNo: 1
      })
    }
    limitTablePkLists.value.push(...table)
  } else if (limit[0].startsWith(CODE_ENUM.SKU_CODE)) {
    // const selection = limit.map((val) => {
    //   return new Promise((resolve) => {
    //     MaterialAPI.getSpuBySku([val]).then((res) => resolve(res.data))
    //   })
    // })
    // const res = await Promise.all(selection)
    selectList.forEach((val) => {
      val.selectSkus.forEach((item) => {
        limitTablePkLists.value.push({
          label: item.materialSkuName,
          value: item.originMaterialSkuCode
        })
      })
    })
  } else {
    limit.map((val) => {
      limitTablePkLists.value.push({
        label: val,
        value: val
      })
    })
  }
}

async function init() {
  initLoading.value = true
  limitTablePkLists.value = []
  await getConfig()
  const { data: categoryRes } = await TemplateAPI.getCategory()
  const tree = arrayToTree(categoryRes, 'cateArrangeCode')
  addPropertyToTree(tree, 'arrangeCateName', 'cateArrangeCode')
  categories.value = tree
  if (isEdit.value || isDetail.value) {
    if (!route.query.arrangeTypeCode) return ElMessage.error('未找到加工code')
    const res = await TemplateAPI.getTypeDetails({
      code: route.query.arrangeTypeCode
    })
    const target = res.data
    res.data.arrangeTypeCode = res.data.arrangeTypeCode.split(
      CODE_ENUM.PROCESSFLOW_TEMPLATE_CODE + '-'
    )[1]
    if (res.data.limitTablePkList !== '') {
      mapLimit(res.data.limitTablePkList, res.data.limitTablePkNameList)
    }
    if (!target) return ElMessage.error('未找到对应加工')
    Object.assign(form, res.data)
  }
  initLoading.value = false
}

init()
</script>
<style>
.multi-default {
  border: 1px solid #cccccc;
  padding: 4px 12px;
  border-radius: 4px;
  width: 100%;
  min-height: 32px;
}
.append-header {
  display: flex;
  align-items: center;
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

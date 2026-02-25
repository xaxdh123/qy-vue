<template>
  <div class="app-container">
    <el-row justify="center"
      ><el-col :span="24">
        <el-form ref="formRef" :label-width="100" :rules="rules" :model="form">
          <el-row>
            <el-col :span="10">
              <el-form-item label="名称" prop="strategyName">
                <el-input
                  ref="formRefName"
                  v-model="form.strategyName"
                  :disabled="onlyready"
                  autofocus
                  maxlength="28"
                  show-word-limit
                  @input="capitalize"
                />
              </el-form-item>
              <el-form-item
                label="报价显示名"
                prop="strategyDisplayName"
                height="100px"
              >
                <el-input
                  v-model="form.strategyDisplayName"
                  :disabled="onlyready"
                  autofocus
                  maxlength="28"
                  show-word-limit
                />
              </el-form-item>
              <el-form-item label="分类" prop="strategyCateCode">
                <el-tree-select
                  v-model="form.strategyCateCode"
                  class="w-full"
                  :data="cate"
                  clearable
                  placeholder="请选择分类"
                  check-strictly
                  :disabled="onlyready"
                  :render-after-expand="false"
                />
              </el-form-item>
              <el-form-item label="排序" prop="sortNo">
                <el-input v-model="form.sortNo" :disabled="onlyready" />
              </el-form-item>
              <el-form-item label="类型" prop="strategyResultType">
                <el-select
                  v-model="form.strategyResultType"
                  class="w-full"
                  placeholder="请选择类型"
                  :disabled="onlyready"
                >
                  <el-option
                    v-for="item in typeList"
                    :key="item.globalKey"
                    :label="item.globalValue"
                    :value="item.globalKey"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="最大拼数" prop="strategySpellNum">
                <el-input
                  v-model="form.strategySpellNum"
                  :disabled="form.strategyResultType === 'GC_RULE_ADD'"
                />
              </el-form-item>
            </el-col>
            <el-col :span="4"></el-col>
            <el-col :span="10">
              <el-form-item label="编码" prop="strategyCode">
                <el-input
                  v-model="form.strategyCode"
                  :disabled="onlyCode"
                  placeholder="输入名称后自动填充"
                  maxlength="28"
                  show-word-limit
                >
                  <template #prepend> AS- </template>
                </el-input>
              </el-form-item>

              <el-form-item label="说明" prop="strategyDescription">
                <el-input
                  v-model="form.strategyDescription"
                  :disabled="onlyready"
                  type="textarea"
                />
              </el-form-item>
              <el-form-item label="是否启用" prop="curStatus">
                <el-radio-group v-model="form.curStatus" :disabled="onlyready">
                  <el-radio :label="0" size="large" v-model="enable">
                    启用
                  </el-radio>
                  <el-radio :label="-1" size="large"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item>
                <el-button
                  @click="productFlag = true"
                  type="primary"
                  :disabled="onlyready"
                  >选择产品加载</el-button
                >
                <el-button
                  @click="dialogFlag = true"
                  type="primary"
                  :disabled="onlyready"
                  >选择策略加载</el-button
                >
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-col></el-row
    >
    <el-row
      justify="space-between"
      style="margin-top: 20px; width: 100%; margin-bottom: 20px"
    >
      <el-col style="margin-left: 40px" :span="4"><h3>材质公式:</h3></el-col>

      <el-col :span="18"
        ><div class="flex justify-end">
          <el-button
            type="primary"
            @click="dialogOpen = true"
            :disabled="onlyready"
            >选择属性</el-button
          >
          <el-button
            type="primary"
            @click="defaultMaterialFormula"
            :disabled="formulaTableData.length === 0"
            >加载默认公式</el-button
          >
          <el-button type="primary" @click="getMaterial" :disabled="onlyready"
            >选择材质</el-button
          >
          <el-button type="danger" @click="delList" :disabled="onlyready"
            >批量删除</el-button
          >
        </div></el-col
      >
    </el-row>

    <el-table
      ref="multipleTableRef"
      :data="formulaTableData"
      style="width: 100%"
      @selection-change="handleSelectionChange"
      :disabled="onlyready"
      border="1px solid #333"
    >
      <el-table-column type="selection" width="55" :selectable="only" />
      <el-table-column
        label="材质编码"
        align="center"
        property="originMaterialSpuCode"
      >
      </el-table-column>
      <el-table-column
        property="materialSpuName"
        label="材质名称"
        align="center"
      />
      <el-table-column property="formulaCode" label="公式编码" align="center" />
      <el-table-column property="formulaName" label="公式名称" align="center" />
      <el-table-column align="center" label="操作" show-overflow-tooltip>
        <template #default="scope">
          <span
            :class="{
              compile: true,
              button: true
            }"
            @click="openEdit(scope.row)"
            >选择公式</span
          >
          <span
            :class="{
              compile: true,
              button: true
            }"
            @click="copyFormlua(scope.row, scope.$index, 'material')"
            >同上</span
          ><span class="price button" @click="testValue(scope.row)">测价</span
          ><span
            :class="{
              dele: true,
              button: !onlyready,
              forbid: onlyready
            }"
            @click="delMaterial(scope.row)"
            >删除</span
          >
        </template></el-table-column
      >
    </el-table>

    <el-row
      style="margin-top: 20px; width: 100%; margin-bottom: 20px"
      justify="space-between"
    >
      <el-col style="margin-left: 40px" :span="4"><h3>工艺公式:</h3></el-col>

      <el-col :span="18"
        ><div class="flex justify-end">
          <el-button
            type="primary"
            @click="defaultCraftFormula"
            :disabled="craftTableData.length === 0"
            >加载默认公式</el-button
          >
          <el-button
            type="primary"
            @click="craftDialogFlag = true"
            :disabled="onlyready"
            >选择工艺</el-button
          >
          <el-button type="danger" @click="craftDelList" :disabled="onlyready"
            >批量删除</el-button
          >
        </div></el-col
      >
    </el-row>
    <el-row>
      <el-table
        ref="multipleTableRef"
        :data="craftTableData"
        style="width: 100%"
        @selection-change="handleSelectionChange1"
        :disabled="onlyready"
        border="1px solid #333"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column
          label="工艺编码"
          align="center"
          property="effectCraftCode"
        >
        </el-table-column>
        <el-table-column
          property="effectCraftName"
          label="工艺名称"
          align="center"
        />
        <el-table-column
          property="formulaCode"
          label="公式编码"
          align="center"
        />
        <el-table-column
          property="formulaName"
          label="公式名称"
          align="center"
        />
        <el-table-column label="操作" align="center" show-overflow-tooltip>
          <template #default="scope">
            <span
              :class="{
                compile: true,
                button: true
              }"
              @click="openEdit(scope.row)"
              >选择公式</span
            >
            <span
              :class="{
                compile: true,
                button: true
              }"
              @click="copyFormlua(scope.row, scope.$index, 'craft')"
              >同上</span
            ><span class="price button" @click="testValue(scope.row)"
              >测价</span
            >
            <span
              :class="{
                dele: true,
                button: true
              }"
              @click="delCraft(scope.row)"
              >删除</span
            >
          </template></el-table-column
        >
      </el-table>
    </el-row>

    <el-row justify="center" style="margin-top: 50px">
      <el-button
        @click="addStrategy"
        type="primary"
        class="submitd"
        v-loading="submitLoading"
        >提交</el-button
      ></el-row
    >

    <SelectRadioFormula
      v-if="formulaFlag"
      :open="formulaFlag"
      @close="formulaFlag = false"
      @save="saveFormula"
      :defaultCodes="row.formulaCode ? [row.formulaCode] : []"
    ></SelectRadioFormula>
    <Dialog
      v-if="craftDialogFlag"
      :open="craftDialogFlag"
      :category="TechnologyAPI.getCategory"
      :categoryFormatter="['cateName', 'cateCraftCode']"
      :query="TechnologyAPI.getCraftList"
      :tagName="'effectCraftName'"
      :mainKey="'effectCraftCode'"
      :title="'选择工艺'"
      @close="craftDialogFlag = false"
      @submit="craftLoad"
      :selected="craftTableData"
      :selection="'multi'"
    >
      <template v-slot:cols>
        <el-table-column label="编码" property="effectCraftCode" align="center">
        </el-table-column>
        <el-table-column
          property="effectCraftName"
          label="名称"
          align="center"
        /> </template
    ></Dialog>
    <SelectMaterial
      v-if="materialFlag"
      :open="materialFlag"
      :defaultData="formulaTableData"
      @close="materialFlag = false"
      @save="saveMaterial"
    />
    <SelectRadioStrategy
      v-if="dialogFlag"
      :open="dialogFlag"
      @close="dialogFlag = false"
      @save="getVariable"
    ></SelectRadioStrategy>
    <SelectRadioProduct
      v-if="productFlag"
      :open="productFlag"
      @close="productFlag = false"
      @save="saveProduct"
    />
    <SelectRadioFormula
      v-if="dialog"
      :open="dialog"
      @close="dialog = false"
      @save="saveDialog"
    ></SelectRadioFormula>
    <Select
      v-if="dialogOpen"
      :open="dialogOpen"
      @close="dialogOpen = false"
      @save="saveAttribute"
    />
  </div>
</template>
<script setup name="StrategyList">
import AbstractCategoryAPI from '@/api/__generated__/AbstractCategory'
import AbstractStrategyAPI from '@/api/__generated__/AbstractStrategy'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import Dialog from '@qiyin/components/Dialog'
import SelectRadioProduct from '@/components/selectRadioProduct'
import GlobalAPI from '@/api/__generated__/Global'
import { customPinyin, pinyin } from 'pinyin-pro'
import TechnologyAPI from '@/api/__generated__/Technology'
import SelectRadioStrategy from '@/components/selectRadioStrategy'
import { ref, reactive, onMounted, defineEmits, defineProps } from 'vue'
import FormulaCombinationCategoryAPI from '@/api/__generated__/FormulaCombinationCategory'
import { ElButton, ElMessage } from 'element-plus'
import SelectRadioFormula from '@/components/SelectRadioFormula/index.vue'
import ProductAPI from '@/api/__generated__/Product'
import SelectMaterial from '@/components/SelectMaterial'
import Select from './select.vue'
const { getCombinationCategoryList } = FormulaCombinationCategoryAPI
const { getGlobalList } = GlobalAPI
const { getCategoryList } = AbstractCategoryAPI
// const { getCombinationById } = FormulaTogetherAPI
const { saveStrategy, getStrategy, defaultCraftLoading, defaultMateLoading } =
  AbstractStrategyAPI

const form = reactive({
  strategyCode: '',
  strategyName: '',
  strategyCateCode: 'SC-WFL',
  strategyDescription: '',
  strategyDisplayName: '',
  strategyResultType: '',
  curStatus: 0,
  sortNo: 1,
  isDel: 0,
  updateVersion: 0,
  formulaRelList: [],
  strategyValueList: [],
  strategyVariableRelList: [],
  strategySpellNum: 0
})

const submitLoading = ref(false)
const props = defineProps({
  defaultData: {
    type: Object,
    default: {}
  },
  selectCraft: {
    type: Array,
    default: []
  },
  selectMaterial: {
    type: Array,
    default: []
  },
  originStrategy: {
    type: Object,
    default: null
  },
  product: {
    type: Object,
    default: null
  }
})
const rules = reactive({
  strategyName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  strategyCateCode: [
    {
      required: true,
      message: '缺少分类',
      trigger: 'blur'
    }
  ],
  strategyCode: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ],
  strategyResultType: [
    {
      required: true,
      message: '缺少类型',
      trigger: 'blur'
    }
  ]
})
const emit = defineEmits()
const cate = ref([])
const typeList = ref([])
const formulaFlag = ref(false)
const materialFlag = ref(false)
const formulaTableData = ref([])
const formulaSelect = ref([])
const craftTableData = ref([])
const craftSelect = ref([])
const onlyready = ref(false)
const globalCate = ref([])
const cateList = ref([])
const row = ref()
const dialogFlag = ref(false)
const formRef = ref(null)
const onlyCode = ref(false)
const craftDialogFlag = ref(false)
const productFlag = ref(false)
const dialog = ref(false)
const dialogType = ref('')
const dialogOpen = ref(false)
//材质公式
const handleSelectionChange = (val) => {
  formulaSelect.value = val
}
const delList = () => {
  formulaSelect.value.map((item) => {
    formulaTableData.value = formulaTableData.value.filter(
      (i) => i.originMaterialSpuCode !== item.originMaterialSpuCode
    )
  })
}
const getFormylaCate = async () => {
  const { data } = await getCombinationCategoryList()
  cateList.value = data
}
getFormylaCate()
const getGlobalCate = async () => {
  const { data } = await getGlobalList([10])
  globalCate.value = data
}
getGlobalCate()
onMounted(async () => {
  craftTableData.value = JSON.parse(JSON.stringify(props.selectCraft))
  formulaTableData.value = JSON.parse(JSON.stringify(props.selectMaterial))

  if (props.defaultData.craft) {
    craftTableData.value = JSON.parse(JSON.stringify(props.defaultData.craft))
  }
  if (props.defaultData.material) {
    formulaTableData.value = JSON.parse(
      JSON.stringify(props.defaultData.material)
    )
  }
})

//工艺公式
const handleSelectionChange1 = (val) => {
  craftSelect.value = val
}
const craftDelList = () => {
  craftSelect.value.map((item) => {
    craftTableData.value = craftTableData.value.filter(
      (i) => i.effectCraftCode !== item.effectCraftCode
    )
  })
}

const defaultCraftFormula = async () => {
  if (craftTableData.value.length) {
    let arr = []
    let arr2 = []
    craftTableData.value.map((item) => {
      arr.push(item.effectCraftCode)
    })
    const { data } = await defaultCraftLoading(arr)
    data.map((item) => {
      let obj = {
        effectCraftCode: item.mateOrCraftCode,
        effectCraftName: item.keyName,
        formulaCode: item.formulaCode,
        formulaName: item.valueName
      }
      arr2.push(obj)
    })
    craftTableData.value = arr2
  }
}
const defaultMaterialFormula = async () => {
  let arr = []
  let arr2 = []
  if (formulaTableData.value.length) {
    formulaTableData.value.map((item) => {
      arr.push(item.originMaterialSpuCode)
    })
    const { data } = await defaultMateLoading(arr)
    data.map((item) => {
      let obj = {
        originMaterialSpuCode: item.mateOrCraftCode,
        materialSpuName: item.keyName,
        formulaCode: item.formulaCode,
        formulaName: item.valueName
      }
      arr2.push(obj)
    })
    formulaTableData.value = arr2
  }
}
const only = () => {
  return !onlyready.value
}
//部件策略

const getList = (data) => {
  if (data.length > 0) {
    formulaTableData.value = []
    craftTableData.value = []
    data.map((item) => {
      if (item.valueKeyType == 'GC_SFROM_MK') {
        let obj = {
          formulaCode: item.formulaCode,
          formulaName: item.valueName,
          originMaterialSpuCode: item.mateOrCraftCode,
          materialSpuName: item.keyName
        }
        formulaTableData.value.push(obj)
      } else if (item.valueKeyType == 'GC_SFROM_CRAFT') {
        let obj = {
          formulaCode: item.formulaCode,
          formulaName: item.valueName,
          effectCraftCode: item.mateOrCraftCode,
          effectCraftName: item.keyName
        }
        craftTableData.value.push(obj)
      }
    })
  } else {
    formulaTableData.value = []
    craftTableData.value = []
  }
}
const testValue = (val) => {
  if (val.formulaCode) {
    window.open(
      `/quotation/formulaStrategy/formula/formulaValuation?code=${val.formulaCode}`
    )
  } else {
    ElMessage.error('请选择公式')
  }
}

const getVariable = async (selection) => {
  dialogFlag.value = false
  const { data } = await getStrategy({ code: selection[0].strategyCode })
  getList(data.strategyValueList)
}

const getMaterial = () => {
  materialFlag.value = true
}
const saveMaterial = (row) => {
  formulaTableData.value = compareArrays(
    row,
    formulaTableData.value,
    'originMaterialSpuCode'
  )
  materialFlag.value = false
}

const openEdit = (val) => {
  row.value = val
  formulaFlag.value = true
}

const saveFormula = (selection) => {
  if (selection.length) {
    row.value.formulaName = selection[0].formulaName
    row.value.formulaCode = selection[0].formulaCode
  } else {
    delete row.value.formulaCode
    delete row.value.formulaName
    delete row.value.formula
  }

  formulaFlag.value = false
}

const capitalize = (val) => {
  let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')

  form.strategyCode = pinyin(code, {
    toneType: 'none'
  })
    .replace(/\s/g, '')
    .toUpperCase()
}
const craftLoad = ({ selection }) => {
  craftTableData.value = compareArrays(
    selection,
    craftTableData.value,
    'effectCraftCode'
  )

  craftDialogFlag.value = false
}

const delMaterial = (row) => {
  if (onlyready.value) {
  } else {
    formulaTableData.value.map((item, index) => {
      if (item.originMaterialSpuCode == row.originMaterialSpuCode) {
        formulaTableData.value.splice(index, 1)
      }
    })
  }
}
const delCraft = (row) => {
  if (onlyready.value) {
  } else {
    craftTableData.value.map((item, index) => {
      if (item.effectCraftCode == row.effectCraftCode) {
        craftTableData.value.splice(index, 1)
      }
    })
  }
}

const processingData = () => {
  let arr = []
  formulaTableData.value.map((item) => {
    let data = {
      strategyCode: 'AS-' + form.strategyCode,
      formulaCode: item.formulaCode,
      valueKeyType: globalCate.value[0].globalKey,
      valueName: item.formulaName,
      mateOrCraftCode: item.originMaterialSpuCode,
      keyName: item.materialSpuName
    }
    arr.push(data)
  })

  craftTableData.value.map((item) => {
    let data = {
      strategyCode: 'AS-' + form.strategyCode,
      formulaCode: item.formulaCode,
      valueKeyType: globalCate.value[1].globalKey,
      valueName: item.formulaName,
      keyName: item.effectCraftName,
      mateOrCraftCode: item.effectCraftCode
    }
    arr.push(data)
  })
  return arr
}
//获取类型数据
const getType = async () => {
  const { data } = await getGlobalList([2])
  typeList.value = data
  if (props.product) {
    form.strategyResultType = typeList.value[1].globalKey
  }
}

const addStrategy = async () => {
  const valid = await formRef.value.validate()
  if (!valid) return false
  submitLoading.value = true
  if (form.strategyResultType === 'GC_RULE_ADD') {
    form.strategySpellNum = 0
  }
  const body = {
    ...form,
    strategyCode: form.strategyCode.includes('AS-')
      ? form.strategyCode
      : 'AS-' + form.strategyCode
  }

  body.strategyValueList = processingData()
  try {
    const data = await saveStrategy(body)
    if (data.code === 200) {
      ElMessage.success('提交成功')
      emit('close', body)
    }
    submitLoading.value = false
  } catch (e) {
    submitLoading.value = false
  }
}
const init = async () => {
  const res = await getCategoryList()
  const tree = arrayToTree(res.data, 'strategyCateCode')
  addPropertyToTree(tree, 'cateName', 'strategyCateCode')
  cate.value = tree

  if (props.product) {
    form.strategyName = props.product.finishedProductName + '策略'
    capitalize(form.strategyName)
  }
}

const saveProduct = async (selection) => {
  if (selection.length) {
    const res = await ProductAPI.getProductDetails({
      code: selection[0].finishedProductCode
    })
    let arr = []
    res.data.craftAttrList?.map((item) => {
      item.craftVoList.map((item2) => {
        arr.push(item2)
      })
    })
    craftTableData.value = arr
    arr = []

    res.data.materialAttrList?.map((item) => {
      item.spuVoList.map((item2) => {
        arr.push(item2)
      })
    })
    formulaTableData.value = arr
  }

  productFlag.value = false
}
function compareArrays(arr1, arr2, keyCode) {
  const codeMap = {}
  const result = []

  // 遍历第一个数组，将每个项的 code 作为键，项本身作为值存储在 codeMap 中
  for (const item of arr1) {
    codeMap[item[keyCode]] = item
  }

  // 遍历第二个数组
  for (const item of arr2) {
    if (codeMap[item[keyCode]]) {
      // 如果存在于 codeMap 中，说明两个数组都有这个 code，将它从 codeMap 中移除并添加到结果数组中
      result.push(item)
      delete codeMap[item[keyCode]]
    }
  }

  // 将剩余在 codeMap 中的项，即只存在于第一个数组中的项，添加到结果数组中
  for (const code in codeMap) {
    result.push(codeMap[code])
  }

  return result
}
const copyFormlua = (row, i, type) => {
  if (i === 0) return
  if (type === 'craft') {
    craftTableData.value[i].formulaCode =
      craftTableData.value[i - 1].formulaCode
    craftTableData.value[i].formulaName =
      craftTableData.value[i - 1].formulaName
  } else {
    formulaTableData.value[i].formulaCode =
      formulaTableData.value[i - 1].formulaCode

    formulaTableData.value[i].formulaName =
      formulaTableData.value[i - 1].formulaName
  }
}
const openDialog = (type) => {
  dialogType.value = type
  dialog.value = true
}
const saveDialog = (val) => {
  if (dialogType.value === 'material') {
    formulaTableData.value.map((item) => {
      if (val.length) {
        item.formulaCode = val[0].formulaCode
        item.formulaName = val[0].formulaName
      } else {
        delete item.formulaCode
        delete item.formulaName
      }
    })
  } else {
    craftTableData.value.map((item) => {
      if (val.length) {
        item.formulaCode = val[0].formulaCode
        item.formulaName = val[0].formulaName
      } else {
        delete item.formulaCode
        delete item.formulaName
      }
    })
  }
  dialog.value = false
}
function mergeAndDeduplicate(arr1, arr2) {
  const mergedArray = [...arr1, ...arr2]

  const deduplicatedArray = mergedArray.reduce((acc, current) => {
    const existingItem = acc.find(
      (item) => item.originMaterialSpuCode === current.originMaterialSpuCode
    )
    if (!existingItem) {
      acc.push(current)
    }
    return acc
  }, [])

  return deduplicatedArray
}
const saveAttribute = (val) => {
  formulaTableData.value = mergeAndDeduplicate(formulaTableData.value, val)

  dialogOpen.value = false
}
init()
getType()
</script>
<style scoped lang="scss">
.compile {
  margin-right: 10px;
  color: #165dff;
}
.price {
  margin-right: 10px;
  color: #165dff;
}
.dele {
  display: inline-block;
  width: 30px;
  height: 20px;

  color: red;
}
:deep(.el-table--fit) {
  width: 60%;
  margin: 0 auto;
}
.dialogTable {
  width: 100%;
  margin-top: 20px;
}
.submit {
  width: 100%;
  position: fixed;
  bottom: 10px;
  left: 230px;
}
.button {
  cursor: pointer;
}
.forbid {
  cursor: not-allowed;
}
.submitd {
  width: 375px;
}
</style>

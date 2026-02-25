<template>
  <div ref="easyQuoteRef">
    <h2>工艺</h2>
    <el-form inline class="mt-5">
      <el-form-item>
        <el-input
          v-model="queryForm.conditions"
          clearable
          placeholder="编码/名称"
          @keydown.enter.prevent="getNewPage({ page: 1 })"
          @clear="getNewPage({ page: 1 })"
          tree-props
        />
      </el-form-item>
      <el-form-item label="分类">
        <el-tree-select
          v-model="queryForm.category"
          class="w-full"
          clearable
          :data="categories"
          placeholder="请选择分类"
          :render-after-expand="false"
          @change="handleConditionChange"
          check-strictly
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="getNewPage({ page: 1 })"> 查询 </el-button>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="funSynRegister()" v-loading="loading">
          更新缓存
        </el-button>
      </el-form-item>
    </el-form>
    <div>
      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="tableData"
        row-key="effectCraftCode"
        border
        style="width: 100%"
        @selection-change="handleSelect"
        @expand-change="expandChange"
        :expand-row-keys="expands"
        @row-click="rowClick"
        :row-class-name="rowClassName"
      >
        <el-table-column type="selection" reserve-selection width="40" />
        <!-- <el-table-column type="expand" label="展开" width="55"> -->
        <el-table-column type="expand" width="40">
          <template #default="{ row }">
            <el-table
              ref="table2Ref"
              v-loading="loading"
              :data="row.craftToFormVO"
              @row-click="rowClick2"
              border
              row-key="id"
              style="width: 100%"
            >
              <el-table-column
                prop="attrLimitDisplayValue"
                label="出参值"
                show-overflow-tooltip
                align="center"
              />
              <el-table-column
                prop="attrLimitDevelopValue"
                label="入参值"
                show-overflow-tooltip
                align="center"
              />
              <el-table-column
                prop="formName"
                label="关联表单"
                show-overflow-tooltip
                align="center"
              />
              <craftCols />
            </el-table>
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          label="编码"
          property="effectCraftCode"
          width="150"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <span
              :class="{ detail: row.formRelVO != null }"
              @click="detail(row)"
              v-hasPermi="['quotation:form:detail']"
            >
              {{ row.effectCraftCode }}
            </span></template
          >
        </el-table-column>
        <el-table-column
          prop="effectCraftName"
          label="名称"
          show-overflow-tooltip
          align="center"
        />
        <el-table-column
          align="center"
          label="合版是否独立报价"
          width="100"
          show-overflow-tooltip
        >
          <template #default="{ row }"
            ><span v-if="row.formulaRelTogether == null">否</span
            ><span v-else>{{
              row.formulaRelTogether.quoteAlone == 0 ? '是' : '否'
            }}</span></template
          >
        </el-table-column>
        <el-table-column
          align="center"
          label="报价是否显示工艺"
          width="100"
          show-overflow-tooltip
        >
          <template #default="{ row }"
            ><span v-if="row.formulaRelTogether == null">否</span
            ><span v-else>{{
              row.formulaRelTogether.quoteIsShow == 0 ? '否' : '是'
            }}</span></template
          >
        </el-table-column>
        <el-table-column
          align="center"
          label="工艺属性信息是否显示"
          width="100"
          show-overflow-tooltip
        >
          <template #default="{ row }"
            ><span v-if="row.formulaRelTogether == null">否</span
            ><span v-else>{{
              row.formulaRelTogether.quoteAttrIsShow ? '是' : '否'
            }}</span></template
          >
        </el-table-column>
        <el-table-column
          align="center"
          label="是否显示工艺金额"
          width="100"
          show-overflow-tooltip
        >
          <template #default="{ row }"
            ><span v-if="row.formulaRelTogether == null">否</span
            ><span v-else>{{
              row.formulaRelTogether.quoteCraftIsShow ? '是' : '否'
            }}</span></template
          >
        </el-table-column>

        <el-table-column
          align="center"
          label="关联公式"
          property="formulaRelTogether.formulaName"
          show-overflow-tooltip
        />
        <el-table-column
          align="center"
          label="关联表单"
          property="formRelVO.formName"
          show-overflow-tooltip
        />

        <cols />
      </el-table>
      <pagination
        v-show="total > 0"
        v-model:page="queryForm.page"
        v-model:limit="queryForm.pageSize"
        :total="total"
        @pagination="getNewPage"
      />
    </div>
    <SKUList
      class="pb-[30px]"
      :craft_pf_code="code"
      :titleCode="titleCode"
      :titleName="titleName"
      key="craft"
    />
    <Form
      v-if="formFlag"
      :open="formFlag"
      @close="formFlag = false"
      @save="saveForm"
      selection="single"
      :defaultCodes="craft.formRelVO ? [craft.formRelVO] : []"
    ></Form>

    <qy-dialog
      :layout="false"
      v-if="formulaFlag"
      v-model="formulaFlag"
      title="选中关联公式"
      @closed="close"
      @opened="open"
      draggable
      align-center
      append-to-body
      width="1200px"
    >
      <div>
        <span>选择关联公式</span>
        <div v-if="selectionFormula.length" class="tag-wrapper">
          <draggable
            v-model="selectionFormula"
            item-key="formulaCode"
            class="cursor-move"
            @start="drag = true"
            @end="drag = false"
          >
            <template #item="{ element }">
              <el-tag
                closable
                style="margin-right: 6px"
                @close="handleCloseTag(element)"
              >
                {{ element.formulaName }}
              </el-tag>
            </template>
          </draggable>
        </div>
        <div class="tag-wrapper" v-else>无</div>

        <div class="flex flex-wrap pt-3 gap-x-3">
          <div class="independent">
            合版是否独立报价：
            <el-select v-model="independent" class="alone" size="default">
              <el-option v-for="item in Combined" :label="item" :value="item" />
            </el-select>
          </div>
          <div class="independent mr-3">
            报价是否显示工艺：
            <el-select v-model="reveal" size="default" style="width: 100px">
              <el-option
                v-for="item in craftReveal"
                :label="item.label"
                :value="item.key"
              />
            </el-select>
          </div>
          <div class="independent mr-3">
            工艺属性信息是否显示：
            <el-select v-model="attr" size="default" style="width: 100px">
              <el-option
                v-for="item in craftReveal"
                :label="item.label"
                :value="item.key"
              />
            </el-select>
          </div>
          <div class="independent mr-3">
            是否显示工艺金额：
            <el-select
              v-model="quoteCraftIsShow"
              size="default"
              style="width: 100px"
            >
              <el-option
                v-for="item in craftReveal"
                :label="item.label"
                :value="item.key"
              />
            </el-select>
          </div>
        </div>
      </div>
      <el-row style="margin-bottom: 10px" justify="space-between">
        <el-col :span="24"
          ><div class="grid-content ep-bg-purple-dark" />
          <span class="span">分类：</span>
          <el-tree-select
            v-model="listFormula.category"
            :data="formulaCateList"
            clearable
            placeholder="请选择分类"
            check-strictly
            :render-after-expand="false"
            @change="getFormulaList"
            style="margin-right: 10px"
          />
          <span class="span">搜索：</span>
          <el-input
            class="input"
            v-model="listFormula.conditions"
            placeholder="名称/编码"
            size="small"
            clearable
            @clear="getFormulaList"
            @keydown.enter="getFormulaList"
          />

          <el-button
            type="primary"
            size="default"
            @click="getFormulaList"
            class="search"
            >查询
          </el-button>
        </el-col>
      </el-row>
      <el-row>
        <el-table
          ref="formulaMultipleTableRef"
          :data="formula.tableData"
          style="width: 100%"
          max-height="400px"
          highlight-current-row
          border
          @current-change="selectData"
        >
          <el-table-column align="center" label="编码" property="formulaCode" />

          <el-table-column align="center" label="名称" property="formulaName" />

          <el-table-column
            align="center"
            label="详细说明"
            property="formulaDescription"
          />

          <el-table-column align="center" label="操作" show-overflow-tooltip>
            <template #default="scope"
              ><span class="btn" @click="compile(scope.row)"
                >编辑</span
              ></template
            >
          </el-table-column>
        </el-table></el-row
      >
      <pagination
        v-show="formula.total > 0"
        v-model:page="listFormula.page"
        v-model:limit="listFormula.pageSize"
        :total="formula.total"
        @pagination="changePage"
      />
      <el-row justify="end" style="margin-top: 30px">
        <el-button type="primary" @click="saveFormula">确定</el-button>
        <el-button @click="close">取消</el-button>
      </el-row>
    </qy-dialog>
    <SelectForm
      v-if="transferDialogOpen"
      :open="transferDialogOpen"
      @close="transferDialogOpen = false"
      @save="saveTable2Data"
      :selection="'single'"
      :defaultCodes="table2Data"
    ></SelectForm>
  </div>
</template>
<!-- technology/saveFormRelByAtt -->
<script setup>
import { nextTick, onMounted, ref } from 'vue'
import {
  TechnologyAPI,
  FormulaTogetherAPI,
  FormulaCombinationCategoryAPI,
  RefreshCacheAPI
} from '@api/index'
import draggable from 'vuedraggable'
import to from 'await-to-js'
import { useHeight, useCol } from '@qiyin/hooks'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import Form from '@/components/SelectForm'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import SelectForm from '@/components/SelectForm/index.vue'
import SKUList from '../skuList/index.vue'
const { getCraftList, getCategory, formulaRel, saveFormRel } = TechnologyAPI
const { getCombinationCategoryList } = FormulaCombinationCategoryAPI
const { getCombinationPage } = FormulaTogetherAPI

const loading = ref(false)
const tableRef = ref(null)
const tableData = ref([])
const total = ref(0)
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  category: [],
  conditions: ''
})
const selection = ref([])
const expands = ref([])
const expandsRowData = ref()
const editExpandsRowIndex = ref()
const categories = ref([])
const categoryValue = ref([])
const easyQuoteRef = ref()
const listFormula = reactive({
  page: 1,
  pageSize: 10,
  conditions: '',
  code: '',
  category: [],
  type: '',
  required: '',
  togetherType: '',
  orgCode: ''
})
const formula = reactive({
  tableData: [],
  total: 0
})
const Combined = ref(['是', '否'])
const craftReveal = ref([
  { label: '否', key: 0 },
  { label: '是', key: 1 }
])
const reveal = ref(0)
const quoteCraftIsShow = ref(0)
const independent = ref('否')
const attr = ref(0)

const selectionTable = ref([])
const router = useRouter()
const craft = ref()
const formFlag = ref(false)
const row = ref([])
const formulaFlag = ref(false)
const formulaCateList = ref([])
const formulaMultipleTableRef = ref()
const selectionFormula = ref([])
const addFlag = ref(false)
const titleCode = ref('')
const titleName = ref('')
const code = ref('')
const transferDialogOpen = ref(false)
const table2Data = ref([])
provide('parentNode', easyQuoteRef)
const saveTable2Data = async (selection) => {
  // 关闭对话框
  transferDialogOpen.value = false

  if (!selection || selection[0]?.formDescription === undefined) {
    ElMessage.warning('无修改')
    editExpandsRowIndex.value = null
    return
  }

  // 直接更新对应的项
  const selectedItem = selection[0]
  console.log('selectedItem: ', selectedItem)

  const expandsRowDataCopy = JSON.parse(JSON.stringify(expandsRowData.value))

  expandsRowDataCopy.forEach((item) => {
    if (item.id === editExpandsRowIndex.value) {
      item.formName = selectedItem.formName
      item.formCode = selectedItem.formCode
    }
  })

  // 筛选并提取所需字段
  const body = expandsRowDataCopy.map((item) => ({
    effectCraftCode: item.effectCraftCode,
    attrCode: item.attrCode,
    attrLimitDevelopValue: item.attrLimitDevelopValue,
    formCode: item.formCode
  }))

  const [err, res] = await to(TechnologyAPI.saveFormRelByAttr(body))

  if (!err) {
    ElMessage.success('修改成功')
    getData()
  } else {
    ElMessage.error('修改失败')
  }

  editExpandsRowIndex.value = null
}

const getCategoryData = async () => {
  const [err, res] = await to(TechnologyAPI.getCategory())
  if (!err) {
    const tree = arrayToTree(res.data, 'cateCraftCode')
    addPropertyToTree(tree, 'cateName', 'cateCraftCode')
    categories.value = tree

    console.log('categories.value: ', categories.value)
  }
}

async function handleConditionChange() {
  // 启动加载状态，获取数据
  loading.value = true
  let arr = []
  if (queryForm.category && queryForm.category.length) {
    let data = findItemByCode1(categories.value, queryForm.category)

    const temparr = []
    arr = await getCateAttrCode([data])
    function getCateAttrCode(arr) {
      for (let j = 0; j < arr.length; j++) {
        if (arr[j].cateCraftCode) {
          temparr.push(arr[j].cateCraftCode) // 添加hidden
        }
        if (arr[j].children) {
          getCateAttrCode(arr[j].children)
        }
      }

      return temparr
    }
    function findItemByCode1(arr, code) {
      for (const item of arr) {
        if (item.cateCraftCode === code) {
          return item
        }

        if (item.children && item.children.length > 0) {
          const found = findItemByCode1(item.children, code)
          if (found) {
            return found
          }
        }
      }

      return null
    }
  }

  categoryValue.value = arr
  queryForm.page = 1
  await getData()
  loading.value = false
}

const edit = (row) => {
  router.push({
    name: 'CompileCraft',
    query: {
      title: '编辑工艺参数',
      code: row.effectCraftCode
    }
  })
}

const openFormula = (val) => {
  formulaFlag.value = true
  row.value = val
  if (val.formulaRelTogether) {
    if (val.formulaRelTogether.quoteAlone == 1) {
      independent.value = '否'
    } else {
      independent.value = '是'
    }
  }
  reveal.value = val.formulaRelTogether.quoteIsShow
  attr.value =
    val.formulaRelTogether?.quoteAttrIsShow === 0
      ? val.formulaRelTogether.quoteAttrIsShow
      : 1
  quoteCraftIsShow.value = val.formulaRelTogether?.quoteCraftIsShow ?? 0
}

const openForm = (row) => {
  formFlag.value = true
  craft.value = row
}

const detail = (row) => {
  if (row.formRelVO) {
    router.push({
      path: '/formulaStrategy/form/detailsform',
      query: {
        code: row.formRelVO.formCode
      }
    })
  }
}

const selectData = (row) => {
  if (row) {
    selectionFormula.value = [row]
    console.log(selectionFormula.value)
  }
}
const close = () => {
  selectionFormula.value = []
  formulaMultipleTableRef.value.clearSelection()
  formulaFlag.value = false
  listFormula.conditions = ''
  listFormula.category = []
}
const open = () => {
  if (row.value.formulaRelTogether) {
    selectionFormula.value[0] = row.value.formulaRelTogether
  }
  getFormulaCate()
  getFormulaList()
}
const compile = (row) => {
  window.open(
    `/quotation/formulaStrategy/formula/Editformula?code=${row.formulaCode}&title=编辑公式`
  )
}

const saveFormula = async () => {
  formulaFlag.value = false
  listFormula.conditions = ''
  listFormula.category = []
  if (selectionFormula.value.length) {
    let alone = 0
    if (independent.value == '否') {
      alone = 1
    }
    let obj = {
      effectCraftCode: row.value.effectCraftCode,
      formulaCode: selectionFormula.value[0].formulaCode,
      quoteAlone: alone,
      quoteIsShow: reveal.value,
      quoteAttrIsShow: attr.value,
      quoteCraftIsShow: quoteCraftIsShow.value
    }
    const data = await formulaRel(obj)
    ElMessage({
      message: '关联公式成功',
      type: 'success'
    })
  } else {
    let alone = 0
    if (independent.value == '否') {
      alone = 1
    }
    let obj = {
      effectCraftCode: row.value.effectCraftCode,
      formulaCode: null,
      quoteAlone: alone,
      quoteIsShow: reveal.value,
      quoteAttrIsShow: attr.value,
      quoteCraftIsShow: quoteCraftIsShow.value
    }

    const data = await formulaRel(obj)
    ElMessage({
      message: '取消关联公式成功',
      type: 'success'
    })
  }
  getData()
}

const getFormulaCate = async () => {
  const { data } = await getCombinationCategoryList()
  const tree = arrayToTree(data, 'cateCode')
  addPropertyToTree(tree, 'cateName', 'cateCode')
  formulaCateList.value = tree
}
getFormulaCate()
const getFormulaList = async () => {
  let arr = []
  if (listFormula.category.length) {
    let data = findItemByCode(formulaCateList.value, listFormula.category)

    const temparr = []
    arr = await getCateAttrCode([data])
    function getCateAttrCode(arr) {
      for (let j = 0; j < arr.length; j++) {
        if (arr[j].cateCode) {
          temparr.push(arr[j].cateCode) // 添加hidden
        }
        if (arr[j].children) {
          getCateAttrCode(arr[j].children)
        }
      }

      return temparr
    }
  }

  let body = {
    ...listFormula,
    category: arr
  }
  const { data } = await getCombinationPage(body)
  formula.tableData = data.records
  formula.total = data.total

  if (selectionFormula.value.length > 0) {
    formula.tableData.map((item) => {
      if (item.formulaCode == selectionFormula.value[0].formulaCode) {
        nextTick(() => {
          formulaMultipleTableRef.value.setCurrentRow(item)
        })
      }
    })
  }
}

function findItemByCode(arr, code) {
  for (const item of arr) {
    if (item.cateCode === code) {
      return item
    }

    if (item.children && item.children.length > 0) {
      const found = findItemByCode(item.children, code)
      if (found) {
        return found
      }
    }
  }

  return null
}

const changePage = () => {
  getFormulaList()
}
const handleCloseTag = (element) => {
  selectionFormula.value = []
  formulaMultipleTableRef.value.setCurrentRow()
}

const saveForm = async (selection) => {
  formFlag.value = false
  let obj = {}
  if (selection.length) {
    obj = {
      effectCraftCode: craft.value.effectCraftCode,
      attrCode: '',
      attrLimitDevelopValue: '',
      formCode: selection[0].formCode
    }
    const data = await saveFormRel(obj)
    getData()
    ElMessage({
      message: '关联表单成功',
      type: 'success'
    })
  } else {
    obj = {
      effectCraftCode: craft.value.effectCraftCode,
      attrCode: '',
      attrLimitDevelopValue: '',
      formCode: null
    }
    const data = await saveFormRel(obj)
    getData()
    ElMessage({
      message: '取消关联表单成功',
      type: 'success'
    })
  }
}

const emit = defineEmits(['sendCraftSKUAttr'])

const getData = async () => {
  loading.value = true
  const queryFormCopy = JSON.parse(JSON.stringify(queryForm))
  queryFormCopy.category = categoryValue.value
  const body = {
    code: '',
    type: '',
    required: '',
    togetherType: '',
    orgCode: '',
    productCodes: [],
    ...queryFormCopy
  }
  const [err, res] = await to(TechnologyAPI.getCraftList(body))
  if (!err) {
    // console.log(res)
    tableData.value = res.data.records
    total.value = res.data.total

    // 使用 for...of 循环来处理异步操作
    for (let item of tableData.value) {
      let craftToFormBody = {
        code: item.effectCraftCode
      }
      const [err, res] = await to(
        TechnologyAPI.getCraftToFormRel(craftToFormBody)
      )
      if (!err) {
        const list = res.data
        item.craftToFormVO = list
      } else {
        // 处理获取 formRelVO 的错误
        console.error('获取 formRelVO 失败', err)
      }
    }
    if (expands.value && expands.value.length > 0) {
      const [err, res] = await to(
        TechnologyAPI.getCraftToFormRel({
          code: expands.value[0]
        })
      )
      expandsRowData.value = res.data
    }
    loading.value = false
  } else {
    ElMessage.error('获取材质表失败', err)
    loading.value = false
  }
}

const { cols } = useCol(
  [
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['quotation:craft:edit'],
          label: '编辑参数',
          function({ row }) {
            edit(row)
          }
        },

        {
          permission: ['quotation:craft:relevanceFormula'],
          label: '关联公式',
          function({ row }) {
            openFormula(row)
          }
        },
        {
          permission: ['quotation:craft:relevanceForm'],
          label: '关联表单',
          function({ row }) {
            openForm(row)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationCrafts'
  }
)
const { cols: craftCols } = useCol(
  [
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['quotation:form:edit'],
          label: '编辑表单',
          function({ row, col }) {
            router.push({
              name: 'Editform',
              query: { code: row.formCode }
            })
          }
        },
        {
          permission: ['quotation:craft:relevanceForm'],
          label: '关联表单',
          function({ row, col }) {
            transferDialogOpen.value = true
            table2Data.value = [row]
            editExpandsRowIndex.value = row.id
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'editCraftDevelopValues'
  }
)
const expandChange = (row, expandedRows) => {
  if (expandedRows.length) {
    expands.value = []
    if (row) {
      expands.value.push(row.effectCraftCode)
      expandsRowData.value = row.craftToFormVO
    }
  } else {
    expands.value = []
  }
  console.log('expands.value: ', expands.value)

  if (!row.craftToFormVO) {
    tableRef.value.toggleRowExpansion(row, false)
  }
}

const rowClassName = ({ row, rowIndex }) => {
  if (row.craftToFormVO && row.craftToFormVO.length > 0) {
    return ''
  } else {
    return 'row-expand-cover'
  }
}

const getNewPage = async (pagination) => {
  loading.value = true
  queryForm.page = pagination?.page || queryForm.page
  const queryFormCopy = JSON.parse(JSON.stringify(queryForm))
  queryFormCopy.category = categoryValue.value
  const body = {
    ...queryFormCopy
  }

  const [err, res] = await to(TechnologyAPI.getCraftList(body))

  if (!err) {
    // console.log(res)
    let records = res.data.records
    total.value = res.data.total

    // 使用 for...of 循环来处理异步操作
    for (let item of records) {
      let craftToFormBody = {
        code: item.effectCraftCode
      }
      const [err, res] = await to(
        TechnologyAPI.getCraftToFormRel(craftToFormBody)
      )
      if (!err) {
        const list = res.data
        item.craftToFormVO = list
      } else {
        // 处理获取 formRelVO 的错误
        ElMessage.error('工艺 出/入 参失败', err)
      }
    }

    tableData.value = records
    loading.value = false
  } else {
    ElMessage.error('获取材质表失败', err)
    loading.value = false
  }
}

const handleSelect = (val) => {
  selectionTable.value = val
}

const rowClick = (row) => {
  if (row.formRelVO) {
    code.value = row.formRelVO.formCode
    titleCode.value = row.effectCraftCode
    titleName.value = row.effectCraftName
  } else {
    code.value = ''
    titleCode.value = row.effectCraftCode
    titleName.value = row.effectCraftName
  }

  selectionTable.value = [row]
}

const rowClick2 = (row) => {
  if (row?.formCode) {
    code.value = row.formCode
    titleName.value = row.formName
  }
  // if (row.formRelVO) {
  //   code.value = row.formRelVO.formCode
  //   titleCode.value = row.effectCraftCode
  //   titleName.value = row.effectCraftName
  // } else {
  //   code.value = ''
  //   titleCode.value = row.effectCraftCode
  //   titleName.value = row.effectCraftName
  // }
  // selectionTable.value = [row]
}

const funSynRegister = async () => {
  loading.value = true

  const arr = selectionTable.value
    .map((i) => i.formRelVO?.formCode)
    .filter(Boolean)

  try {
    const res = await RefreshCacheAPI.formSynRegister(arr)
    loading.value = false
    ElMessage({
      message: '更新缓存成功',
      type: 'success'
    })
  } catch (e) {
    loading.value = false
  }
}

onMounted(async () => {
  getData()
  await nextTick(() => {
    selectionTable.value = []
  })
  getCategoryData()
})
</script>

<style scoped lang="scss">
.more {
  background: #000;
}
// ::v-deep
//   .row-expand-cover
//   .el-table__expand-column
//   .cell
//   .el-table__expand-icon {
//   display: none;
// }
.input {
  width: 200px;
  margin-right: 10px;
}
:deep(.checkbox) {
  .el-checkbox {
    display: none;
  }
}
.el-input {
  width: 200px;
  height: 32px;
}
.el-select {
  width: 200px;
}
.btn {
  cursor: pointer;
  margin-right: 5px;
  color: #165dff;
}
.tag-wrapper {
  display: inline-block;
  margin-left: 20px;
}
.independent {
  display: inline-block;
  float: right;
}

.alone {
  width: 70px;
}
.el-tag {
  cursor: pointer;
}
.span {
  line-height: 48px;
}
.selected-attrs {
  height: 44px;
}
.detail {
  cursor: pointer;
  text-decoration: underline #165dff 1px;
  color: #165dff;
}
.el-main {
  padding: 0;
  padding-left: 10px;
}
.app-container {
  padding: 0;
}
.right {
  float: right;
  margin-top: 8px;
}
</style>

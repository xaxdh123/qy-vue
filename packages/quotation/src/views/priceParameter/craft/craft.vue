<template>
  <div>
    <ListTable
      :get-api="getCategory"
      :keyCode="'effectCraftCode'"
      :keyCateCode="'cateCraftCode'"
      :tableApi="getCraftList"
      title="工艺列表"
      :prefix="'CC'"
      ref="tableRef"
      :flag="false"
      ><template #cols="{ getData }">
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
          align="center"
          label="名称"
          property="effectCraftName"
          width="200"
          show-overflow-tooltip
        ></el-table-column>
        <el-table-column
          align="center"
          label="分类名称"
          property="craftCateName"
          width="200"
          show-overflow-tooltip
        ></el-table-column>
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
          label="关联表单"
          property="formRelVO.formName"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <el-button
              link
              type="primary"
              @click="
                () => {
                  router.push(
                    `/formulaStrategy/form/editform?code=${row.formRelVO?.formCode}`
                  )
                }
              "
            >
              {{ row.formRelVO?.formName }}
            </el-button>
          </template>
        </el-table-column>

        <el-table-column
          align="center"
          label="关联公式"
          property="formulaRelTogether.formulaName"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <el-button
              link
              type="primary"
              @click="
                () => {
                  router.push(
                    `/formulaStrategy/formula/editFormula?code=${row.formulaRelTogether?.formulaCode}&title=编辑公式`
                  )
                }
              "
            >
              {{ row.formulaRelTogether?.formulaName }}
            </el-button>
          </template>
        </el-table-column>

        <cols /> </template
    ></ListTable>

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
            >查询</el-button
          >
          <el-button
            type="primary"
            size="default"
            @click="openAdd"
            class="right"
            >新增</el-button
          ></el-col
        >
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

    <el-dialog
      v-if="addFlag"
      v-model="addFlag"
      @close="addFlag = false"
      width="1100px"
      title="新增公式"
      draggable
      align-center
      z-index="2000"
      :append-to-body="true"
      ><Addformula
        v-if="addFlag"
        @close="
          () => {
            addFlag = false
            getFormulaList()
          }
        "
      ></Addformula
    ></el-dialog>

    <Form
      v-if="formFlag"
      :open="formFlag"
      @close="formFlag = false"
      @save="saveForm"
      selection="single"
      :defaultCodes="craft.formRelVO ? [craft.formRelVO] : []"
    ></Form>
  </div>
</template>
<script setup name="Craft">
import { ref, reactive, onMounted, watch, nextTick } from 'vue'
import TechnologyAPI from '@/api/__generated__/Technology'
import { useRouter } from 'vue-router'
import FormulaTogetherAPI from '@/api/__generated__/FormulaTogether'
import FormulaCombinationCategoryAPI from '@/api/__generated__/FormulaCombinationCategory'
import Form from '@/components/SelectForm'
import draggable from 'vuedraggable'
import ListTable from '@/components/ListTable'
import Addformula from '@/components/AddFormula/addformula.vue'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { ElMessage } from 'element-plus'
import { useHeight, useCol } from '@qiyin/hooks'
const { getCraftList, getCategory, formulaRel, saveFormRel } = TechnologyAPI
const { getCombinationCategoryList } = FormulaCombinationCategoryAPI
const { getCombinationPage } = FormulaTogetherAPI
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
const router = useRouter()
const craft = ref()
const formFlag = ref(false)
const row = ref([])
const formulaFlag = ref(false)
const formulaCateList = ref([])
const formulaMultipleTableRef = ref()
const selectionFormula = ref([])
const addFlag = ref(false)
const attr = ref(0)
const page = ref(1)
const tableRef = ref(null)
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

const edit = (row) => {
  router.push({
    path: 'compileCraft',
    query: {
      title: '编辑工艺参数',
      code: row.effectCraftCode
    }
  })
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
  if (row.value.formulaRelTogether.formulaCode) {
    selectionFormula.value[0] = row.value.formulaRelTogether
  }

  getFormulaCate()
  getFormulaList()
}
const compile = (row) => {
  window.open(
    `/quotation/formulaStrategy/formula/editFormula?code=${row.formulaCode}&title=编辑公式`
  )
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
    id: 'foundationMaterials'
  }
)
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
  tableRef.value.init()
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
    tableRef.value.init()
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
    tableRef.value.init()
    ElMessage({
      message: '取消关联表单成功',
      type: 'success'
    })
  }
}
const openAdd = () => {
  addFlag.value = true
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
</script>
<style scoped lang="scss">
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
// .independent {
//   display: inline-block;
//   float: right;
// }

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

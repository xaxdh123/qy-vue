<template>
  <div class="app-container">
    <el-row justify="center">
      <el-col :span="18">
        <div class="append-header">
          <router-link
            to="expansionModeList"
            style="display: flex"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              {{
                route.name === 'ExpansionModeAppend'
                  ? '新增展开方式'
                  : route.name === 'ExpansionModeEdit'
                  ? '编辑展开方式'
                  : '详情展开方式'
              }}
            </h2>
          </router-link>
        </div>

        <el-form
          ref="formRef"
          :label-width="70"
          :rules="rules"
          :model="selectform"
          label-position="right"
        >
          <el-row justify="space-between">
            <el-col :span="10">
              <el-form-item label="名称" prop="expansionName">
                <el-input
                  v-model="selectform.expansionName"
                  :disabled="onlyready"
                  autofocus
                  maxlength="28"
                  show-word-limit
                  @input="capitalize"
                />
              </el-form-item>
              <el-form-item label="分类" prop="expansionCateCode">
                <el-tree-select
                  v-model="selectform.expansionCateCode"
                  class="w-full"
                  :data="categories"
                  clearable
                  placeholder="请选择分类"
                  check-strictly
                  :disabled="onlyready"
                  :render-after-expand="false"
                />
              </el-form-item>
              <el-form-item label="排序" prop="sortNo">
                <el-input v-model="selectform.sortNo" :disabled="onlyready" />
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="编码" prop="expansionCode">
                <el-input
                  v-model="selectform.expansionCode"
                  :disabled="onlyready || route.name == 'ExpansionModeEdit'"
                  placeholder="输入名称后自动填充"
                  maxlength="28"
                  show-word-limit
                >
                  <template #prepend> PE- </template>
                </el-input>
              </el-form-item>
              <el-form-item label="说明" prop="expansionDescription">
                <el-input
                  v-model="selectform.expansionDescription"
                  :disabled="onlyready"
                  type="textarea"
                  maxlength="100"
                />
              </el-form-item>
              <el-form-item label="状态" prop="curStatus">
                <el-radio-group
                  v-model="selectform.curStatus"
                  :disabled="onlyready"
                >
                  <el-radio :label="0" size="large"> 启用 </el-radio>
                  <el-radio :label="-1" size="large"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-col>
    </el-row>
    <ElRow justify="center">
      <el-col :span="18">
        <div class="flex justify-between mb-2 items-center">
          <div class="text-gray-700 text-sm">分部件公式</div>
          <div v-if="!onlyready">
            <el-button size="small" type="primary" @click="handleOpen">
              新增
            </el-button>
            <el-button size="small" type="danger" @click="deleteList">
              批量删除
            </el-button>
          </div>
        </div>
        <el-table
          ref="tableRef"
          :data="tableData"
          row-key="expansionFormulaCode"
          border
          size="small"
          max-height="160"
          style="width: 100%"
        >
          <el-table-column type="selection" width="35" />
          <el-table-column
            prop="expansionFormulaCode"
            label="编码"
            show-overflow-tooltip
            width="140"
          >
          </el-table-column>
          <el-table-column
            prop="expansionFormulaName"
            label="名称"
            show-overflow-tooltip
            width="140"
          />
          <el-table-column
            prop="sortNo"
            label="排序"
            show-overflow-tooltip
            width="80"
          >
            <template #default="{ row }">
              <el-input
                v-if="row.isEdit"
                v-model="row.sortNo"
                size="small"
                type="number"
              />
              <span v-else>{{ row.sortNo }}</span>
            </template>
          </el-table-column>

          <!-- <el-table-column
            prop="expansionFormulaCateName"
            label="分类"
            show-overflow-tooltip
          /> -->
          <el-table-column
            prop="lengthFormulaName"
            label="长公式"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div class="flex flex-col items-start justify-start">
                <div>
                  <el-tag
                    disable-transitions
                    size="small"
                    v-if="row.lengthFormulaRelVO?.formulaCode"
                    :closable="row.isEdit"
                    @close="handleTagClose(row, 'length')"
                  >
                    {{ row.lengthFormulaRelVO?.formulaName }}
                  </el-tag>
                </div>
                <qySelectAdd
                  v-if="row.isEdit"
                  v-model="row.lengthFormulaRelVO"
                  placeholder="请输入..."
                  size="small"
                  class="flex flex-grow"
                  :multi="qySelectFormulaObj.multi"
                  :dialog-cols="qySelectFormulaObj.cols"
                  :dialogTitle="qySelectFormulaObj.title"
                  :query-method="qySelectFormulaObj.query"
                  :select-name="qySelectFormulaObj.tagName"
                  :select-value="qySelectFormulaObj.mainKey"
                  :category-method="qySelectFormulaObj.category"
                  :category-name="qySelectFormulaObj.categoryName"
                  :category-value="qySelectFormulaObj.categoryValue"
                  :append-dialog="qySelectFormulaObj.appendDialog"
                  :childKey="qySelectFormulaObj.childKey"
                  :childName="qySelectFormulaObj.childName"
                  :childValue="qySelectFormulaObj.childValue"
                  :parent-selectable="qySelectFormulaObj.parentSelectable"
                  @open-dialog="qySelectFormulaObj.dialogOpen = true"
                  @change="(val) => handleChange(row, val, 'length')"
                  @confirm-dialog="
                    (val) => handleConfirmDialog(row, val, 'length')
                  "
                >
                  <template #btnText>选择</template>
                  <template #appendDialog="{ state, getData }">
                    <el-dialog
                      v-model="state.dialogOpen"
                      @close="state.dialogOpen = false"
                      width="1000px"
                      :title="qySelectFormulaObj.appendDialogTitle"
                      :append-to-body="true"
                      draggable
                      align-center
                      :z-index="2000"
                    >
                      <component
                        :is="qySelectFormulaObj.appendComponent"
                        v-if="state.dialogOpen"
                        @close="
                          (val) => {
                            state.dialogOpen = false
                            getData()
                          }
                        "
                      />
                    </el-dialog>
                  </template>
                </qySelectAdd>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="widthFormulaName"
            label="宽公式"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div class="flex flex-col items-start justify-start">
                <div>
                  <el-tag
                    disable-transitions
                    size="small"
                    v-if="row.widthFormulaRelVO?.formulaCode"
                    :closable="row.isEdit"
                    @close="handleTagClose(row, 'width')"
                  >
                    {{ row.widthFormulaRelVO?.formulaName }}
                  </el-tag>
                </div>
                <qySelectAdd
                  v-if="row.isEdit"
                  v-model="row.widthFormulaRelVO"
                  placeholder="请输入..."
                  size="small"
                  class="flex flex-grow"
                  :multi="qySelectFormulaObj.multi"
                  :dialog-cols="qySelectFormulaObj.cols"
                  :dialogTitle="qySelectFormulaObj.title"
                  :query-method="qySelectFormulaObj.query"
                  :select-name="qySelectFormulaObj.tagName"
                  :select-value="qySelectFormulaObj.mainKey"
                  :category-method="qySelectFormulaObj.category"
                  :category-name="qySelectFormulaObj.categoryName"
                  :category-value="qySelectFormulaObj.categoryValue"
                  :append-dialog="qySelectFormulaObj.appendDialog"
                  :childKey="qySelectFormulaObj.childKey"
                  :childName="qySelectFormulaObj.childName"
                  :childValue="qySelectFormulaObj.childValue"
                  :parent-selectable="qySelectFormulaObj.parentSelectable"
                  @open-dialog="qySelectFormulaObj.dialogOpen = true"
                  @change="(val) => handleChange(row, val, 'width')"
                  @confirm-dialog="
                    (val) => handleConfirmDialog(row, val, 'width')
                  "
                >
                  <template #btnText>选择</template>
                  <template #appendDialog="{ state, getData }">
                    <el-dialog
                      v-model="state.dialogOpen"
                      @close="state.dialogOpen = false"
                      width="1000px"
                      :title="qySelectFormulaObj.appendDialogTitle"
                      :append-to-body="true"
                      draggable
                      align-center
                      :z-index="2000"
                    >
                      <component
                        :is="qySelectFormulaObj.appendComponent"
                        v-if="state.dialogOpen"
                        @close="
                          (val) => {
                            state.dialogOpen = false
                            getData()
                          }
                        "
                      />
                    </el-dialog>
                  </template>
                </qySelectAdd>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="knifeLineFormulaName"
            label="刀线"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div class="flex flex-col items-start justify-start">
                <div>
                  <el-tag
                    disable-transitions
                    size="small"
                    v-if="row.knifeLineFormulaRelVO?.formulaCode"
                    :closable="row.isEdit"
                    @close="handleTagClose(row, 'knifeLine')"
                  >
                    {{ row.knifeLineFormulaRelVO?.formulaName }}
                  </el-tag>
                </div>
                <qySelectAdd
                  v-if="row.isEdit"
                  v-model="row.knifeLineFormulaRelVO"
                  placeholder="请输入..."
                  size="small"
                  class="flex flex-grow"
                  :multi="qySelectFormulaObj.multi"
                  :dialog-cols="qySelectFormulaObj.cols"
                  :dialogTitle="qySelectFormulaObj.title"
                  :query-method="qySelectFormulaObj.query"
                  :select-name="qySelectFormulaObj.tagName"
                  :select-value="qySelectFormulaObj.mainKey"
                  :category-method="qySelectFormulaObj.category"
                  :category-name="qySelectFormulaObj.categoryName"
                  :category-value="qySelectFormulaObj.categoryValue"
                  :append-dialog="qySelectFormulaObj.appendDialog"
                  :childKey="qySelectFormulaObj.childKey"
                  :childName="qySelectFormulaObj.childName"
                  :childValue="qySelectFormulaObj.childValue"
                  :parent-selectable="qySelectFormulaObj.parentSelectable"
                  @open-dialog="qySelectFormulaObj.dialogOpen = true"
                  @change="(val) => handleChange(row, val, 'knifeLine')"
                  @confirm-dialog="
                    (val) => handleConfirmDialog(row, val, 'knifeLine')
                  "
                >
                  <template #btnText>选择</template>
                  <template #appendDialog="{ state, getData }">
                    <el-dialog
                      v-model="state.dialogOpen"
                      @close="state.dialogOpen = false"
                      width="1000px"
                      :title="qySelectFormulaObj.appendDialogTitle"
                      :append-to-body="true"
                      draggable
                      align-center
                      :z-index="2000"
                    >
                      <component
                        :is="qySelectFormulaObj.appendComponent"
                        v-if="state.dialogOpen"
                        @close="
                          (val) => {
                            state.dialogOpen = false
                            getData()
                          }
                        "
                      />
                    </el-dialog>
                  </template>
                </qySelectAdd>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="pressureLineFormulaName"
            label="压线长"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div class="flex flex-col items-start justify-start">
                <div>
                  <el-tag
                    disable-transitions
                    size="small"
                    v-if="row.pressureLineFormulaRelVO?.formulaCode"
                    :closable="row.isEdit"
                    @close="handleTagClose(row, 'pressureLine')"
                  >
                    {{ row.pressureLineFormulaRelVO?.formulaName }}
                  </el-tag>
                </div>
                <qySelectAdd
                  v-if="row.isEdit"
                  v-model="row.pressureLineFormulaRelVO"
                  placeholder="请输入..."
                  size="small"
                  class="flex flex-grow"
                  :multi="qySelectFormulaObj.multi"
                  :dialog-cols="qySelectFormulaObj.cols"
                  :dialogTitle="qySelectFormulaObj.title"
                  :query-method="qySelectFormulaObj.query"
                  :select-name="qySelectFormulaObj.tagName"
                  :select-value="qySelectFormulaObj.mainKey"
                  :category-method="qySelectFormulaObj.category"
                  :category-name="qySelectFormulaObj.categoryName"
                  :category-value="qySelectFormulaObj.categoryValue"
                  :append-dialog="qySelectFormulaObj.appendDialog"
                  :childKey="qySelectFormulaObj.childKey"
                  :childName="qySelectFormulaObj.childName"
                  :childValue="qySelectFormulaObj.childValue"
                  :parent-selectable="qySelectFormulaObj.parentSelectable"
                  @open-dialog="qySelectFormulaObj.dialogOpen = true"
                  @change="(val) => handleChange(row, val, 'pressureLine')"
                  @confirm-dialog="
                    (val) => handleConfirmDialog(row, val, 'pressureLine')
                  "
                >
                  <template #btnText>选择</template>
                  <template #appendDialog="{ state, getData }">
                    <el-dialog
                      v-model="state.dialogOpen"
                      @close="state.dialogOpen = false"
                      width="1000px"
                      :title="qySelectFormulaObj.appendDialogTitle"
                      :append-to-body="true"
                      draggable
                      align-center
                      :z-index="2000"
                    >
                      <component
                        :is="qySelectFormulaObj.appendComponent"
                        v-if="state.dialogOpen"
                        @close="
                          (val) => {
                            state.dialogOpen = false
                            getData()
                          }
                        "
                      />
                    </el-dialog>
                  </template>
                </qySelectAdd>
              </div>
            </template>
          </el-table-column>

          <!-- <el-table-column
            prop="expansionFormulaDescription"
            label="说明"
            show-overflow-tooltip
          >
          </el-table-column> -->
          <el-table-column label="操作" width="130">
            <template #default="{ row }">
              <div class="flex flex-col items-start justify-start btnContainer">
                <div v-if="!row.isEdit" class="flex">
                  <el-button type="primary" link @click="editFormula(row)">
                    编辑
                  </el-button>
                </div>
                <div v-if="row.isEdit">
                  <el-button
                    type="primary"
                    link
                    @click="editSuccessFormula(row)"
                  >
                    完成
                  </el-button>
                  <el-button
                    type="primary"
                    link
                    @click="editCancelFormula(row)"
                  >
                    取消
                  </el-button>
                </div>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </el-col>
    </ElRow>
    <div style="margin-top: 180px" v-if="route.name == 'ExpansionModeDetail'">
      <Log :code="route.query.code" :isGet="num"></Log>
    </div>
    <Material
      v-if="materialFlag"
      :open="materialFlag"
      :default-codes="tableData.map((item) => item.expansionFormulaCode)"
      @close="materialFlag = false"
      @add-attribute="selectLimit"
    />
    <SaveData
      v-if="loadSetupDialog"
      :open="loadSetupDialog"
      @close="loadSetupDialog = false"
      :name="SETUP_MATERIAL_KEY"
      @getData="loadSetup"
    ></SaveData>
  </div>
</template>

<script setup>
import qySelectAdd from '@qiyin/components/qySelectAdd'
import AddFormula from '@/components/AddFormula/addformula.vue'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import {
  ExpansionCategoryAPI,
  ExpansionFormulaWidgetAPI,
  FormulaCombinationCategoryAPI,
  FormulaTogetherAPI
} from '@api/index'
import { ElMessage, ElButton, ElLink } from 'element-plus'
import { useBottomBar, usePinyin } from '@qiyin/hooks'
import { useIndex } from './use-index'
import Log from '@/components/Log'
import Material from './add.vue'
import to from 'await-to-js'
import { useRouter } from 'vue-router'
import SaveData from '@/components/saveData'
import { ref, reactive, defineEmits, defineProps, onActivated } from 'vue'
import afterSubmit from '@/hooks/afterSubmit'
import { customPinyin, pinyin } from 'pinyin-pro'
import { cloneDeep } from 'lodash-es'
const useSubmit = afterSubmit()
const router = useRouter()
const state = reactive({})
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})
const submitLoading = ref(false)
const { PriceVariableCategoryAPI, ExpansionAPI, selectform } = useIndex(
  state,
  props
)
const route = useRoute()

const editForm = route.query
const categories = ref([])
const num = ref(0)
const breadth = ref([])
const lengthList = ref([])
const qySelectFormulaObj = ref({
  dialogOpen: false,
  label: '公式',
  title: '选择公式',
  appendDialog: true,
  appendDialogTitle: '新增公式',
  appendComponent: AddFormula,
  category: FormulaCombinationCategoryAPI.getCombinationCategoryList,
  query: FormulaTogetherAPI.getCombinationPage,
  multi: false,
  tagName: 'formulaName',
  mainKey: 'formulaCode',
  categoryName: 'cateName',
  categoryValue: 'cateCode',
  selectedValue: [],
  cols: [
    { label: '编码', prop: 'formulaCode' },
    { label: '名称', prop: 'formulaName' },
    { label: '说明', prop: 'formulaDescription' }
  ]
})
// const addLength = ref(false)

const tableData = ref([])
const materialFlag = ref(false)
const isLength = ref(null)
const tableRef = ref(null)

const loadSetupDialog = ref(false)

// 只能查看
const onlyready = computed(() => {
  return route.name === 'ExpansionModeDetail'
})
// 表单名称
const formRef = ref()
const rules = reactive({
  expansionName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  expansionCateCode: [
    {
      required: true,
      message: '缺少分类',
      trigger: 'blur'
    }
  ],
  curStatus: [
    {
      required: true,
      message: '缺少材质状态',
      trigger: 'blur'
    }
  ],
  expansionCode: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ]
})

if (route.name !== 'ExpansionModeDetail') {
  useBottomBar((h) => {
    return route.name === 'ExpansionModeDetail'
      ? null
      : h('div', {}, [
          h(
            ElButton,
            {
              type: 'primary',
              loading: submitLoading.value,
              onClick() {
                if (route.name === 'ExpansionModeEdit') {
                  upVariable()
                } else {
                  save()
                }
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

const capitalize = (val) => {
  if (route.name == 'ExpansionModeAppend') {
    let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')

    selectform.expansionCode = pinyin(code, {
      toneType: 'none'
    })
      .replace(/\s/g, '')
      .toUpperCase()
  }
}
const SETUP_MATERIAL_KEY = 'expansionMode_setup'
function saveSetup() {
  const setup = {
    selectform,
    tableData: tableData.value
  }
  localStorage.setItem(SETUP_MATERIAL_KEY, JSON.stringify(setup))
  ElMessage.success('保存成功')
}

function loadSetup(setup) {
  Object.assign(selectform, setup.selectform)
  tableData.value = JSON.parse(JSON.stringify(setup.tableData))
  loadSetupDialog.value = false
}

function removeSetup() {
  localStorage.removeItem(SETUP_MATERIAL_KEY)
  loadSetupDialog.value = false
}

// 初始化分类的树数据
async function init() {
  const res = await ExpansionCategoryAPI.getExpansionCategoryList()
  const tree = arrayToTree(res.data, 'expansionCateCode')
  addPropertyToTree(tree, 'cateName', 'expansionCateCode')
  categories.value = tree
  if (route.name != 'ExpansionModeAppend') {
    num.value += 1
  }
  if (route.query.code) {
    await editInit()
  } else {
    if (route.query.cate) {
      selectform.expansionCateCode = route.query.cate
    }
    const setup = localStorage.getItem(SETUP_MATERIAL_KEY)
    if (setup) {
      loadSetupDialog.value = true
    }
  }
}

async function editInit() {
  const res = await ExpansionAPI.getExpansion({
    code: route.query.code
  })
  isSubmit.value = false
  // selectform
  if (route.name === 'ExpansionModeEdit') {
    res.data.expansionCode = res.data.expansionCode.replace(/^PE-/, '')
  }
  Object.assign(selectform, res.data)

  // 核心修改：接收map返回的新数组，赋值给tableData.value
  tableData.value = res.data.formulaVOList.map((item) => {
    return {
      ...item, // 拷贝原item的所有属性
      isEdit: false, // 新增/覆盖属性
      lengthFormulaRelVO: {
        formulaCode: item.lengthFormulaCode,
        formulaName: item.lengthFormulaName
      },
      pressureLineFormulaRelVO: {
        formulaCode: item.pressureLineFormulaCode,
        formulaName: item.pressureLineFormulaName
      },
      widthFormulaRelVO: {
        formulaCode: item.widthFormulaCode,
        formulaName: item.widthFormulaName
      },
      knifeLineFormulaRelVO: {
        formulaCode: item.knifeLineFormulaCode,
        formulaName: item.knifeLineFormulaName
      }
    }
  })
}

const editFormula = (row) => {
  row.isEdit = true
  row.originData = cloneDeep(row)
}

const editSuccessFormula = (row) => {
  // 完成编辑
  nextTick(() => {
    row.isEdit = false
    delete row.originData
    // 完成编辑后重新排序表格
    sortTableData()
  })
}

const editCancelFormula = (row) => {
  if (row.originData) {
    // 恢复原始数据
    row.lengthFormulaRelVO = cloneDeep(row.originData.lengthFormulaRelVO)
    row.widthFormulaRelVO = cloneDeep(row.originData.widthFormulaRelVO)
    row.knifeLineFormulaRelVO = cloneDeep(row.originData.knifeLineFormulaRelVO)
    row.pressureLineFormulaRelVO = cloneDeep(
      row.originData.pressureLineFormulaRelVO
    )
    delete row.originData
  }
  row.isEdit = false
}
const handleChange = (row, val, type) => {
  // 处理选择器变化，更新对应的字段
  switch (type) {
    case 'length':
      row.lengthFormulaRelVO = val
      break
    case 'width':
      row.widthFormulaRelVO = val
      break
    case 'knifeLine':
      row.knifeLineFormulaRelVO = val
      break
    case 'pressureLine':
      row.pressureLineFormulaRelVO = val
      break
  }
}

const handleConfirmDialog = (row, val, type) => {
  // 处理对话框确认，同样更新对应字段
  handleChange(row, val, type)
}

const sortTableData = () => {
  // 重新排序表格
  tableData.value.sort((a, b) => {
    return (a.sortNo || 0) - (b.sortNo || 0)
  })
}

// 通用标签关闭处理
const handleTagClose = (row, field) => {
  // 如果处于编辑状态，直接清空对应字段；非编辑状态提示先进入编辑
  if (row.isEdit) {
    switch (field) {
      case 'length':
        row.lengthFormulaRelVO = null
        if (row.originData) {
          row.originData.lengthFormulaRelVO = null
        }
        break
      case 'width':
        row.widthFormulaRelVO = null
        if (row.originData) {
          row.originData.widthFormulaRelVO = null
        }
        break
      case 'knifeLine':
        row.knifeLineFormulaRelVO = null
        if (row.originData) {
          row.originData.knifeLineFormulaRelVO = null
        }
        break
      case 'pressureLine':
        row.pressureLineFormulaRelVO = null
        if (row.originData) {
          row.originData.pressureLineFormulaRelVO = null
        }
        break
    }
  } else {
    ElMessage.warning('请先点击"编辑"后再删除该标签')
  }
}

async function selectLimit(value) {
  let newData = []

  if (typeof value === 'string') {
    const res = await ExpansionFormulaWidgetAPI.getExpansionFormula({
      code: value
    })
    // 处理单个数据格式
    newData = processTableData([res.data])
  } else {
    // 处理数组数据格式
    newData = processTableData(value)
  }

  // 防重复：过滤掉已存在的数据（基于expansionFormulaCode）
  const existingCodes = new Set(
    tableData.value.map((item) => item.expansionFormulaCode)
  )
  const uniqueNewData = newData.filter(
    (item) => !existingCodes.has(item.expansionFormulaCode)
  )

  // 追加不重复的数据到开头
  tableData.value.unshift(...uniqueNewData)
  // 新增后重新排序
  sortTableData()
  materialFlag.value = false
}

// 处理表格数据格式，转换为便于展示的结构
function processTableData(data) {
  return data.map((item) => ({
    ...item,
    isEdit: false, // 新增编辑状态
    lengthFormulaRelVO: {
      formulaCode: item.lengthFormulaCode,
      formulaName: item.lengthFormulaName
    },
    widthFormulaRelVO: {
      formulaCode: item.widthFormulaCode,
      formulaName: item.widthFormulaName
    },
    knifeLineFormulaRelVO: {
      formulaCode: item.knifeLineFormulaCode,
      formulaName: item.knifeLineFormulaName
    },
    pressureLineFormulaRelVO: {
      formulaCode: item.pressureLineFormulaCode,
      formulaName: item.pressureLineFormulaName
    }
  }))
}

// 将relVO格式转换为提交所需格式
function convertToSubmitFormat(data) {
  return data.map((item) => {
    const submitItem = { ...item }

    // 提取relVO中的数据并转换为扁平格式
    if (item.lengthFormulaRelVO) {
      submitItem.lengthFormulaCode = item.lengthFormulaRelVO.formulaCode
      submitItem.lengthFormulaName = item.lengthFormulaRelVO.formulaName
    }
    if (item.widthFormulaRelVO) {
      submitItem.widthFormulaCode = item.widthFormulaRelVO.formulaCode
      submitItem.widthFormulaName = item.widthFormulaRelVO.formulaName
    }
    if (item.knifeLineFormulaRelVO) {
      submitItem.knifeLineFormulaCode = item.knifeLineFormulaRelVO.formulaCode
      submitItem.knifeLineFormulaName = item.knifeLineFormulaRelVO.formulaName
    }
    if (item.pressureLineFormulaRelVO) {
      submitItem.pressureLineFormulaCode =
        item.pressureLineFormulaRelVO.formulaCode
      submitItem.pressureLineFormulaName =
        item.pressureLineFormulaRelVO.formulaName
    }

    // 删除relVO字段
    delete submitItem.lengthFormulaRelVO
    delete submitItem.widthFormulaRelVO
    delete submitItem.knifeLineFormulaRelVO
    delete submitItem.pressureLineFormulaRelVO
    delete submitItem.isEdit
    delete submitItem.originData

    return submitItem
  })
}
function handleOpen() {
  materialFlag.value = true
}

function deleteList() {
  const list = tableRef.value
    .getSelectionRows()
    .map((i) => i.expansionFormulaCode)
  tableData.value = tableData.value.filter(
    (item) => !list.includes(item.expansionFormulaCode)
  )
}

async function save() {
  const validate = await formRef.value.validate()
  //   if (editForm) {
  //     selectform.expansionCateCode = selectform.expansionCateCode.split('WC-')[1]
  //   }

  if (validate) {
    submitLoading.value = true
    // 转换数据格式，去除relVO结构
    const formulaVOList = convertToSubmitFormat(tableData.value)
    const body = {
      ...selectform,
      expansionCode: `PE-${selectform.expansionCode}`,
      expansionCateCode:
        typeof selectform.expansionCateCode === 'string'
          ? `${selectform.expansionCateCode}`
          : selectform.expansionCateCode[
              selectform.expansionCateCode.length - 1
            ],
      formulaVOList
    }
    try {
      const res = await ExpansionAPI.saveExpansion(body)

      if (res.code === 200) {
        ElMessage.success('提交成功')
        useSubmit({ to: 'ExpansionModeList' })
      }
      submitLoading.value = false
    } catch (err) {
      submitLoading.value = false
    }
  }
}
async function upVariable() {
  const validate = await formRef.value.validate()
  if (validate) {
    submitLoading.value = true
    // 转换数据格式，去除relVO结构
    const formulaVOList = convertToSubmitFormat(tableData.value)
    const body = {
      ...selectform,
      expansionCode: `PE-${selectform.expansionCode}`,
      expansionCateCode:
        typeof selectform.expansionCateCode === 'string'
          ? `${selectform.expansionCateCode}`
          : selectform.expansionCateCode[
              selectform.expansionCateCode.length - 1
            ],
      formulaVOList
    }
    try {
      const res = await ExpansionAPI.upExpansion(body)
      isSubmit.value = true
      ElMessage.success('编辑成功')
      if (res.code === 200) {
        router.push({
          name: 'ExpansionModeList'
        })
      }
      submitLoading.value = false
    } catch (err) {
      submitLoading.value = false
    }
  }
}
const edit = (val) => {
  window.open(
    `/quotation/priceParameter/priceParameter/expansionFormula/ExpansionFormulaEdit?code=${val.expansionFormulaCode}`
  )
}
const isCopyValue = ref(route.query.code)
const isSubmit = ref(false)
onActivated(() => {
  if (isCopyValue.value !== route.query.code) {
    isCopyValue.value = route.query.code
    init()
  } else {
    if (isSubmit.value) {
      init()
    }
  }
  // if (route.name !== 'ExpansionModeDetail') {
  //   useBottomBar((h) => {
  //     return h('div', {}, [
  //       h(
  //         ElButton,
  //         {
  //           type: 'primary',
  //           loading: submitLoading.value,
  //           onClick() {
  //             if (route.name === 'ExpansionModeEdit') {
  //               upVariable()
  //             } else {
  //               save()
  //             }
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
})
init()
</script>

<style lang="scss" scoped>
.append-container {
  padding: 10px 20px;
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
.append-header {
  display: flex;
  align-items: center;
  .el-icon {
    font-size: 1.3rem;
    margin-right: 8px;
    cursor: pointer;
  }
}
.form-content {
  display: flex;
}
.attribute-type-container {
  border: 1px solid #cccccc;
  padding: 14px 40px;
}
.table-operations {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 8px;
  > * {
    margin-left: 10px;
  }
}
.row-operations {
  > * {
    margin-right: 8px;
  }
}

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
.table-wrapper {
  width: 100%;
}

.btn {
  color: #165dff;
  cursor: pointer;
}
</style>

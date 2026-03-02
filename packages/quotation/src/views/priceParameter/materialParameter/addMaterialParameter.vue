<template>
  <div class="app-container">
    <el-row justify="center">
      <el-col :span="18">
        <div class="append-header">
          <router-link
            to="/priceParameter/materialParameter"
            style="display: flex"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              {{ route.name == 'DetailMaterial' ? '参数详情' : '编辑参数' }}
            </h2>
          </router-link>
        </div>
        <el-form
          ref="formRef"
          :label-width="70"
          :rules="rules"
          :model="form"
          label-position="right"
        >
          <el-row justify="space-between">
            <el-col :span="10">
              <el-form-item label="名称" prop="formName">
                <el-input
                  ref="formRefName"
                  v-model="form.formName"
                  :disabled="onlyready"
                  autofocus
                  maxlength="28"
                  show-word-limit
                />
              </el-form-item>

              <el-form-item label="分类" prop="formCateCode">
                <el-tree-select
                  v-model="form.formCateCode"
                  class="w-full"
                  :data="CategoryAList"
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
              <el-row style="height: 70px">
                <el-col :span="24">
                  <el-form-item label="类型" prop="formResultType">
                    <el-select
                      v-model="form.formResultType"
                      :disabled="true"
                      style="width: 100%"
                      placeholder="选择类型"
                    >
                      <el-option
                        v-for="cate in TypeList"
                        :key="cate.globalKey"
                        :label="cate.globalValue"
                        :value="cate.globalKey"
                      />
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-col>
            <el-col :span="10">
              <el-form-item label="编码" prop="formCode">
                <el-input
                  v-model="form.formCode"
                  :disabled="onlyready || upFlag"
                  placeholder="输入名称后自动填充"
                  maxlength="28"
                  show-word-limit
                >
                  <template #prepend> PF- </template>
                </el-input>
              </el-form-item>

              <el-form-item label="说明" prop="formDescription">
                <el-input
                  v-model="form.formDescription"
                  :disabled="onlyready"
                  type="textarea"
                />
              </el-form-item>
              <el-form-item label="状态" prop="curStatus">
                <el-radio-group v-model="form.curStatus" :disabled="onlyready">
                  <el-radio :label="0"> 启用 </el-radio>
                  <el-radio :label="-1"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row justify="center">
            <el-col :span="24">
              <set-template
                v-if="isSetTemplateReady"
                :key="`${route.query.row}_${selection1.length}_${
                  defaultData.length
                }_${JSON.stringify(selection1.map((i) => i.attrCode))}`"
                :is-edit="route.query.title === '编辑参数'"
                :data="form"
                :table-content-keys="tableContentKeys"
                :table-data="tableData"
                :selection="selection1"
                @template="addTemplate"
                @temp="temp"
                :recurrence="recurrence"
                :isEdit="onlyready"
                :row="row"
                @upAttrBase="upAttrBase"
                :defaultData="defaultData"
                @changeSortNo="changeSortNo"
                :attrData="attrData"
                :materialAttrList="materialAttrList"
              />
            </el-col>
            <el-col :span="24">
              <el-form-item label-width="0">
                <div class="table-operations">
                  <div class="left">SKU</div>
                  <div class="right">
                    <el-link
                      type="primary"
                      :disabled="onlyready"
                      @click="openSheetEdit"
                    >
                      高级编辑
                    </el-link>
                    <el-link
                      type="danger"
                      :disabled="onlyready"
                      @click="deleteList"
                    >
                      批量删除
                    </el-link>
                  </div>
                  <!--
                    date:04-03
                    author:mrerdan
                    description:和材质保持一致、原型图为老版本  保留 高级编辑、属性(列)管理、SKU(行) 新增、批量删除
                   -->

                  <!-- <el-link
                    type="success"
                    :disabled="onlyready"
                    @click="setTemplateOpen = true"
                  >
                    属性(列)管理
                  </el-link> -->

                  <!-- <el-link type="warning" :disabled="onlyready" @click="AddSku">
                    SKU(行) 新增
                  </el-link> -->
                </div>
                <div class="table-wrapper">
                  <el-table
                    ref="tableRef"
                    :key="selection1.map((i) => i.label).join(',')"
                    :data="tableData"
                    row-key="label"
                    border
                    min-height="230"
                    style="width: 100%"
                    @selection-change="handleSelect"
                  >
                    <el-table-column
                      type="selection"
                      reserve-selection
                      width="40"
                    />
                    <el-table-column
                      label="编码"
                      property="code"
                      fixed
                      width="150"
                    />
                    <el-table-column
                      label="名称"
                      property="name"
                      fixed
                      width="150"
                    />
                    <el-table-column
                      v-for="(item, index) in selection1"
                      :key="index"
                      :prop="item.attrCode"
                      :label="item.attrName"
                    >
                      <template #default="{ row, $index }">
                        <template v-if="editingRow === $index">
                          <!-- 数字类型输入框 -->
                          <el-input
                            v-if="item.attrKeyType === KEY_TYPE_ENUM.INTEGER"
                            v-model="editingData[item.attrCode]"
                            placeholder="请输入数字"
                            size="small"
                          />
                          <!-- 文本类型输入框 -->
                          <el-input
                            v-else-if="item.attrKeyType === KEY_TYPE_ENUM.TEXT"
                            v-model="editingData[item.attrCode]"
                            placeholder="请输入文字"
                            size="small"
                          />
                          <!-- 选择类型下拉框 -->
                          <el-select
                            v-else
                            v-model="editingData[item.attrCode]"
                            placeholder="选择值"
                            size="small"
                            style="width: 100%"
                          >
                            <el-option
                              v-for="(unit, index) in getUniqueOptions(
                                item.basicAttributeLimitList
                              )"
                              :key="unit.attrLimitDevelopValue"
                              :label="unit.attrLimitDisplayValue"
                              :value="unit.attrLimitDisplayValue"
                            />
                          </el-select>
                        </template>
                        <template v-else>
                          {{ row[item.attrCode] || '-' }}
                        </template>
                      </template>
                    </el-table-column>
                    <el-table-column
                      prop="sortNo"
                      label="排序"
                      v-show="selection1.length"
                    ></el-table-column>
                    <template v-if="tableData.length">
                      <el-table-column label="操作" fixed="right" width="150">
                        <template #default="{ row, $index }">
                          <template v-if="editingRow === $index">
                            <el-button
                              :disabled="onlyready"
                              type="success"
                              link
                              @click="saveInlineEdit($index)"
                            >
                              完成
                            </el-button>
                            <el-button
                              :disabled="onlyready"
                              type="info"
                              link
                              @click="cancelInlineEdit"
                            >
                              取消
                            </el-button>
                          </template>
                          <template v-else>
                            <el-button
                              :disabled="onlyready"
                              type="success"
                              link
                              @click="startInlineEdit(row, $index)"
                            >
                              编辑
                            </el-button>
                          </template>
                        </template>
                      </el-table-column>
                    </template>
                  </el-table>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-col>
    </el-row>
    <!-- <div style="margin-top: 180px">
      <Log v-if="upFlag" :code="form.formCode"></Log>
    </div> -->

    <sheet-edit
      :open="sheetEditOpen"
      :sheet-table-data="tableData"
      :temp-arr="tempTemplate"
      :select-list="selection1"
      :is-material="true"
      @close="sheetEditOpen = false"
      @handle-export-data="handleExportData"
    />

    <form-sku
      v-if="dialogOpen.formSku"
      :open="dialogOpen.formSku"
      :selection1="selection1"
      :selection2="selection2"
      :isflag="dialogOpen.flag"
      @close="dialogOpen.formSku = false"
      @add-sku="handleSku"
    />
  </div>
</template>

<script setup>
import setTemplate from '@/components/Template/index.vue'
import sheetEdit from '@/components/SheetEdit'
import { ElMessage, ElButton, ElLink } from 'element-plus'
import { useBottomBar, usePinyin } from '@qiyin/hooks'
import { KEY_TYPE_ENUM } from '@/utils/enum'
import { useIndex } from './use-index'
import formSku from './form-sku.vue'
import { nextTick, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { PriceFormAPI } from '@/api/__generated__'

// 只能查看

const onlyready = ref(false)

const state = reactive({})
const props = defineProps({})
const {
  form,
  getFormTypeList,
  updateForm,
  getFormCateList,
  TypeList,
  CategoryAList,
  saveForm,
  queryData,
  onlyreadys,
  upFlag,
  PriceFormyAPI,
  saveFormRel,
  recurrence
} = useIndex(state, props)
const route = useRoute()
const selection1 = ref([])
const tableRef = ref(null)
const selection2 = ref([])
const tableData = ref([])
const tempTemplate = ref([])
const tempSelection = ref([])
const index1 = ref(undefined)
const defaultData = ref([])
const attrData = ref([])
const dialogOpen = reactive({
  formMaterialAttribute: false,
  formSku: false,
  formMaterial: false,
  formCraft: false,
  formProduct: false,
  flag: false
})
const logFlag = ref(false)
const setTemplateOpen = ref(false)
const router = useRouter()
const formRef = ref(null)
const loadSetupDialog = ref(false)
const sheetEditOpen = ref(false)
const submitLoading = ref(false)
const materialAttrList = ref([])
const row = ref()
const editingRow = ref(-1)
const editingData = ref({})
const originalRowData = ref({})
const isSetTemplateReady = ref(false)
const isLoadingData = ref(false) // 防止重复请求的标记
const tableContentKeys = ref([
  KEY_TYPE_ENUM.SINGLE_LIST,
  KEY_TYPE_ENUM.FROM_ATTRS,
  KEY_TYPE_ENUM.FROM_MK,
  KEY_TYPE_ENUM.FROM_PRODUCT,
  KEY_TYPE_ENUM.FROM_CRAFT
])

// 表单名称
const formRefName = ref()
const rules = reactive({
  formName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  formCateCode: [
    {
      required: true,
      message: '缺少分类',
      trigger: 'blur'
    }
  ],
  formCode: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ],
  rangeParams: [
    {
      required: true,
      message: '缺少参数',
      trigger: 'blur'
    }
  ]
})

onMounted(async () => {
  if (route.name == 'DetailMaterial') {
    onlyready.value = true
  }
})

watch(
  () => tableData.value,
  () => {
    nextTick(() => {
      if (tableData.value.length) {
        row.value.productOriginMaterialSkuVoList.map((item, index) => {
          if (tableData.value[index]) {
            tableData.value[index].name = item.materialSkuName
            tableData.value[index].code = item.originMaterialSkuCode
            tableData.value[index].sortNo = index
          } else {
            let obj = {
              name: item.materialSkuName,
              code: item.originMaterialSkuCode,
              sortNo: index
            }
            tableData.value.push(obj)
          }
        })
      } else {
        row.value.productOriginMaterialSkuVoList.map((item, index) => {
          tableData.value[index] = {}

          tableData.value[index].name = item.materialSkuName
          tableData.value[index].code = item.originMaterialSkuCode
          tableData.value[index].sortNo = index
        })
      }
    })
  },
  { deep: true }
)
const capitalize = (val) => {
  if (route.name == 'CommonVariableAppend') {
    let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')
    selectform.publicVariableCode = pinyin(code, {
      toneType: 'none'
    })
      .replace(/\s/g, '')
      .toUpperCase()
  }
}
// 当页面为详情的状况下 下面的按钮不给它

useBottomBar((h) => {
  return route.name === 'DetailMaterial'
    ? null
    : h('div', {}, [
        h(
          ElButton,
          {
            type: 'primary',
            loading: submitLoading.value,
            onClick() {
              if (upFlag.value) {
                update()
              } else {
                save()
              }
            }
          },
          { default: () => '提交' }
        )
      ])
})

const emit = defineEmits(['on-submit'])

function handleSelect(selectedRows) {
  tempSelection.value = selectedRows
}
function deleteList() {
  let arr = []
  tempSelection.value.forEach((item) => {
    tableData.value = tableData.value.filter(
      (i) => i.originMaterialSkuCode !== item.originMaterialSkuCode
    )
  })

  tempSelection.value = []

  // 如果正在编辑的行被删除了，取消编辑状态
  if (editingRow.value >= 0 && editingRow.value >= tableData.value.length) {
    cancelInlineEdit()
  }

  // 清除选中状态
  tableRef.value.clearSelection()
}

const resetAllData = () => {
  // 1. 重置Element Plus表单（校验状态+表单值）
  formRef.value?.resetFields()
  // 重置表单核心字段为初始值（匹配业务初始状态）
  Object.assign(form, {
    formName: '',
    formCateCode: '',
    sortNo: '',
    formResultType: '',
    formCode: '',
    formDescription: '',
    curStatus: 0,
    formMatchCode: '',
    formModifyCode: []
  })

  // 2. 重置表格/选择器核心数据
  tableData.value = []
  selection1.value = []
  selection2.value = {}
  tempSelection.value = []
  tempTemplate.value = []
  defaultData.value = []
  attrData.value = []
  materialAttrList.value = []

  // 3. 重置行内编辑状态（避免表格残留编辑）
  editingRow.value = -1
  editingData.value = {}
  originalRowData.value = {}

  // 4. 重置弹窗/开关状态（避免再次进入弹窗莫名打开）
  sheetEditOpen.value = false
  loadSetupDialog.value = false
  setTemplateOpen.value = false
  // 重置所有弹窗开关
  Object.keys(dialogOpen).forEach((key) => {
    dialogOpen[key] = false
  })

  // 5. 重置加载/标记状态
  submitLoading.value = false
  onlyready.value = false
  logFlag.value = false
  isSetTemplateReady.value = false
  isSubmit.value = false

  // 6. 重置其他临时数据
  index1.value = undefined
  row.value = null
  isEditValue.value = undefined
}

async function init() {
  // 防止重复请求
  if (isLoadingData.value) {
    console.log('正在初始化中，跳过重复请求')
    return
  }

  isLoadingData.value = true
  resetAllData()
  isSetTemplateReady.value = false

  try {
    // 并行请求，避免串行等待
    await Promise.all([getFormTypeList(), getFormCateList()])

    const { tableheader, table, attrList, sku, basicAttrList } =
      await queryData(route.query.row)

    await nextTick(() => {
      // 改为await nextTick，确保DOM更新完成
      selection1.value = [...tableheader]
      tempTemplate.value = [...tableheader]
      tableData.value = [...table]

      if (attrList) {
        logFlag.value = true
        defaultData.value = [...attrList]
      }
      if (basicAttrList) {
        materialAttrList.value = basicAttrList
      } else {
        materialAttrList.value = []
      }

      row.value = sku
      if (form.formName == '') {
        form.formName = row.value.materialSpuName
      }
    })

    // 核心修改3：数据全部赋值完成后，标记为可渲染
    isSetTemplateReady.value = true
  } catch (error) {
    console.error('初始化数据失败:', error)
    isSetTemplateReady.value = false // 异常时也标记，避免子组件空数据渲染
  } finally {
    isLoadingData.value = false
  }

  // customInterval().setFormCode('')
  const setup = localStorage.getItem('FORMVALUE')
  if (setup && route.query.title === '编辑参数') loadSetupDialog.value = true
}

// 把多行数据处理成为多个单元格的数据对象
function generateNewObj(arr, obj) {
  const newAttributelist = []
  obj.attributelist.forEach((sku, index) => {
    arr.forEach((attribute) => {
      sku.productOriginMaterialSkuAttrValues.forEach((value) => {
        if (value.attrCode === attribute.attrCode) {
          newAttributelist.push({
            formCode: obj.formCode,
            sortNo: index,
            attrCode: attribute.attrCode,
            attrLimitDisplayValue: value.attrValueDisplay
              ? value.attrValueDisplay
              : value.attrLimitDisplayValue,
            attrLimitDevelopValue: value.attrValueDevelop
              ? value.attrValueDevelop
              : value.attrLimitDevelopValue,
            attrName: attribute.attrName,
            attrUnit: attribute.attrUnit
          })
        }
      })
    })
  })
  tableData.value.map((item, index) => {
    newAttributelist.map((i) => {
      if (i.sortNo == index) {
        i.skuCode = item.code
        i.skuName = item.name
        i.spuCode = row.value.originMaterialSpuCode
        i.spuName = row.value.materialSpuName
      }
    })
  })

  return {
    ...obj,
    attributelist: newAttributelist
  }
}
async function save() {
  const valid = await formRef.value.validate()

  if (!valid) return false

  if (selection1.value.length == 0) return ElMessage.error('属性不能为空')
  let arr = [...tableData.value]
  submitLoading.value = true
  arr = arr.map((item, index) => {
    return { ...item, index }
  })
  console.log(arr)
  arr.map((item) => {
    if (item.productOriginMaterialSkuAttrValues) {
      item.productOriginMaterialSkuAttrValues.map((item2, index) => {
        item2.sortNo = item.index

        item2.attrCode = item2.attributeCode
        item2.attrUnit = selection1.value[index].attrUnit
        selection1.value.map((item3) => {
          if (item3.attrCode === item2.attributeCode) {
            item2.attrUnit = item3.attrUnit
          }
        })
      })
    }
  })

  const body = {
    ...form,
    attributelist: arr,
    formCateCode:
      typeof form.formCateCode === 'string'
        ? form.formCateCode
        : form.formCateCode[form.formCateCode.length - 1],
    formCode: `PF-${form.formCode}`
  }
  if (Array.isArray(body.formModifyCode)) {
    if (body.formModifyCode.length) {
      body.formModifyCode = body.formModifyCode.join(',')
    } else {
      body.formModifyCode = ''
    }
  }

  let flag = true
  body.attributelist.map((item) => {
    if (item.productOriginMaterialSkuAttrValues) {
      item.productOriginMaterialSkuAttrValues.map((item2) => {
        for (let key in item2) {
          if (item2[key] == '?') {
            flag = false
          }
        }
      })
    } else {
      flag = false
    }
  })

  if (flag) {
    submitLoading.value = true
    const json = generateNewObj(selection1.value, body)
    try {
      const res = await saveFormRel(json)

      if (res.code == 200) {
        router.push({ path: 'materialParameter' })
        ElMessage({
          message: '编辑参数成功',
          type: 'success'
        })
      }
      submitLoading.value = false
    } catch (err) {
      submitLoading.value = false
    }
  } else {
    ElMessage.error('sku表格中不能有空或者?')
    submitLoading.value = false
  }
}
async function update() {
  const valid = await formRef.value.validate()

  if (!valid) return false
  submitLoading.value = true
  if (selection1.value.length == 0) return ElMessage.error('属性不能为空')
  tableData.value = tableData.value.map((item, index) => {
    return { ...item, index }
  })
  tableData.value.map((item) => {
    item?.productOriginMaterialSkuAttrValues?.map((item2, index) => {
      item2.sortNo = item.index
      if (item2.attributeCode) {
        item2.attrCode = item2.attributeCode
      } else {
        item2.attributeCode = item2.attrCode
      }
    })
  })
  const body = {
    ...form,
    skipCheck: false,
    attributelist: tableData.value,
    formCateCode:
      typeof form.formCateCode === 'string'
        ? form.formCateCode
        : form.formCateCode[form.formCateCode.length - 1],
    formCode: `PF-${form.formCode}`
  }
  if (Array.isArray(body.formModifyCode)) {
    if (body.formModifyCode.length) {
      body.formModifyCode = body.formModifyCode.join(',')
    } else {
      body.formModifyCode = ''
    }
  }
  let flag = true
  body.attributelist.map((item) => {
    if (item.productOriginMaterialSkuAttrValues) {
      item.productOriginMaterialSkuAttrValues.map((item2) => {
        for (let key in item2) {
          if (item2[key] == '?') {
            flag = false
          }
        }
      })
    } else {
      flag = false
    }
  })

  const json = generateNewObj(selection1.value, body)

  if (flag) {
    submitLoading.value = true
    try {
      const res = await PriceFormyAPI.upForm(json)
      isSubmit.value = true
      if (res.code == 200) {
        router.push({ path: 'materialParameter' })
        ElMessage({
          message: '修改材料编辑参数成功',
          type: 'success'
        })
      }
      submitLoading.value = false
    } catch (err) {
      console.log(err)
      if (err.code == 501) {
        ElMessageBox.confirm(err.msg, '是否从模型中移除表单', {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(async () => {
          const matches = [...err.msg.matchAll(/【([A-Z0-9-]+)】/g)].map(
            (m) => m[1]
          )

          // 拼接成字符串，如果要数组也可以直接用 matches
          const rellist = matches.join(',')

          const newBody = {
            ...json,
            skipCheck: true,
            removeModelRelList: rellist ? rellist.split(',') : []
          }

          const res = await PriceFormAPI.upFormAndRemoveFromModel(newBody)
          if (res.code == 200) {
            router.push({ path: 'materialParameter' })
            ElMessage({
              message: '修改材料编辑参数成功',
              type: 'success'
            })
          }
        })
      }
      submitLoading.value = false
    }
  } else {
    ElMessage.error('sku表格中不能有空或者?')
    submitLoading.value = false
  }
}

const upAttrBase = (data) => {
  tempTemplate.value = data?.selection || []
  selection1.value = data?.selection || []

  // set-template 会计算最新的 SKU 行数据（array3），父组件必须同步 tableData，否则提交仍是旧 attributelist
  if (Array.isArray(data?.array3)) {
    // 这里的材料参数 SKU 行数量一般需要与原始 sku 列表保持一致，避免“多出来”的行影响提交
    if (data.array3.length > tableData.value.length) {
      data.array3.splice(tableData.value.length)
    }

    tableData.value = data.array3
    tableData.value.forEach((item, index) => {
      item.sortNo = index
    })
  }
}
function addTemplate(data) {
  tempTemplate.value = data.selection

  nextTick(() => {
    if (tempTemplate.value.length) {
      selection1.value = JSON.parse(JSON.stringify(tempTemplate.value))

      const res = selection1.value.filter(function (item, index, self) {
        return self.findIndex((el) => el.value === item.value) === index
      })
      selection1.value = res
    } else {
      // 这里的空是对象 应该取里面的空数组
      // selection1.value = data
      selection1.value = []
    }
    setTemplateOpen.value = false
    const tableDataTemp = []
    if (data.array3.length) {
      data.array3.forEach((element) => {
        if (element.materialSkuName) {
          tableDataTemp.push(element)
        }
      })

      if (data.array3.length > tableData.value.length) {
        data.array3.splice(tableData.value.length)
      }
      tableData.value = data.array3
    }
  })
}

// 开始行内编辑
function startInlineEdit(row, index) {
  editingRow.value = index
  originalRowData.value = JSON.parse(JSON.stringify(row))

  // 初始化编辑数据
  editingData.value = {}
  selection1.value.forEach((item) => {
    editingData.value[item.attrCode] = row[item.attrCode] || ''
  })
}

// 保存行内编辑
function saveInlineEdit(index) {
  // 更新表格数据
  selection1.value.forEach((item) => {
    if (editingData.value[item.attrCode] !== undefined) {
      tableData.value[index][item.attrCode] = editingData.value[item.attrCode]
    }
  })

  // 更新 productOriginMaterialSkuAttrValues
  if (tableData.value[index].productOriginMaterialSkuAttrValues) {
    selection1.value.forEach((item) => {
      const attrValue = tableData.value[
        index
      ].productOriginMaterialSkuAttrValues.find(
        (attr) =>
          attr.attrCode === item.attrCode ||
          attr.attributeCode === item.attrCode
      )
      if (attrValue && editingData.value[item.attrCode]) {
        attrValue.attrValueDisplay = editingData.value[item.attrCode]
        attrValue.attrLimitDisplayValue = editingData.value[item.attrCode]

        // 查找对应的 develop value
        const matchedOption = item.basicAttributeLimitList.find(
          (option) =>
            option.attrLimitDisplayValue === editingData.value[item.attrCode]
        )
        if (matchedOption) {
          attrValue.attrValueDevelop = matchedOption.attrLimitDevelopValue
          attrValue.attrLimitDevelopValue = matchedOption.attrLimitDevelopValue
        }
      }
    })
  }

  editingRow.value = -1
  editingData.value = {}
  originalRowData.value = {}

  // ElMessage({
  //   message: '保存成功',
  //   type: 'success'
  // })
}

// 取消行内编辑
function cancelInlineEdit() {
  editingRow.value = -1
  editingData.value = {}
  originalRowData.value = {}
}

function handleSku(data, dialog) {
  const temp = data.materialSkuName
  const hasName = !!data.materialSkuName
  if (route.name === 'MaterialEdit') {
    if (data.materialSkuName !== '') {
      data.originMaterialSkuCode = 'MK' + data.originMaterialSkuCode
    } else {
      data.originMaterialSkuCode =
        'MK' + data.originMaterialSkuCode + '-' + form.originMaterialSpuCode
    }
  } else {
    // eslint-disable-next-line no-self-assign
    data.originMaterialSkuCode = data.originMaterialSkuCode
  }

  if (index1.value !== undefined) {
    // if (route.name === 'MaterialEdit' && tableData.value[index1.value].edit) {
    //   data.originMaterialSkuCode = tableData.value[index1.value].originMaterialSkuCode
    // }
    const edit = tableData.value[index1.value].edit
    tableData.value[index1.value] = {
      ...data,
      hasName,
      temp,
      edit: edit || false
    }
  } else {
    tableData.value.push({
      ...data,
      hasName,
      temp,
      edit: false
    })
  }
  dialogOpen[dialog] = false
}

function handleExportData(data) {
  if (data.length > tableData.value.length) {
    data.splice(tableData.value.length)
  }
  attrData.value = data
  tableData.value = data
  tableData.value.sort((a, b) => {
    return a.sortNo - b.sortNo
  })
  sheetEditOpen.value = false
}

const temp = (data) => {
  tempTemplate.value = data
  nextTick(() => {
    if (tempTemplate.value.length) {
      selection1.value = JSON.parse(JSON.stringify(tempTemplate.value))

      const res = selection1.value.filter(function (item, index, self) {
        return self.findIndex((el) => el.value === item.value) === index
      })
      selection1.value = res
      let arr = selection1.value.filter((i) => i.attrCode == form.formMatchCode)
      if (arr.length == 0) {
        form.formMatchCode = ''
        form.formModifyCode = []
      } else {
        form.formModifyCode = form.formModifyCode.filter((item1) => {
          return selection1.value.some((item2) => item2.attrCode === item1)
        })
      }
    } else {
      // 这里的空是对象 应该取里面的空数组
      // selection1.value = data
      selection1.value = []
      form.formMatchCode = ''
      form.formModifyCode = []
    }
    tableData.value.map((item) => {
      let arr = Object.keys(item)
      let arr2 = arr.filter((item) => item.includes('BA-'))
      let arr3 = []
      selection1.value.map((item2) => {
        arr2.map((i) => {
          if (item2.attrCode != i) {
            arr3.push(i)
          }
        })
      })
      arr3.map((i) => {
        delete item[arr3]
        item.productOriginMaterialSkuAttrValues =
          item.productOriginMaterialSkuAttrValues.filter(
            (item3) => item3.attributeCode != i
          )
      })
    })
  })
}

const openSheetEdit = () => {
  if (selection1.value.length) {
    sheetEditOpen.value = true
  } else {
    ElMessage.error('请先选择属性')
  }

  // sheetEditOpen = true
}
const isSubmit = ref(false)
const isEditValue = ref()
isEditValue.value = route.query.row
onActivated(() => {
  if (isEditValue.value !== route.query.row) {
    isSetTemplateReady.value = false // 先隐藏
    init()
    isEditValue.value = route.query.row
  } else {
    if (isSubmit.value) {
      isSubmit.value = false
      isSetTemplateReady.value = false // 先隐藏
      init()
    }
  }
  // if (route.name !== "DetailMaterial") {
  //   useBottomBar((h) => {
  //     return h("div", {}, [
  //       h(
  //         ElButton,
  //         {
  //           type: "primary",
  //           loading: submitLoading.value,
  //           onClick() {
  //             if (upFlag.value) {
  //               update();
  //             } else {
  //               save();
  //             }
  //           },
  //         },
  //         { default: () => "提交" }
  //       ),
  //     ]);
  //   });
  // }
})

// 去掉重复的选项值
const getUniqueOptions = (options) => {
  if (!options || !Array.isArray(options)) return []

  const seen = new Set()
  return options.filter((option) => {
    const key = `${option.attrLimitDisplayValue}|${option.attrLimitDevelopValue}`
    if (seen.has(key)) {
      return false
    }
    seen.add(key)
    return true
  })
}

const changeSortNo = (val) => {
  selection1.value = val
  selection1.value.map((item) => {
    item.label = item.attrName
  })
  tempTemplate.value = val
  tempTemplate.value.map((item) => {
    item.label = item.attrName
    item.value = item.attrCode
  })
}
init()
</script>

<style lang="scss" scoped>
.append-container {
  padding: 10px 20px;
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
// .form-content {
//   display: flex;
// }
.attribute-type-container {
  // border: 1px solid #cccccc;
  // padding: 14px 40px;
}
.table-operations {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  margin-top: 30px;
  .right {
    display: flex;
    a {
      margin-left: 10px;
    }
  }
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
.el-tag.is-closable {
  padding-right: 5px;
  margin-bottom: 10px;
  margin-right: 10px;
}
.cell .el-tag {
  margin-right: 5px;
  margin-bottom: 5px;
}
</style>

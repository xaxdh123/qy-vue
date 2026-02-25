<template>
  <div class="app-container max-h-[680px] overflow-y-auto">
    <el-row justify="center">
      <el-col :span="24">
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
                  autofocus
                  maxlength="28"
                  show-word-limit
                  @input="capitalize"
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
                  :render-after-expand="false"
                />
              </el-form-item>
              <el-form-item label="排序" prop="sortNo">
                <el-input v-model="form.sortNo" />
              </el-form-item>
              <el-row style="height: 80px">
                <el-col :span="8">
                  <el-form-item label="类型" prop="formResultType">
                    <el-select
                      v-model="form.formResultType"
                      style="width: 100%; min-width: 140px"
                      placeholder="选择类型"
                      @change="ResultTypechange"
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
                <el-col
                  v-show="form?.formResultType !== 'GC_FORM_FIRST'"
                  :span="8"
                >
                  <el-form-item label="匹配项" prop="formMatchCode">
                    <el-select
                      v-model="form.formMatchCode"
                      style="width: 100%"
                      placeholder="选择类型"
                      @change="changeType"
                    >
                      <el-option
                        v-for="(cate, index) in selection1"
                        :key="index"
                        :label="cate?.label || cate?.attrName"
                        :value="cate?.value || cate?.attrCode"
                      />
                    </el-select>
                  </el-form-item>
                </el-col>

                <el-col
                  style="height: 70px"
                  v-show="
                    form?.formResultType == 'GC_FORM_ASC' ||
                    form?.formResultType == 'GC_FORM_DES'
                  "
                  :span="10"
                >
                  <el-form-item label="结果项" prop="formModifyCode">
                    <el-select
                      v-model="form.formModifyCode"
                      style="width: 100%"
                      placeholder="选择类型"
                      multiple
                      collapse-tags
                      @visible-change="hint"
                    >
                      <el-option
                        v-for="(cate, index) in resultList"
                        :key="index"
                        :label="cate?.label || cate?.attrName"
                        :value="cate?.value || cate?.attrCode"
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
                  placeholder="输入名称后自动填充"
                  maxlength="28"
                  show-word-limit
                >
                  <template #prepend> PF- </template>
                </el-input>
              </el-form-item>

              <el-form-item label="说明" prop="formDescription">
                <el-input v-model="form.formDescription" type="textarea" />
              </el-form-item>
              <el-form-item label="状态" prop="curStatus">
                <el-radio-group v-model="form.curStatus">
                  <el-radio :label="0" size="large"> 启用 </el-radio>
                  <el-radio :label="-1" size="large"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row justify="center">
            <el-col :span="24">
              <set-template
                :data="form"
                :table-content-keys="tableContentKeys"
                :table-data="tableData"
                :selection="selection1"
                @template="addTemplate"
                @temp="temp"
                :clear="clear"
                :attr-data="attrData"
                @upAttrBase="upAttrBase"
                @changeSortNo="changeSortNo"
              />
            </el-col>

            <el-col :span="24">
              <el-form-item label-width="0">
                <div class="table-operations">
                  <!--
                  date:04-03
                  author:mrerdan
                  description:和材质保持一致、原型图为老版本  保留 高级编辑、属性(列)管理、SKU(行) 新增、批量删除
                 -->
                  <div></div>
                  <div>
                    <el-link type="primary" @click="openSheetEdit">
                      高级编辑
                    </el-link>

                    <el-link type="warning" @click="AddSku">
                      SKU(行) 新增
                    </el-link>
                    <el-link type="danger" @click="deleteList">
                      批量删除
                    </el-link>
                  </div>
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
                      v-if="tableData.length > 0"
                    />

                    <el-table-column
                      v-for="(item, index) in selection1"
                      :key="index"
                      :prop="item.attrCode"
                    >
                      <template #header>
                        {{ item.label }}
                      </template>
                    </el-table-column>

                    <template v-if="tableData.length">
                      <el-table-column label="操作" fixed="right" width="160">
                        <template #default="{ row, $index }">
                          <el-button
                            type="success"
                            text
                            @click="edit(row, $index)"
                          >
                            编辑
                          </el-button>
                          <el-button
                            type="danger"
                            text
                            @click="deleteData($index)"
                          >
                            删除
                          </el-button>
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
    <el-row justify="center">
      <el-button
        type="primary"
        class="submit"
        @click="save"
        v-loading="submitLoading"
        >提交</el-button
      ></el-row
    >
    <form-sku
      v-if="dialogOpen.formSku"
      :open="dialogOpen.formSku"
      :selection1="selection1"
      :selection2="selection2"
      :isflag="dialogOpen.flag"
      @close="dialogOpen.formSku = false"
      @add-sku="handleSku"
    />
    <sheet-edit
      :open="sheetEditOpen"
      :sheet-table-data="tableData"
      :temp-arr="tempTemplate"
      :select-list="selection1"
      @close="sheetEditOpen = false"
      @handle-export-data="handleExportData"
    />
  </div>
</template>

<script setup name="appendForm">
import formSku from './form-sku.vue'
import setTemplate from '@/components/Template/index.vue'
import sheetEdit from '@/components/SheetEdit'

import { ElMessage, ElButton, ElLink } from 'element-plus'
import { KEY_TYPE_ENUM } from '@/utils/enum'
import { useIndex } from './use-index'
import { nextTick, onActivated } from 'vue'
import PriceFormAPI from '@/api/__generated__/PriceForm'
import { customPinyin, pinyin } from 'pinyin-pro'
// 只能查看
const onlyready = false
const state = {}
const props = {}
const {
  form,
  getFormTypeList,
  updateForm,
  getFormCateList,
  TypeList,
  CategoryAList,
  recurrence
} = useIndex(state, props)
const selection1 = ref([])
const tableRef = ref(null)
const selection2 = ref([])
const tableData = ref([])
const tempTemplate = ref([])
const tempSelection = ref([])
const attrData = ref([])
const index1 = ref(undefined)
const sheetEditWithoutOpen = ref(false)
const dialogOpen = reactive({
  formMaterialAttribute: false,
  formSku: false,
  formMaterial: false,
  formCraft: false,
  formProduct: false,
  flag: false
})
const { saveVariable } = PriceFormAPI
const setTemplateOpen = ref(false)
const formRef = ref(null)
const resultList = ref([])
const sheetEditOpen = ref(false)
const submitLoading = ref(false)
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

watch(
  () => form.formResultType,
  () => {
    if (form.formResultType != 'GC_FORM_FIRST') {
      rules.formMatchCode = [
        {
          required: true,
          message: '缺少参数',
          trigger: 'blur'
        }
      ]
      if (
        form.formResultType == 'GC_FORM_ASC' ||
        form.formResultType == 'GC_FORM_DES'
      ) {
        rules.formModifyCode = [
          {
            required: true,
            message: '缺少参数',
            trigger: 'blur'
          }
        ]
      } else {
        delete rules.formModifyCode
      }
    } else {
      delete rules.formMatchCode
      delete rules.formModifyCode
    }
  }
)
const capitalize = (val) => {
  let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')

  form.formCode = pinyin(code, {
    toneType: 'none'
  })
    .replace(/\s/g, '')
    .toUpperCase()
}

const emit = defineEmits(['on-submit'])

function handleSelect(selectedRows) {
  tempSelection.value = selectedRows
}
function deleteList() {
  tempSelection.value.forEach((item) => {
    tableData.value = tableData.value.filter((i) => i.sortNo !== item.sortNo)
  })
  tempSelection.value = []
  // 清除选中状态
  tableRef.value.clearSelection()
}
const openSheetEdit = () => {
  if (selection1.value.length > 0) {
    sheetEditOpen.value = true
  } else {
    ElMessage.error('请先选择属性')
  }
}
async function init() {
  getFormTypeList()
  getFormCateList()
}

const ResultTypechange = (val) => {
  switch (val) {
    case 'GC_FORM_FIRST':
      form.formMatchCode = ''
      form.formModifyCode = ''
      break
    case 'GC_FORM_MATCH':
      form.formModifyCode = ''
      break
    case 'GC_FORM_UP':
      form.formModifyCode = ''
      break
    case 'GC_FORM_DOWN':
      form.formModifyCode = ''
  }
}

// 把多行数据处理成为多个单元格的数据对象
function generateNewObj(arr, obj) {
  const newAttributelist = []
  obj.attributelist.forEach((sku, index) => {
    arr.forEach((attribute) => {
      sku.productOriginMaterialSkuAttrValues.map((value) => {
        if (value.attributeCode === attribute.attrCode) {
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
  obj.attributelist = newAttributelist
  return {
    ...obj,
    attributelist: newAttributelist
  }
}

async function save() {
  const valid = await formRef.value.validate()
  if (!valid) return false
  let flag = true
  tableData.value.map((item) => {
    for (let key in item) {
      if (item[key] == '?') {
        flag = false
      }
    }
  })

  if (flag) {
    submitLoading.value = true
    // const valid = await formRef.value.validate()
    // if (!valid) return false
    tableData.value = tableData.value.map((item, index) => {
      return { ...item, index }
    })
    let arr = []

    tableData.value.map((item) => {
      item.productOriginMaterialSkuAttrValues.map((item2, index) => {
        item2.sortNo = item.index

        if (selection1.value[index]) {
          item2.attributeCode = selection1.value[index].attrCode
          item2.attrUnit = selection1.value[index].attrUnit
          arr.push(item2)
        }
      })
    })

    if (Array.isArray(form.formModifyCode)) {
      form.formModifyCode = form.formModifyCode.join(',')
    }
    const body = {
      ...form,
      attributelist: tableData.value,
      formCateCode:
        typeof form.formCateCode === 'string'
          ? form.formCateCode
          : form.formCateCode[form.formCateCode.length - 1],
      formCode: `PF-${form.formCode}`
    }
    if (Array.isArray(body.formModifyCode)) {
      if (body.formModifyCode.length) {
        body.formModifyCode.join(',')
      } else {
        body.formModifyCode = ''
      }
    }
    const json = generateNewObj(selection1.value, body)
    try {
      const res = await saveVariable(json)
      if (res.code == 200) {
        emit('close', json)
        ElMessage.success('添加成功')
      }
      submitLoading.value = false
    } catch (e) {
      submitLoading.value = false
    }
  } else {
    ElMessage.error('表格中不能有？')
  }
}

watch(
  () => selection1.value,
  () => {
    if (form.formMatchCode != '') {
      resultList.value = selection1.value.filter(
        (i) => i.attrCode != form.formMatchCode
      )
    } else {
      resultList.value = []
      form.formModifyCode = ''
    }
  }
)
const changeType = (val) => {
  resultList.value = selection1.value.filter((i) => i.attrCode != val)
  if (Array.isArray(form.formModifyCode)) {
    form.formModifyCode = form.formModifyCode.filter((item1) =>
      resultList.value.some((item2) => item1 === item2.attrCode)
    )
  }
}
const hint = (val) => {
  if (val) {
    if (form.formMatchCode == '') {
      ElMessage.error('请先选择匹配项')
    }
  }
}
function AddSku() {
  dialogOpen.flag = false
  dialogOpen.formSku = true
  selection2.value = {}
  index1.value = undefined
}

function addTemplate(data) {
  tableRef.value.clearSelection()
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
      tableData.value = tableDataTemp
    }
  })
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
  })
}
function edit(row, index) {
  index1.value = index
  selection2.value = JSON.parse(JSON.stringify(row))
  dialogOpen.formSku = true
  dialogOpen.flag = true
}

function deleteData(index) {
  tableData.value.splice(index, 1)
}

function handleSku(data, dialog) {
  if (index1.value !== undefined) {
    // if (route.name === 'MaterialEdit' && tableData.value[index1.value].edit) {
    //   data.originMaterialSkuCode = tableData.value[index1.value].originMaterialSkuCode
    // }

    const edit = tableData.value[index1.value].edit
    tableData.value[index1.value] = {
      ...data,
      sortNo: index1.value,
      edit: edit || false
    }
  } else {
    tableData.value.push({
      ...data,
      sortNo: tableData.value.length,
      edit: false
    })
  }
  dialogOpen[dialog] = false
  tableData.value.sort((item1, item2) => {
    item1.sortNo - item2.sortNo
  })
  console.log(tableData.value)
}

function handleExportData(data, obj) {
  attrData.value = data
  tableData.value = data
  tableData.value.map((item, index) => {
    item.sortNo = index
  })

  sheetEditOpen.value = false
}
const upAttrBase = (row) => {
  selection1.value = row.selection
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
.form-content {
  display: flex;
}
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
  margin-top: 20px;
  .el-link {
    margin-left: 10px;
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
.btn {
  font-size: 15px;
  color: #165dff;
  cursor: pointer;
  margin-right: 10px;
}
.submit {
  width: 375px;
  margin-top: 30px;
}
</style>

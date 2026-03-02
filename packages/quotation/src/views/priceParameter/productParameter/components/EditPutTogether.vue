<template>
  <el-dialog
    :model-value="props.open"
    title="插拼组合"
    @closed="close"
    @opened="opend"
    width="1200px"
    append-to-body
    draggable
    align-center
    z-index="2000"
  >
    <el-form
      ref="formRef"
      :label-width="100"
      :rules="rules"
      :model="putTogether"
      close-on-press-escape
    >
      <el-row>
        <el-col :span="10">
          <el-form-item label="名称" prop="putTogetherName">
            <el-input
              ref="formRefName"
              v-model="putTogether.putTogetherName"
              autofocus
              maxlength="28"
              show-word-limit
            />
          </el-form-item>
          <el-form-item label="排序" prop="sortNo">
            <el-input v-model="putTogether.sortNo" />
          </el-form-item>
          <el-form-item label="类型" prop="putTogetherType">
            <el-select
              v-model="putTogether.putTogetherType"
              class="type"
              placeholder="请选择类型"
              size="default"
            >
              <el-option
                v-for="item in typeList"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="2"></el-col>
        <el-col :span="10">
          <el-form-item label="说明" prop="putTogetherDescription">
            <el-input
              v-model="putTogether.putTogetherDescription"
              type="textarea"
            />
          </el-form-item>
          <el-form-item label="状态" prop="curStatus">
            <el-radio-group v-model="putTogether.curStatus">
              <el-radio :label="0" size="default"> 启用 </el-radio>
              <el-radio :label="-1" size="default"> 禁用 </el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <el-table
      :data="tableData"
      border
      style="width: 100%"
      row-key="finishedProductCode"
    >
      <el-table-column type="expand">
        <template #default="props">
          <el-table
            :data="props.row.expansionList"
            border
            style="width: 96%; margin: 0 auto"
            v-if="props.row.expansionList && props.row.expansionList.length"
            @expand-change="selectData"
            row-key="expansionCode"
          >
            <el-table-column type="expand">
              <template #default="props">
                <el-table
                  :data="props.row.formulaVOList"
                  border
                  style="width: 96%; margin: 0 auto"
                  @selection-change="handleSelectionChange"
                  @select="handleSelection"
                  @select-all="getCode(props.row)"
                  ref="tableRef"
                  row-key="expansionFormulaCode"
                >
                  <el-table-column
                    type="selection"
                    width="55"
                    :reserve-selection="true"
                  />
                  <el-table-column
                    label="展开公式编码"
                    prop="expansionFormulaCode"
                  />
                  <el-table-column
                    label="展开公式名称"
                    prop="expansionFormulaName"
                  />
                  <el-table-column label="编码" prop="expansionFormulaCode" />
                  <el-table-column label="名称" prop="expansionFormulaName" />

                  <el-table-column label="插拼接口"
                    ><template #default="{ row }">
                      <el-select
                        v-model="row.putTogetherSideCode"
                        class="m-2"
                        size="default"
                      >
                        <el-option
                          :label="row.lengthFormulaName"
                          :value="row.lengthFormulaCode" />
                        <el-option
                          :label="row.widthFormulaName"
                          :value="row.widthFormulaCode" /></el-select></template
                  ></el-table-column>
                  <el-table-column label="操作"
                    ><template #default="scope"
                      ><span class="btn" @click="edilFormula(scope.row)"
                        >编辑</span
                      ></template
                    ></el-table-column
                  >
                </el-table>
              </template>
            </el-table-column>
            <el-table-column label="编码" prop="expansionCode" />
            <el-table-column label="名称" prop="expansionName" />
            <el-table-column label="说明" prop="expansionDescription" />
            <el-table-column label="操作"
              ><template #default="{ row, $index }"
                ><span class="btn" @click="edit(row)">编辑</span></template
              ></el-table-column
            >
          </el-table>

          <el-table
            :data="props.row.widgetList"
            border
            style="width: 96%; margin: 0 auto; margin-top: 20px"
            v-if="props.row.widgetList && props.row.widgetList.length"
            row-key="finishedProductCode"
          >
            <el-table-column type="expand">
              <template #default="props">
                <el-table
                  :data="props.row.expansionList"
                  border
                  style="width: 96%; margin: 0 auto"
                  @expand-change="selectData2"
                  v-if="
                    props.row.expansionList && props.row.expansionList.length
                  "
                  row-key="expansionCode"
                >
                  <el-table-column type="expand">
                    <template #default="props">
                      <el-table
                        :data="props.row.formulaVOList"
                        border
                        style="width: 96%; margin: 0 auto"
                        @selection-change="handleSelectionChange"
                        @select="handleSelection"
                        @select-all="getCode(props.row)"
                        ref="tableRef2"
                        row-key="expansionFormulaCode"
                      >
                        <el-table-column
                          type="selection"
                          width="55"
                          :reserve-selection="true"
                        />
                        <el-table-column
                          label="编码"
                          prop="expansionFormulaCode"
                        />
                        <el-table-column
                          label="名称"
                          prop="expansionFormulaName"
                        />
                        <el-table-column label="插拼接口"
                          ><template #default="{ row }">
                            <el-select
                              v-model="row.putTogetherSideCode"
                              class="m-2"
                              size="default"
                            >
                              <el-option
                                :label="row.lengthFormulaName"
                                :value="row.lengthFormulaCode"
                              />
                              <el-option
                                :label="row.widthFormulaName"
                                :value="row.widthFormulaCode"
                              />
                            </el-select> </template
                        ></el-table-column>
                        <el-table-column label="操作"
                          ><template #default="scope"
                            ><span class="btn" @click="edilFormula(scope.row)"
                              >编辑</span
                            ></template
                          ></el-table-column
                        >
                      </el-table>
                    </template>
                  </el-table-column>
                  <el-table-column label="编码" prop="expansionCode" />
                  <el-table-column label="名称" prop="expansionName" />
                  <el-table-column label="说明" prop="expansionDescription" />
                  <el-table-column label="操作"
                    ><template #default="{ row, $index }"
                      ><span class="btn" @click="edit(row)"
                        >编辑</span
                      ></template
                    ></el-table-column
                  >
                </el-table>
              </template>
            </el-table-column>
            <el-table-column label="编码" prop="finishedProductCode" />
            <el-table-column label="名称" prop="finishedProductName" />
          </el-table>
        </template>
      </el-table-column>
      <el-table-column label="编码" prop="finishedProductCode" />
      <el-table-column label="名称" prop="finishedProductName" />
    </el-table>

    <el-row justify="space-between" style="margin-top: 20px"
      ><el-col :span="8">
        选择插拼公式：
        <el-button
          type="primary"
          plain
          @click="openFormula"
          v-if="formula.formula.formulaName == null"
          >添加</el-button
        ><el-tag @click="openFormula" v-else>{{
          formula.formula.formulaName
        }}</el-tag></el-col
      ><el-col :span="8">
        选择插拼间隙公式：
        <el-button
          type="primary"
          plain
          @click="openSpaceFormula"
          v-if="formula.spaceFormula.formulaName == null"
          >添加</el-button
        ><el-tag @click="openSpaceFormula" v-else>{{
          formula.spaceFormula.formulaName
        }}</el-tag></el-col
      ></el-row
    >
    <el-row justify="center" style="margin-top: 30px">
      <el-button type="primary" plain @click="save" style="width: 200px"
        >确定</el-button
      >
    </el-row>
    <div v-if="props.rowData.putTogetherId" style="margin-top: 100px">
      <Log :code="props.rowData.putTogetherId"></Log>
    </div>
  </el-dialog>
  <SelectRadioFormula
    v-if="formulaFlag"
    :open="formulaFlag"
    @close="formulaFlag = false"
    :defaultCodes="formulaData.formulaCode ? [formulaData.formulaCode] : []"
    @save="saveFormula"
  ></SelectRadioFormula>
</template>
<script setup>
import {
  ref,
  reactive,
  defineProps,
  defineEmits,
  watchEffect,
  nextTick,
  watch,
  onMounted
} from 'vue'
import PutTogetherFormulaAPI from '@/api/__generated__/PutTogetherFormula'
import ProductAPI from '@/api/__generated__/Product'
import GlobalAPI from '@/api/__generated__/Global'
import Log from '@/components/Log'
import SelectRadioFormula from '@/components/SelectRadioFormula'
import { ElMessage, menuItemEmits } from 'element-plus'
import { useRouter } from 'vue-router'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  rowData: {
    type: Object,
    default: {}
  },
  row: {
    type: Object,
    default: {}
  }
})
const emit = defineEmits(['closeEditPutTogether', 'saveEditPutTogether'])
const router = useRouter()
const { getGlobalList } = GlobalAPI
const {
  getPutTogetherFormulaVo,
  savePutTogetherFormulaVo,
  upPutTogetherFormulaVo,
  getPutTogetherFormulaVov2
} = PutTogetherFormulaAPI
const { getInterpolationDetails } = ProductAPI
const putTogether = reactive({
  putTogetherName: '',
  putTogetherDescription: '',
  formulaCode: '',
  putTogetherType: '',
  spaceFormulaCode: '',
  curStatus: 0,
  sortNo: 1,
  isDel: 0,
  formulaChooseRelList: [],
  formulaName: '',
  spaceFormulaName: '',
  productCode: '',
  updateVersion: ''
})
const typeList = ref([])
const tableData = ref([])
const selection = ref([])
const type = ref(false)
const formulaFlag = ref(false)
const formRef = ref(null)
const formulaData = ref()
const dataCode = ref('')
const tableRef = ref(null)
const tableRef2 = ref(null)
const tableRef3 = ref(null)
const formulaApi = ref()
const formula = reactive({
  formula: {},
  spaceFormula: {}
})
const rules = reactive({
  putTogetherName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  putTogetherType: [
    {
      required: true,
      message: '缺少类型',
      trigger: 'blur'
    }
  ]
})
const getChlobal = async () => {
  const { data } = await getGlobalList([12])
  typeList.value = data
}
const getPutTogether = async () => {
  const { data } = await getPutTogetherFormulaVov2({
    code: props.rowData.putTogetherId
  })
  putTogether.putTogetherName = data.putTogetherName
  putTogether.putTogetherDescription = data.putTogetherDescription
  putTogether.putTogetherId = data.putTogetherId
  putTogether.putTogetherType = data.putTogetherType
  putTogether.updateVersion = data.updateVersion
  putTogether.curStatus = data.curStatus
  putTogether.sortNo = data.sortNo

  let arr = []
  arr.push(tableData.value[0])
  if (tableData.value[0].widgetList && tableData.value[0].widgetList.length) {
    tableData.value[0].widgetList.map((item) => {
      arr.push(item)
    })
  }
  data.formulaChooseRelList.map((item) => {
    let arr2 = arr.filter(
      (i) => i.finishedProductCode == item.finishedProductCode
    )
    if (arr2.length) {
      let arr3 = arr2[0].expansionList.filter(
        (i) => i.expansionCode == item.expansionCode
      )

      if (arr3.length) {
        arr3[0].formulaVOList.map((i) => {
          if (i.expansionFormulaCode == item.expansionFormulaCode) {
            i.putTogetherSideCode = item.putTogetherSideCode
            selection.value.push(i)
          }
        })
      }
    }
  })

  formula.formula.formulaCode = data.formulaCode
  formula.formula.formulaName = data.formulaName
  formula.spaceFormula.formulaCode = data.spaceFormulaCode
  formula.spaceFormula.formulaName = data.spaceFormulaName
}

const opend = async () => {
  await getChlobal()
  await getProduct()

  putTogether.productCode = props.row.finishedProductCode
}

const close = () => {
  putTogether.putTogetherName = ''
  putTogether.putTogetherDescription = ''
  delete putTogether.putTogetherId
  putTogether.putTogetherType = ''
  putTogether.curStatus = 0
  putTogether.sortNo = 1
  putTogether.formulaChooseRelList = []
  formula.formula = {}
  formula.spaceFormula = {}
  tableData.value[0].expansionList = []
  emit('closeEditPutTogether')
}
const getProduct = async () => {
  const { data } = await getInterpolationDetails({
    code: props.row.finishedProductCode
  })

  addParentCode(data)

  tableData.value[0] = data

  if (props.rowData.putTogetherId) {
    getPutTogether()
  }
}
const handleSelectionChange = (val) => {
  setTimeout(() => {
    selection.value = selection.value.filter(
      (item) =>
        item.finishedProductCode !== dataCode.value.finishedProductCode ||
        item.expansionCode !== dataCode.value.expansionCode
    )
    selection.value = [...selection.value, ...val]
    selection.value = selection.value.filter(
      (item, index, self) =>
        self.findIndex(
          (i) =>
            i.finishedProductCode === item.finishedProductCode &&
            i.expansionCode === item.expansionCode &&
            i.expansionFormulaCode === item.expansionFormulaCode
        ) === index
    )
  }, 10)
}

const handleSelection = (val, row) => {
  dataCode.value = row
}
const getCode = (val) => {
  dataCode.value = val.formulaVOList[0]
}
const selectData = (row, expands) => {
  if (expands.length) {
    selection.value.map((item) => {
      row.formulaVOList.map((item2) => {
        if (
          item.finishedProductCode == item2.finishedProductCode &&
          item.expansionCode == item2.expansionCode &&
          item.expansionFormulaCode == item2.expansionFormulaCode
        ) {
          nextTick(() => {
            tableRef.value.toggleRowSelection(item, true)
            tableRef.value.toggleRowSelection(item2, true)
          })
        }
      })
    })
  }
}
const selectData2 = (row, expand) => {
  if (expand.length) {
    selection.value.map((item) => {
      row.formulaVOList.map((item2) => {
        if (
          item.finishedProductCode == item2.finishedProductCode &&
          item.expansionCode == item2.expansionCode &&
          item.expansionFormulaCode == item2.expansionFormulaCode
        ) {
          nextTick(() => {
            tableRef2.value.toggleRowSelection(item2, true)
          })
        }
      })
    })
  }
}
const openFormula = () => {
  formulaData.value = formula.formula
  formulaFlag.value = true
  type.value = true
}
const openSpaceFormula = () => {
  formulaData.value = formula.spaceFormula
  formulaFlag.value = true
  type.value = false
}
const save = async () => {
  const valid = await formRef.value.validate()
  if (!valid) return false
  let arr = []

  selection.value.map((item) => {
    let obj = {
      finishedProductCode: item.finishedProductCode,
      expansionCode: item.expansionCode,
      expansionFormulaCode: item.expansionFormulaCode,
      putTogetherSideCode: item.putTogetherSideCode,
      expansionFormulaWidgetVOList: [item]
    }
    arr.push(obj)
  })
  if (arr.length == 0) return ElMessage.error('请选择展开公式')
  const body = {
    ...putTogether,
    formulaChooseRelList: arr
  }

  if (body.updateVersion == null) {
    body.updateVersion = 0
  }

  body.formulaCode = formula.formula.formulaCode
  body.spaceFormulaCode = formula.spaceFormula.formulaCode

  if (body.putTogetherId != null) {
    const data = await upPutTogetherFormulaVo(body)

    emit('saveEditPutTogether')
    ElMessage({
      message: '修改成功',
      type: 'success'
    })
  } else {
    const data = await savePutTogetherFormulaVo(body)
    body.putTogetherId = data.data
    emit('saveEditPutTogether', body)
    ElMessage({
      message: '新增成功',
      type: 'success'
    })
  }
}
const saveFormula = (val) => {
  if (type.value) {
    if (val.length) {
      formula.formula = val[0]
    } else {
      formula.formula = {}
    }
  } else {
    if (val.length) {
      formula.spaceFormula = val[0]
    } else {
      formula.spaceFormula = {}
    }
  }
  formulaFlag.value = false
}
const edit = (val) => {
  window.open(
    `/quotation/priceParameter/priceParameter/expansionMode/expansionModeEdit?code=${val.expansionCode}`
  )
}

const edilFormula = (val) => {
  window.open(
    `/quotation/priceParameter/priceParameter/expansionFormula/ExpansionFormulaEdit?code=${val.expansionFormulaCode}`
  )
}

const addParentCode = (obj) => {
  obj.expansionList.map((item2) => {
    item2.formulaVOList.map((item3) => {
      item3.finishedProductCode = obj.finishedProductCode
      item3.expansionCode = item2.expansionCode

      if (item3.putTogetherSideCode == null) {
        item3.putTogetherSideCode = item3.lengthFormulaCode
      }
    })
  })
  if (obj.widgetList && obj.widgetList.length) {
    obj.widgetList.map((item) => {
      addParentCode(item)
    })
  }
}
</script>
<style scoped lang="scss">
.btn {
  margin-right: 5px;
  cursor: pointer;
  color: #165dff;
}
.del {
  color: red;
  cursor: pointer;
}
.el-tag {
  cursor: pointer;
}
.type {
  margin: 0;
  width: 100%;
}
</style>

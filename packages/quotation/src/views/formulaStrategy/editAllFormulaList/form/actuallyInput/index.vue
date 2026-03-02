<template>
  <div class="app-container !p-4 h-full">
    <el-row justify="center" class="h-full">
      <el-col :span="18">
        <!-- <div class="append-header">
          <router-link
            to="/formulaStrategy/actualInput/actualInputList"
            style="display: flex"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              {{
                route.name === 'ActualInputAppend'
                  ? '新增实际入参'
                  : route.name === 'ActualInputEdit'
                  ? '编辑实际入参'
                  : '入参详情'
              }}
            </h2>
          </router-link>
        </div> -->

        <el-tabs v-model="activeName" type="card">
          <el-tab-pane label="基础信息" name="first">
            <div class="mt-3">
              <el-form
                ref="formRef"
                :label-width="70"
                :rules="rules"
                :model="selectform"
                label-position="right"
              >
                <el-row justify="space-between">
                  <el-col :span="10">
                    <el-form-item label="名称" prop="inputParamGroupName">
                      <el-input
                        v-model="selectform.inputParamGroupName"
                        :disabled="isDetail"
                        autofocus
                        maxlength="28"
                        show-word-limit
                        @input="capitalize"
                      />
                    </el-form-item>
                    <el-form-item label="分类" prop="inputParamGroupCateCode">
                      <el-tree-select
                        v-model="selectform.inputParamGroupCateCode"
                        class="w-full"
                        :data="categories"
                        clearable
                        placeholder="请选择分类"
                        check-strictly
                        :disabled="isDetail"
                        :render-after-expand="false"
                      />
                    </el-form-item>
                    <el-form-item label="排序" prop="sortNo">
                      <el-input
                        v-model="selectform.sortNo"
                        :disabled="isDetail"
                      />
                    </el-form-item>
                    <el-form-item label="类型" prop="inputParamGroupType">
                      <el-select
                        v-model="selectform.inputParamGroupType"
                        placeholder="请选择类型"
                        class="w-full"
                        :disabled="isDetail"
                      >
                        <el-option
                          v-for="item in actualList"
                          :key="item.globalKey"
                          :label="item.globalValue"
                          :value="item.globalKey"
                        />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="10">
                    <el-form-item label="编码" prop="inputParamGroupCode">
                      <el-input
                        v-model="selectform.inputParamGroupCode"
                        :disabled="isDetail || isEdit"
                        placeholder="输入名称后自动填充"
                        maxlength="28"
                        show-word-limit
                      >
                        <template #prepend> PG- </template>
                      </el-input>
                    </el-form-item>
                    <el-form-item
                      label="说明"
                      prop="inputParamGroupDescription"
                    >
                      <el-input
                        v-model="selectform.inputParamGroupDescription"
                        :disabled="isDetail"
                        type="textarea"
                        maxlength="100"
                      />
                    </el-form-item>
                    <el-form-item label="状态" prop="curStatus">
                      <el-radio-group
                        v-model="selectform.curStatus"
                        :disabled="isDetail"
                      >
                        <el-radio :label="0" size="large"> 启用 </el-radio>
                        <el-radio :label="-1" size="large"> 禁用 </el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </div>
          </el-tab-pane>
          <el-tab-pane label="详情" name="second">
            <div class="pb-5">
              <ElRow justify="center">
                <el-col>
                  <div class="flex justify-end mb-2 items-center">
                    <!-- <div class="text-gray-700 text-sm">入参</div> -->
                    <div v-if="!isDetail">
                      <el-button
                        size="small"
                        type="primary"
                        @click="handleOpen"
                      >
                        选择
                      </el-button>
                      <el-button size="small" type="danger" @click="deleteList">
                        批量删除
                      </el-button>
                    </div>
                  </div>
                  <el-table
                    ref="tableRef"
                    :data="tableData"
                    row-key="inputParamCode"
                    border
                    size="small"
                    style="width: 100%"
                  >
                    <el-table-column type="selection" width="35" />
                    <el-table-column
                      prop="inputParamCode"
                      label="编码"
                      show-overflow-tooltip
                    />
                    <el-table-column
                      prop="inputParamName"
                      label="入参名称"
                      show-overflow-tooltip
                    />
                    <el-table-column
                      prop="inputParamTypeValue"
                      label="入参类型"
                      show-overflow-tooltip
                      ><template #default="{ row }">{{
                        row.inputParamTypeValue
                      }}</template></el-table-column
                    >
                    <el-table-column label="选中的部件" show-overflow-tooltip
                      ><template #default="{ row }"
                        ><div v-if="row.selectAssembly">
                          {{ row.selectAssembly.finishedProductName }}
                        </div></template
                      ></el-table-column
                    >
                    <el-table-column label="操作" fixed="right" width="350">
                      <template #default="{ row, $index }">
                        <el-button
                          type="success"
                          text
                          @click="openAssembly(row)"
                          :disabled="
                            isDetail || row.inputParamTypeValue !== '外部入参'
                          "
                        >
                          选择部件
                        </el-button>
                        <el-button
                          type="success"
                          text
                          @click="moveArrayItem($index, -1)"
                          :disabled="isDetail"
                        >
                          上移
                        </el-button>
                        <el-button
                          type="success"
                          text
                          @click="moveArrayItem($index, 1)"
                          :disabled="isDetail"
                        >
                          下移
                        </el-button>

                        <el-button
                          :disabled="isDetail"
                          type="danger"
                          text
                          @click="deleteList(row)"
                        >
                          删除
                        </el-button>
                      </template>
                    </el-table-column>
                  </el-table></el-col
                >
              </ElRow>
              <el-row
                justify="center"
                style="margin-top: 30px"
                v-if="
                  route.name != 'ActualInputAppend' &&
                  selectform?.citeRelVOList.length
                "
                ><el-col
                  ><div class="text-gray-700 text-sm">关联关系</div></el-col
                ></el-row
              >
              <el-row
                justify="center"
                style="margin-top: 10px"
                v-if="
                  route.name != 'ActualInputAppend' &&
                  selectform?.citeRelVOList.length
                "
                ><el-col
                  ><el-table
                    :data="selectform.citeRelVOList"
                    border
                    style="width: 100%"
                  >
                    <el-table-column label="公式编码" align="center"
                      ><template #default="{ row }">
                        <div class="click" @click="checkFormula(row)">
                          {{ row.formulaCode }}
                        </div>
                      </template></el-table-column
                    >
                    <el-table-column
                      prop="formulaName"
                      label="公式名称"
                      align="center"
                    />
                    <el-table-column
                      prop="togetherItemName"
                      label="类型"
                      align="center"
                      ><template #default="{ row }">{{
                        getTypeName(row)
                      }}</template></el-table-column
                    >
                    <el-table-column
                      prop="togetherItemCode"
                      label="编码"
                      align="center"
                      ><template #default="{ row }">
                        <div class="click" @click="open(row)">
                          {{ row.togetherItemCode }}
                        </div>
                      </template></el-table-column
                    >
                    <el-table-column
                      prop="togetherItemName"
                      label="名称"
                      align="center"
                    /> </el-table></el-col
              ></el-row>
            </div>
          </el-tab-pane>
        </el-tabs>
        <!-- <el-collapse v-model="collapseActiveName">
          <el-collapse-item
            title="&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;编辑表单"
            name="1"
          >
            <template #icon>
              <span
                class="icon-[icon-park--down] text-xl absolute mb-0.5"
                role="img"
                aria-hidden="true"
                v-if="collapseActiveName?.[0] === '1'"
              ></span>
              <span
                class="icon-[icon-park--right] text-xl absolute mb-0.5"
                role="img"
                aria-hidden="true"
                v-else
              ></span>
            </template>
          </el-collapse-item>
        </el-collapse> -->
      </el-col>
    </el-row>

    <!-- <div style="margin-top: 180px" v-if="route.name == 'ActualInputDetail'">
      <Log :code="props.nowNode.value" :isGet="num"></Log>
    </div> -->
    <addCom
      v-if="materialFlag"
      :open="materialFlag"
      :selectData="tableData"
      @close="materialFlag = false"
      @add-actualVlaue="selectLimit"
    />

    <SaveData
      v-if="loadSetupDialog"
      :open="loadSetupDialog"
      @close="loadSetupDialog = false"
      :name="SETUP_KEY"
      @getData="loadSetup"
    ></SaveData>
    <SelectAssembly
      v-if="assemblyFlag"
      :open="assemblyFlag"
      @close="assemblyFlag = false"
      @save="saveAssembly"
      :selected="rowData.selectAssembly ? [rowData.selectAssembly] : []"
    >
    </SelectAssembly>
  </div>
</template>

<script setup>
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { GroupCategoryAPI, ParamGroupAPI, GlobalAPI } from '@api/index'
import { ElMessage, ElButton } from 'element-plus'
import { useBottomBar, usePinyin } from '@qiyin/hooks'
import { useIndex } from '@/views/formulaStrategy/actualInput/use-index'
import addCom from '@/views/formulaStrategy/actualInput/Formula.vue'
import { useRouter, useRoute } from 'vue-router'
import Log from '@/components/Log'
import SaveData from '@/components/saveData'
import afterSubmit from '@/hooks/afterSubmit'
import { customPinyin, pinyin } from 'pinyin-pro'
import SelectAssembly from '@/components/SelectAssemblyOrProduct'
const router = useRouter()
const state = reactive({})
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  nowNode: {
    type: Object,
    default: () => ({})
  },
  commitFlag: {
    type: Boolean,
    default: false
  }
})
const submitLoading = ref(false)
const { selectform } = useIndex(state, props)
const route = useRoute()
const code = ref()
const categories = ref([])
const useSubmit = afterSubmit()
const tableData = ref([])
const materialFlag = ref(false)
const seleceted = ref(null)
const selecetedIndex = ref(null)
const tableRef = ref(null)
const actualList = ref([])
const loadSetupDialog = ref(false)
const typeList = ref([])
const assemblyFlag = ref(false)
const rowData = ref()
const num = ref(0)

const activeName = ref('first')

const emit = defineEmits(['commit'])
// 只能查看
const isDetail = computed(() => {
  return route.name === 'ActualInputDetail'
})

const isEdit = computed(() => {
  return route.name === 'ActualInputEdit'
})

watch(
  () => props.commitFlag,
  (newVal) => {
    if (newVal) {
      submit()
      // saveSetup()  保存
    }
  }
)

// 表单名称
const formRef = ref()
const rules = reactive({
  inputParamGroupName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  inputParamGroupCateCode: [
    {
      required: true,
      message: '缺少分类',
      trigger: 'blur'
    }
  ],
  curStatus: [
    {
      required: true,
      message: '缺少状态',
      trigger: 'blur'
    }
  ],
  inputParamGroupCode: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ],
  inputParamGroupType: [
    {
      required: true,
      message: '缺少类型',
      trigger: 'blur'
    }
  ]
})

// useBottomBar((h) => {
//   return route.name === 'ActualInputDetail'
//     ? null
//     : h('div', {}, [
//         h(
//           ElButton,
//           {
//             type: 'primary',
//             loading: submitLoading.value,
//             onClick() {
//               submit()
//             }
//           },
//           { default: () => '提交' }
//         ),
//         h(
//           ElButton,
//           {
//             onClick() {
//               saveSetup()
//             }
//           },
//           { default: () => '保存' }
//         )
//       ])
// })

if (route.name === 'ActualInputAppend') {
  selectform.inputParamGroupCateCode = route.query.cate
}
const capitalize = (val) => {
  if (route.name == 'ActualInputAppend') {
    let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')
    selectform.inputParamGroupCode = pinyin(code, {
      toneType: 'none'
    })
      .replace(/\s/g, '')
      .toUpperCase()
  }
}

//移动入参项
function moveArrayItem(fromIndex, step) {
  const toIndex = fromIndex + step
  // 如果目标索引小于 0，将其设置为数组的长度加上目标索引值
  if (toIndex < 0) {
    toIndex = tableData.value.length + toIndex
  }
  // 如果目标索引大于数组的长度，将其设置为数组的长度
  if (toIndex > tableData.value.length) {
    let k = toIndex - tableData.value.length
    while (k-- + 1) {
      tableData.value.push(undefined)
    }
  }
  // 从数组中移除要移动的值，并将其插入到目标索引位置
  tableData.value.splice(toIndex, 0, tableData.value.splice(fromIndex, 1)[0])
}

const SETUP_KEY = 'actualInput_setup'
function saveSetup() {
  const setup = {
    selectform,
    tableData: tableData.value
  }
  localStorage.setItem(SETUP_KEY, JSON.stringify(setup))
  ElMessage.success('保存成功')
}

function loadSetup(setup) {
  Object.assign(selectform, setup.selectform)
  tableData.value = JSON.parse(JSON.stringify(setup.tableData))
  loadSetupDialog.value = false
}

// 初始化分类的树数据
async function init() {
  getType()
  getTypeList()
  const res = await GroupCategoryAPI.getCategoryList()
  const tree = arrayToTree(res.data, 'cateCode')
  addPropertyToTree(tree, 'cateName', 'cateCode')

  categories.value = tree
  if (props.nowNode.value) {
    isSubmit.value = false
    code.value = props.nowNode.value
    await editInit()
  }
  // if (route.query.cate) {
  //   selectform.inputParamGroupCateCode = route.query.cate
  // }
  // const setup = localStorage.getItem(SETUP_KEY)
  // if (setup && route.name === 'ActualInputAppend') {
  //   loadSetupDialog.value = true
  // }
  // if (route.name != 'ActualInputAppend') {
  //   num.value += 1
  // }
}

async function getType() {
  const res = await GlobalAPI.getGlobalList([6])
  typeList.value = res.data
}
//回显数据
async function editInit() {
  const res = await ParamGroupAPI.getParamGroupVo({
    code: props.nowNode.value
  })
  // selectform
  if (route.name !== 'ActualInputAppend') {
    res.data.inputParamGroupCode = res.data.inputParamGroupCode.substring(3)
  }
  Object.assign(selectform, res.data)
  res.data.groupRelVOList.map((item) => {
    if (item.widgetCode) {
      item.selectAssembly = {
        finishedProductCode: item.widgetCode,
        finishedProductName: item.widgetName,
        widgetType: item.widgetType
      }
    }
  })
  tableData.value = res.data.groupRelVOList

  tableData.value.map((i) => {
    i.id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
  })
}
//添加入参项
async function selectLimit(value) {
  tableData.value = [...tableData.value, ...value]
  tableData.value.map((i) => {
    i.id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
  })
  materialFlag.value = false
}
//打开选择入参项的弹窗
function handleOpen() {
  selecetedIndex.value = null
  seleceted.value = []
  materialFlag.value = true
}
//删除入参项
function deleteList(value) {
  if (value?.inputParamCode) {
    tableData.value = tableData.value.filter((i) => i.id !== value.id)
  } else {
    const list = tableRef.value.getSelectionRows().map((i) => i.id)
    tableData.value = tableData.value.filter((item) => !list.includes(item.id))
  }
}

async function submit() {
  const validate = await formRef.value.validate()
  if (validate) {
    submitLoading.value = true
    const groupRelVOList = JSON.parse(JSON.stringify(tableData.value))
    groupRelVOList.forEach((element, index) => {
      element.inputParamGroupCode = `PG-${selectform.inputParamGroupCode}`
      element.sortNo = index
      delete element.id
      if (element.selectAssembly) {
        element.widgetCode = element.selectAssembly.finishedProductCode
      }
    })

    // const run =
    //   route.name === 'ActualInputEdit'
    //     ? ParamGroupAPI.upParamGroupVo
    //     : ParamGroupAPI.saveParamGroup
    try {
      const res = await ParamGroupAPI.upParamGroupVo({
        ...selectform,
        inputParamGroupCode: `PG-${selectform.inputParamGroupCode}`,
        inputParamGroupCateCode:
          typeof selectform.inputParamGroupCateCode === 'string'
            ? `${selectform.inputParamGroupCateCode}`
            : selectform.inputParamGroupCateCode[
                selectform.inputParamGroupCateCode.length - 1
              ],
        groupRelVOList
      })
      isSubmit.value = true

      console.log(res)

      if (res.code === 200) {
        emit('commit', true, {
          label: selectform.inputParamGroupName,
          value: 'PG-' + selectform.inputParamGroupCode,
          type: 'actuallyInput'
        })
      } else {
        emit('commit', false)
      }

      // route.name === 'ActualInputEdit'
      //   ? ElMessage.success('编辑成功')
      //   : ElMessage.success('提交成功')
      // if (res.code === 200) {
      //   if (route.name == 'ActualInputAppend') {
      //     useSubmit({ to: 'ActualInputList' })
      //   }
      //   router.push({
      //     name: 'ActualInputList'
      //   })
      // }
      submitLoading.value = false
    } catch (err) {
      submitLoading.value = false
      emit('commit', false)
    }
  }
}
const isSubmit = ref(false)
const isCopyValue = ref(props.nowNode.value)
onActivated(() => {
  // if (route.name != 'ActualInputDetail') {
  //   useBottomBar((h) => {
  //     return h('div', {}, [
  //       h(
  //         ElButton,
  //         {
  //           type: 'primary',
  //           loading: submitLoading.value,
  //           onClick() {
  //             submit()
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
  if (isCopyValue.value !== props.nowNode.value) {
    isCopyValue.value = props.nowNode.value
    init()
  } else {
    if (isSubmit.value) {
      init()
    }
  }
})
//获取入参项的类型名称
const getTypeName = (val) => {
  let arr = typeList.value.filter((i) => i.globalKey == val.togetherItemType)
  return arr[0].globalValue
}

const open = (val) => {
  if (val.togetherItemType == 'GC_FP_FORM') {
    window.open(
      `/quotation/formulaStrategy/form/detailsform?code=${val.togetherItemCode}`
    )
  } else if (val.togetherItemType == 'GC_FP_RANGE') {
    window.open(
      `/quotation/formulaStrategy/customInterval/detailsCustomIntervals?code=${val.togetherItemCode}`
    )
  } else if (val.togetherItemType == 'GC_FP_MODEL') {
    window.open(
      `/quotation/formulaStrategy/formCalculationModel/modelsdetailsAppend?code=${val.togetherItemCode}`
    )
  } else {
    window.open(`/quotation/dataSystem/function?code=${val.togetherItemCode}`)
  }
}
const checkFormula = (row) => {
  window.open(
    `/quotation/formulaStrategy/formula/detailsformula?code=${row.formulaCode}`
  )
}
const getTypeList = async () => {
  const res = await GlobalAPI.getGlobalList([15])
  actualList.value = res.data
}
const openAssembly = (val) => {
  rowData.value = val
  assemblyFlag.value = true
}
const saveAssembly = (selection) => {
  if (selection.length) {
    rowData.value.selectAssembly = selection[0]
  } else {
    rowData.value.selectAssembly = null
  }
  assemblyFlag.value = false
}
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
.el-tag.is-closable {
  padding-right: 5px;
  margin-bottom: 10px;
  margin-right: 10px;
}
.cell .el-tag {
  margin-right: 5px;
  margin-bottom: 5px;
}
.click {
  color: rgb(37, 99, 235);
  text-decoration: underline;
  cursor: pointer;
}

:deep(.el-tabs__item) {
  width: 134px !important;
}

:deep(.el-tabs--card > .el-tabs__header .el-tabs__item) {
  border-bottom: 1px solid #e4e5e6;
}

:deep(.el-tabs--card > .el-tabs__header .el-tabs__item.is-active) {
  border-bottom: 1px solid transparent; /* 保持高度 */
}

:deep(.el-tabs--card > .el-tabs__header) {
  border-bottom: none;
}
</style>

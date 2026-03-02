<template>
  <div>
    <div class="app-container">
      <el-row justify="center">
        <el-col :span="18">
          <div class="append-header">
            <router-link
              to="/formulaStrategy/customInterval/customIntervalList"
              style="display: flex"
              class="hover:text-blue-500 transition-colors"
            >
              <el-icon :size="24" style="margin: auto">
                <Back />
              </el-icon>
              <h2>
                {{
                  route.name === 'CustomIntervalsAppend'
                    ? '新增自定义区间'
                    : route.name === 'EditCustomInterval'
                      ? '编辑自定义区间'
                      : '详情定义区间'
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
                <el-form-item label="名称" prop="rangeName">
                  <el-input
                    v-model="selectform.rangeName"
                    :disabled="onlyready"
                    autofocus
                    maxlength="28"
                    show-word-limit
                    @input="capitalize"
                  />
                </el-form-item>

                <el-form-item label="分类" prop="rangeCateCode">
                  <el-tree-select
                    v-model="selectform.rangeCateCode"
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
                  <el-input
                    v-model="selectform.sortNo"
                    :disabled="onlyready"
                    autofocus
                  />
                </el-form-item>

                <el-form-item label="参数" prop="rangeParams">
                  <ElInputTag
                    v-model:value="selectform.rangeParams"
                    @removeTag="removeTag"
                    :disabled="onlyready"
                    :placeholder="
                      selectform.rangeParams.length === 0
                        ? '请先输入参数再新建情节'
                        : ''
                    "
                  />
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="编码" prop="rangeCode">
                  <el-input
                    v-model="selectform.rangeCode"
                    placeholder="输入名称后自动填充"
                    maxlength="28"
                    :disabled="onlyready || route.name == 'EditCustomInterval'"
                    show-word-limit
                  >
                    <template #prepend> PR- </template>
                  </el-input>
                </el-form-item>
                <el-form-item label="状态" prop="curStatus">
                  <el-radio-group
                    v-model="selectform.curStatus"
                    :disabled="onlyready"
                  >
                    <el-radio :label="0"> 启用 </el-radio>
                    <el-radio :label="-1"> 禁用 </el-radio>
                  </el-radio-group>
                </el-form-item>
                <el-form-item label="说明" prop="rangeDescription">
                  <el-input
                    v-model="selectform.rangeDescription"
                    :disabled="onlyready"
                    type="textarea"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <div class="attribute-type-container min-h-[150px]">
              <el-row justify="center">
                <el-col :span="24">
                  <el-form-item label-position="top" prop="rangeFormList">
                    <div class="flex w-full justify-between my-2">
                      <div class="text-base p-1 rounded tracking-widest">
                        情形列表
                      </div>
                      <div class="flex items-center justify-center">
                        <div class="controls mr-2 flex items-center">
                          <el-popover
                            placement="bottom-start"
                            trigger="click"
                            width="auto"
                          >
                            <template #reference>
                              <el-button
                                :disabled="onlyready"
                                type="primary"
                                link
                              >
                                更改顺序
                              </el-button>
                            </template>
                            <div
                              v-if="variables.tableData.length"
                              class="tag-wrapper sort"
                            >
                              <draggable
                                v-model="variables.tableData"
                                item-key="id"
                                @start="drag = true"
                                @end="drag = false"
                              >
                                <template #item="{ element }">
                                  <el-tag
                                    size="large"
                                    class="cursor-move overflow-hidden flex flex-col items-start mb-1"
                                  >
                                    <div
                                      class="flex items-center text-ellipsis"
                                    >
                                      <el-icon class="mr-1">
                                        <Menu />
                                      </el-icon>
                                      <el-tooltip
                                        class="box-item"
                                        effect="dark"
                                        :content="element.caseName"
                                        placement="top-start"
                                      >
                                        <div
                                          class="text-ellipsis truncate w-full max-w-[250px]"
                                        >
                                          {{ element.caseName }}
                                        </div>
                                      </el-tooltip>
                                    </div>
                                  </el-tag>
                                </template>
                              </draggable>
                            </div>
                            <div v-else>
                              <el-empty
                                description="请先添加情形"
                                style="--el-empty-padding: 10px"
                                :image-size="80"
                              />
                            </div>
                          </el-popover>
                        </div>
                        <el-button
                          :disabled="onlyready"
                          type="primary"
                          link
                          @click="opennewPlot()"
                        >
                          新建情节
                        </el-button>
                      </div>
                    </div>
                    <div class="table-wrapper">
                      <el-table
                        :data="variables.tableData"
                        style="width: 100%"
                        border
                        v-if="variables.tableData.length"
                      >
                        <el-table-column
                          prop="caseName"
                          width="200"
                          label="条件"
                        />
                        <el-table-column label="结果" show-overflow-tooltip>
                          <template #default="{ row }">
                            <el-tag v-if="row.formulaTogetherList.length == 0">
                              {{ row.resultValue }}
                            </el-tag>
                            <div v-else>
                              <el-tag
                                v-for="item in row.formulaTogetherList"
                                :key="item.formulaCode"
                                >{{ item.formulaName }}</el-tag
                              >
                            </div>
                          </template>
                        </el-table-column>

                        <el-table-column label="操作" width="150"
                          ><template #default="{ row, $index }">
                            <span class="btn" @click="editList(row, $index)"
                              >编辑</span
                            >
                            <span class="btn" @click="copyList(row)">复制</span>
                            <span class="btn del" @click="deleteList($index)"
                              >删除</span
                            >
                          </template></el-table-column
                        >
                      </el-table>
                    </div>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>
          </el-form>
          <div class="" v-if="route.name != 'CustomIntervalsAppend'">
            <div
              class="text-base p-1 rounded tracking-widest inline-block my-2"
            >
              关联的公式
            </div>
            <!-- <div style="margin-bottom: 10px; font-size: 14px">关联的公式</div> -->
            <CiteRel :code="route.query.code"></CiteRel>
          </div>
        </el-col>
      </el-row>
    </div>
    <!-- <el-row justify="center">
      <el-col :span="18"> </el-col>
    </el-row> -->

    <div style="margin-top: 40px" v-if="route.name == 'DetailsCustomIntervals'">
      <Log :code="route.query.code" :isGet="num"></Log>
    </div>
    <SaveData
      v-if="loadSetupDialog"
      :open="loadSetupDialog"
      @close="loadSetupDialog = false"
      name="RANGVALUE"
      @getData="loadSetup"
    ></SaveData>
    <newPlot
      v-if="dialogOpen.addData"
      :open="dialogOpen.addData"
      :objvalue="objvalue"
      :select-arr="selectform.rangeParams"
      :copyFlag="copyFlag"
      @close="dialogOpen.addData = false"
      @add-table="addTableItem"
    />
  </div>
</template>

<script setup lang="jsx">
import { deepClone } from '@/utils'
import { arrayToTree, addPropertyToTree, tobeinit } from '@/utils/dataProcess'
import { ElMessage, ElButton, ElLink } from 'element-plus'
import { useBottomBar, usePinyin } from '@qiyin/hooks'
import { useIndex } from './use-index'
import SaveData from '@/components/saveData/index.vue'
import ElInputTag from './InputTag.vue'
import newPlot from './newPlot.vue'
import { RangeCategoryAPI } from '@/api/system/index'
import { useRouter } from 'vue-router'
import draggable from 'vuedraggable'
import Log from '@/components/Log'
import RangeFormAPI from '@/api/__generated__/RangeForm'
import CiteRel from '@/components/CiteRel/index.vue'
import afterSubmit from '@/hooks/afterSubmit'
import { customPinyin, pinyin } from 'pinyin-pro'
const useSubmit = afterSubmit()
const dialogOpen = reactive({
  addData: false
})
const router = useRouter()
const state = reactive({})
const copyFlag = ref(false)
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})
// 存在localStorage的对话框展示
const loadSetupDialog = ref(false)
const submitLoading = ref(false)
const { selectform, variables, RangeAPI } = useIndex(state, props)
const route = useRoute()
const categories = ref([])
const objvalue = ref()
const first = ref(0)
const isEdit = ref(false)
const editIndex = ref()
const num = ref(0)
// 只能查看
const onlyready = computed(() => {
  return route.name === 'DetailsCustomIntervals'
})
// 表单名称
const formRef = ref()
const rules = {
  rangeName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  rangeCateCode: [
    {
      required: true,
      message: '缺少分类',
      trigger: 'blur'
    }
  ],
  rangeCode: [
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
  // rangeFormList: [{
  //   required: true, message: '缺少情形列表', trigger: 'blur'
  // }]
}

const capitalize = (val) => {
  if (route.name == 'CustomIntervalsAppend') {
    let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')
    selectform.rangeCode = pinyin(code, {
      toneType: 'none'
    })
      .replace(/\s/g, '')
      .toUpperCase()
  }
}
const removeTag = (val) => {
  const regex = /《([^》]+)》/ // 匹配书名号内的内容
  selectform.rangeParams = selectform.rangeParams.filter((i) => i != val)

  variables.tableData = variables.tableData.filter(
    (item) => item.caseName.match(regex)[1] !== val
  )
}
const opennewPlot = () => {
  isEdit.value = false
  copyFlag.value = false
  if (selectform.rangeParams.length === 0) {
    ElMessage.info('至少需要一条参数')
    return false
  }
  dialogOpen.addData = true
  objvalue.value = {}
}
if (route.name != 'DetailsCustomIntervals') {
  useBottomBar((h) => {
    return route.name === 'DetailsCustomIntervals'
      ? null
      : h('div', {}, [
          h(
            ElButton,
            {
              type: 'primary',
              loading: submitLoading.value,
              onClick() {
                saveVariable()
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

function loadSetup(setup) {
  Object.assign(selectform, setup.selectform)
  variables.tableData = setup.rangeFormList
  loadSetupDialog.value = false
}

function saveSetup() {
  const setup = {
    selectform,
    rangeFormList: variables.tableData
  }
  localStorage.setItem('RANGVALUE', JSON.stringify(setup))
  ElMessage.success('保存成功')
}
// 编辑情节数据
const editList = (row, i) => {
  if (!onlyready.value) {
    isEdit.value = true
    copyFlag.value = false
    editIndex.value = i

    const processData = row.rangeFormConditionListVO.map((item, index) => {
      if (item.condType === 'GC_COND_VALUE') {
        item.matchAttrValueName = item.attrLimitDisplayValue.split(',')
      }
      if (item.condType === 'GC_COND_FILTER') {
        item.filterAttrName = item.attrLimitDisplayValue.split(',')
      }
      const obj = {
        ...item,
        fid: index
      }
      return obj
    })

    row.rangeFormConditionListVO = processData

    objvalue.value = row
    dialogOpen.addData = true
  }
}
const copyList = (row) => {
  if (!onlyready.value) {
    isEdit.value = true

    copyFlag.value = true

    const processData = row.rangeFormConditionListVO.map((item, index) => {
      if (item.condType === 'GC_COND_VALUE') {
        item.matchAttrValueName = item.attrLimitDisplayValue.split(',')
      }
      if (item.condType === 'GC_COND_FILTER') {
        item.filterAttrName = item.attrLimitDisplayValue.split(',')
      }
      const obj = {
        ...item,
        fid: index
      }
      return obj
    })

    row.rangeFormConditionListVO = processData

    objvalue.value = row
    dialogOpen.addData = true
  }
}
// 删除情节数据
const deleteList = (i) => {
  if (!onlyready.value) {
    variables.tableData.splice(i, 1)
  }
}
// 初始化分类的树数据
async function init() {
  const res = await RangeCategoryAPI.getRangeCategoryList()
  const tree = arrayToTree(res.data, 'rangeCateCode')
  addPropertyToTree(tree, 'cateName', 'rangeCateCode')
  categories.value = tree

  // 数据回显
  if (route.query.code) {
    isSubmit.value = false
    const code = route.query.code
    const res = await RangeAPI.getRange({ code })
    const {
      rangeCode,
      rangeName,
      rangeCateCode,
      sortNo,
      rangeParams,
      rangeDescription,
      curStatus,
      rangeFormList,
      isDel,
      updateVersion
    } = res.data
    const attIdrangeFormList = rangeFormList.map((item, index) => {
      if (item.profitItemList.length) {
        item.profitItemList.forEach((i) => {
          i.resultValue = i.resultValue / 100
        })
      }
      return {
        rowId: index, // 这里应该存时间会比较好,后面需要把换成Day.js的时间字符串
        ...item
      }
    })
    selectform.rangeCode = rangeCode.slice(3)
    selectform.rangeName = rangeName
    selectform.rangeCateCode = rangeCateCode
    selectform.sortNo = sortNo
    selectform.rangeParams = rangeParams.split(',')
    selectform.rangeDescription = rangeDescription
    selectform.curStatus = curStatus
    variables.tableData = attIdrangeFormList

    // 不会操作的值 但是在编辑的时候需要用到
    selectform.isDel = isDel
    selectform.updateVersion = updateVersion
  }

  const setup = localStorage.getItem('RANGVALUE')
  if (setup && route.name === 'CustomIntervalsAppend')
    loadSetupDialog.value = true
  if (route.query.cate) {
    selectform.rangeCateCode = route.query.cate
  }
  if (route.name != 'CustomIntervalsAppend') {
    num.value += 1
  }
}

// 接受条件的值
const addTableItem = async (data) => {
  console.log(data)
  if (isEdit.value) {
    if (copyFlag.value) {
      data.sortNo = variables.tableData.length + 1
      variables.tableData.push(data)
    } else {
      variables.tableData[editIndex.value] = data
    }
  } else {
    variables.tableData.push(data)
  }

  if (route.name == 'CustomIntervalsAppend' && first.value == 0) {
    if (data.rangeFormConditionListVO[0].condType === 'GC_COND_DEFAULT') return
    first.value += 1
    let obj = {
      resultType: 'GC_RT_VALUE',
      resultCode: '',
      resultName: '',
      resultValue: 0,
      sortNo: variables.tableData.length + 1,
      rangeFormConditionListVO: [
        {
          fid: 0,
          rangeFormParam: selectform.rangeParams[0],
          condType: 'GC_COND_DEFAULT',
          matchText: '',
          matchAttrCode: '',
          matchRangeStart: '',
          matchRangeStop: '',
          matchAttrValue: '',
          rangeFromOtherParam: '',
          rangeFormSymbol: '',
          matchAttrValueName: []
        }
      ]
    }
    const res = await RangeFormAPI.generateName(obj)
    variables.tableData.push(res.data)
  }
}

// 新增自定义区间
async function saveVariable() {
  const valid = await formRef.value.validate()
  if (!valid) return false

  if (variables.tableData.length == 0)
    return ElMessage.error('自定义区间至少需要一条情形')
  submitLoading.value = true
  const temp = deepClone(variables.tableData)

  const attrangeCode = temp.map((item) => {
    // 复制的时候不能存在id和formId的值
    item.profitItemList.forEach((i) => {
      i.resultValue = i.resultValue * 100
    })
    if (route.name !== 'EditCustomInterval') {
      item.id = ''
    }
    if (item.rangeFormConditionListVO) {
      item.rangeFormConditionListVO.map((o) => {
        // 复制的时候不能存在id和formId的值
        if (route.name !== 'EditCustomInterval') {
          o.id = ''
          o.formId = ''
        }
      })
    }
    return {
      ...item,
      rangeCode: `PR-${selectform.rangeCode}`
    }
  })

  let obj = {
    ...selectform,
    rangeFormList: attrangeCode,
    rangeCateCode:
      typeof selectform.rangeCateCode === 'string'
        ? selectform.rangeCateCode
        : selectform.rangeCateCode[selectform.rangeCateCode.length - 1],
    rangeParams: selectform.rangeParams.join(),
    rangeCode: `PR-${selectform.rangeCode}`
  }
  try {
    if (route.name == 'EditCustomInterval') {
      const res = await RangeAPI.upRange(obj)
      isSubmit.value = true
      ElMessage.success('编辑成功')
    } else {
      const res = await RangeAPI.saveRange(obj)
      if (res.code == 200) {
        useSubmit({ to: 'CustomIntervalList' })
        ElMessage.success('提交成功')
      }
    }

    router.push({ name: 'CustomIntervalList' })
    submitLoading.value = false
  } catch (err) {
    submitLoading.value = false
  }
}
const isSubmit = ref(false)
const isCopyValue = ref(route.query.code)
onActivated(() => {
  // if (route.name != 'DetailsCustomIntervals') {
  //   useBottomBar((h) => {
  //     return h('div', {}, [
  //       h(
  //         ElButton,
  //         {
  //           type: 'primary',
  //           loading: submitLoading.value,
  //           onClick() {
  //             saveVariable()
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

  if (isCopyValue.value !== route.query.code) {
    isCopyValue.value = route.query.code

    init()
  } else {
    if (isSubmit.value) {
      init()
    }
  }
})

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
  border: 1px solid #cccccc;
  padding: 14px 40px;
  position: relative;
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
  .disabledBtn {
  }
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
  margin-right: 10px;
  cursor: pointer;
}
.del {
  color: red;
}
.sortNo {
  position: absolute;
  top: 20px;
  right: 112px;
}
</style>

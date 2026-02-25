<template>
  <div>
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
            <el-col :span="11">
              <el-form-item label="名称" prop="formModelName">
                <el-input
                  ref="formRefName"
                  v-model="form.formModelName"
                  :disabled="onlyready"
                  autofocus
                  maxlength="28"
                  show-word-limit
                  @input="uppercase"
                />
              </el-form-item>
              <el-form-item label="分类" prop="formModelCate">
                <el-tree-select
                  v-model="form.formModelCate"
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
              <el-form-item label="类型" prop="modelKey">
                <el-select
                  v-model="form.modelKey"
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
            </el-col>
            <el-col :span="11">
              <el-form-item label="编码" prop="formModelCode">
                <el-input
                  v-model="form.formModelCode"
                  :disabled="onlyready || route.name == 'ModelseditAppend'"
                  placeholder="输入名称后自动填充"
                  maxlength="28"
                  show-word-limit
                >
                  <template #prepend> FM- </template>
                </el-input>
              </el-form-item>

              <el-form-item label="说明" prop="formModelDescription">
                <el-input
                  v-model="form.formModelDescription"
                  :disabled="onlyready"
                  type="textarea"
                />
              </el-form-item>
              <el-form-item label="状态" prop="curStatus">
                <el-radio-group v-model="form.curStatus" :disabled="onlyready">
                  <el-radio :label="0" size="large"> 启用 </el-radio>
                  <el-radio :label="-1" size="large"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row justify="center" v-if="needSumbit">
            <el-col :span="24">
              <el-form-item label-width="0">
                <div class="table-operations">
                  <el-popover placement="bottom" trigger="click">
                    <template #reference>
                      <el-button
                        class="sort"
                        :disabled="onlyready"
                        type="primary"
                        link
                      >
                        更改顺序
                      </el-button>
                    </template>
                    <div v-if="tableData.length" class="tag-wrapper sort">
                      <draggable
                        v-model="tableData"
                        item-key="formCode"
                        @start="drag = true"
                        @end="drag = false"
                      >
                        <template #item="{ element }">
                          <el-tag
                            size="large"
                            class="w-full cursor-move mb-1 overflow-hidden"
                            style="justify-content: left"
                          >
                            <div class="flex items-center text-ellipsis">
                              <el-icon class="mr-1">
                                <Menu />
                              </el-icon>
                              <el-tooltip
                                class="box-item"
                                effect="dark"
                                :content="element.formName"
                                placement="top-start"
                              >
                                <div class="text-ellipsis truncate w-20">
                                  {{ element.formName }}
                                </div>
                              </el-tooltip>
                            </div>
                          </el-tag>
                        </template>
                      </draggable>
                    </div>
                    <div v-else>
                      <el-empty
                        description="请先添加表单"
                        style="--el-empty-padding: 10px"
                        :image-size="80"
                      />
                    </div>
                  </el-popover>
                  <el-link
                    type="success"
                    :disabled="onlyready"
                    @click="opentransferfun"
                  >
                    选择表单
                  </el-link>

                  <el-link
                    type="danger"
                    :disabled="onlyready"
                    @click="deleteList"
                  >
                    批量删除
                  </el-link>
                </div>
                <div class="table-wrapper">
                  <el-table
                    :data="tableData"
                    border
                    style="width: 100%"
                    @selection-change="handleSelectionChange"
                  >
                    <el-table-column type="selection" width="45" />
                    <el-table-column prop="formCode" label="编码" width="120" />
                    <el-table-column prop="formName" label="名称" width="120" />
                    <el-table-column prop="attributelist" label="内容列表"
                      ><template #default="{ row }"
                        ><el-tag v-for="item in row.attributelist">{{
                          item.attrName
                        }}</el-tag></template
                      ></el-table-column
                    >
                    <el-table-column prop="sort" label="排序" width="60" />
                    <el-table-column
                      label="操作"
                      :disabled="onlyready"
                      width="120"
                    >
                      <template #default="scope">
                        <span
                          :class="{ btn: !onlyready, no: onlyready }"
                          @click="delForm(scope.$index)"
                          >移除</span
                        >
                      </template>
                    </el-table-column>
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
        v-if="needSumbit"
        type="primary"
        @click="save"
        style="width: 375px; margin-top: 30px"
        v-loading="submitLoading"
        >提交</el-button
      ></el-row
    >
    <SelectForm
      v-if="transferDialogOpen"
      :open="transferDialogOpen"
      @close="transferDialogOpen = false"
      @save="setTableData"
      :defaultCodes="tableData"
    ></SelectForm>
  </div>
</template>

<script setup name="addModel" lang="jsx">
import SelectForm from '@/components/SelectForm/index.vue'
import { ElMessage, ElButton, ElLink } from 'element-plus'
import { useRouter, useRoute } from 'vue-router'
import { pinyin } from 'pinyin-pro'
import GlobalAPI from '@/api/__generated__/Global'
import {
  useIndex,
  topSelection,
  formModelCode,
  bottomTabledata
} from './use-index'
import { onMounted } from 'vue'
import draggable from 'vuedraggable'
import { cloneDeep } from 'lodash-es'
const router = useRouter()
const transferDialogOpen = ref(false)
// 只能查看
const onlyready = ref(false)
const state = reactive({})
const props = defineProps({
  needSumbit: {
    type: Boolean,
    default: true
  }
})
const {
  form,
  saveForm,
  CategoryAList,
  getFormCateList,
  queryData,
  updateForm
} = useIndex(state, props)
const route = useRoute()
const { getGlobalList } = GlobalAPI

const tableData = ref([])

const formRef = ref(null)
const selection = ref([])
const loadSetupDialog = ref(false)
const submitLoading = ref(false)
const typeList = ref([])
const rules = reactive({
  formModelName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  formModelCate: [
    {
      required: true,
      message: '缺少分类',
      trigger: 'blur'
    }
  ],
  formModelCode: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ],

  modelKey: [
    {
      required: true,
      message: '缺少类型',
      trigger: 'blur'
    }
  ]
})
onMounted(() => {
  typeList.value.map((item) => {
    if (item.globalKey == form.modelKey) {
      form.modelKey = item.globalValue
    }
  })
})
// 表格 prop
const followTableTitle = [
  { type: 'selection', align: 'left' },
  { prop: 'formCode', align: 'left', label: '编码' },
  { prop: 'formName', align: 'left', label: '名称 ' },
  {
    prop: 'attributelist',
    align: 'left',
    label: '内容列表 ',
    render: (row) => {
      return (
        <div>
          {row.attributelist?.map((item, index) => {
            return (
              <el-tag class="mx-1" key={index}>
                {item?.attrName}
              </el-tag>
            )
          })}
        </div>
      )
    }
  },

  {
    prop: 'setting',
    label: '操作',
    render: (row) => {
      return (
        <div className={`table-op ${onlyready.value ? 'disabledBtn' : ''}`}>
          <el-button
            disabled={onlyready.value}
            type="danger"
            text
            onClick={() => {
              del(row)
            }}
          >
            {' '}
            删除
          </el-button>
        </div>
      )
    }
  }
]
const getType = async () => {
  const { data } = await getGlobalList([11])
  typeList.value = data
  typeList.value = typeList.value.filter((i) => i.globalKey != 'GC_ML_BOX')
}
getType()
const opentransferfun = () => {
  transferDialogOpen.value = true
}
// 当页面为详情的状况下 下面的按钮不给它

const emit = defineEmits()

function saveSetup() {
  const setup = {
    form,
    table: tableData.value,
    topdata: topSelection.value
  }

  localStorage.setItem('FORMMODELCODE', JSON.stringify(setup))
  ElMessage.success('保存成功')
}
const del = (row) => {
  const index = tableData.value.findIndex((item) => item === row)
  tableData.value.splice(index, 1)
}

const deleteList = () => {
  tableData.value = tableData.value.filter(
    (item1) =>
      !selection.value.some((item2) => item1.formCode === item2.formCode)
  )
}
async function init() {
  await getFormCateList()
}
watch(
  () => tableData.value,
  () => {
    console.log(1)
    tableData.value.map((item, index) => {
      item.sort = index
    })
  },
  {
    deep: true
  }
)
async function save() {
  const valid = await formRef.value.validate()
  if (!valid) return false

  submitLoading.value = true
  const obj = {
    ...form,
    priceFormList: tableData.value,
    formModelLinkAttrName: topSelection.value[0]?.attrName,
    formModelLinkAttrCode: topSelection.value[0]?.attrCode,
    attrConfigKey: topSelection.value[0]?.configKey,
    formModelCode: `FM-${form.formModelCode}`,
    formModelCate:
      typeof form.formModelCate === 'string'
        ? form.formModelCate
        : form.formModelCate[form.formModelCate.length - 1]
  }

  if (props.needSumbit) {
    // 需要提交时，判断是否有表单数据
    if (tableData.value.length) {
      try {
        const res = await saveForm(obj)
        if (res.code == 200) {
          ElMessage.success('添加成功')
        }
        emit('close', obj)
        submitLoading.value = false
      } catch (e) {
        submitLoading.value = false
      }
    } else {
      submitLoading.value = false
      ElMessage.error('请选择关联表单')
    }
  } else {
    // 不需要提交时，直接调用接口并抛出结果
    try {
      const res = await saveForm(obj)
      submitLoading.value = false
      // ✅ 构造一个统一格式的成功结果
      return {
        code: res?.code || 200,
        msg: res?.msg || '操作成功',
        data: cloneDeep(form)
      }
    } catch (e) {
      submitLoading.value = false
      const errorData = e?.result || e?.data || e
      const errorMsg = errorData?.msg || errorData?.message || '接口请求失败'
      const errorCode = errorData?.code || 500
      return { code: errorCode, msg: errorMsg }
    }
  }
}

const setForm = (val) => {
  if (val) {
    Object.assign(form, val)
    if (form.formModelName) {
      uppercase(form.formModelName)
    }
  }
}

const setTableData = (selection) => {
  transferDialogOpen.value = false
  tableData.value = selection
}
function loadSetup() {
  let setup
  try {
    setup = JSON.parse(localStorage.getItem('FORMMODELCODE'))
  } catch (e) {
    removeSetup()
    ElMessage.error('读取保存失败')
    loadSetupDialog.value = false
  }

  tableData.value = setup.table
  Object.assign(form, setup.form)
  topSelection.value = setup.topdata
}

function removeSetup() {
  localStorage.removeItem('FORMMODELCODE')
}
const delForm = (i) => {
  if (!onlyready.value) {
    tableData.value.splice(i, 1)
  }
}
const uppercase = (val) => {
  form.formModelCode = pinyin(val, { pattern: 'first', type: 'array' })
    .join('')
    .toUpperCase()
}
init()
const handleSelectionChange = (val) => {
  selection.value = val
}

defineExpose({ save, form, setForm })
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
.btn {
  cursor: pointer;
}
.no {
  cursor: not-allowed;
}
</style>

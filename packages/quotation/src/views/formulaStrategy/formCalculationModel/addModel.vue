<template>
  <div class="app-container">
    <el-row justify="center">
      <el-col :span="18">
        <div class="append-header">
          <router-link
            to="/formulaStrategy/formCalculationModel/modelsList"
            style="display: flex"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              {{
                route.name === 'ModelsAppend'
                  ? '新增表单模型'
                  : route.name === 'ModelseditAppend'
                  ? '编辑表单模型'
                  : '表单模型详情'
              }}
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
                <el-input v-model="form.sort" :disabled="onlyready" />
              </el-form-item>
              <el-form-item label="类型" prop="modelKey">
                <el-select
                  v-model="form.modelKey"
                  class="w-full"
                  placeholder="请选择类型"
                  :disabled="onlyready || editFlag"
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
            <el-col :span="10">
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
                  <el-radio :label="0"> 启用 </el-radio>
                  <el-radio :label="-1"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row justify="center">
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
                    <el-table-column prop="formCode" label="编码" width="180" />
                    <el-table-column prop="formName" label="名称" width="180" />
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
                      width="120"
                      :disabled="onlyready"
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
        <div class="my-4" v-if="route.name != 'ModelsAppend'">
          <div style="margin-bottom: 10px; font-size: 14px">关联的公式</div>
          <CiteRel :code="route.query.code"></CiteRel>
        </div>
      </el-col>
    </el-row>

    <div style="margin-top: 40px" v-if="route.name == 'ModelsdetailsAppend'">
      <Log :code="route.query.code" :isGet="num"></Log>
    </div>
    <SaveData
      v-if="loadSetupDialog"
      :open="loadSetupDialog"
      @close="loadSetupDialog = false"
      name="FORMMODELCODE"
      @getData="loadSetup"
    ></SaveData>
    <SelectForm
      v-if="transferDialogOpen"
      :open="transferDialogOpen"
      @close="transferDialogOpen = false"
      @save="setTableData"
      :defaultCodes="JSON.parse(JSON.stringify(tableData))"
    ></SelectForm>
  </div>
</template>

<script setup lang="jsx">
import SelectForm from '@/components/SelectForm/index.vue'
import SaveData from '@/components/saveData/index.vue'
import Log from '@/components/Log'
import { ElMessage, ElButton, ElLink } from 'element-plus'
import { useBottomBar } from '@qiyin/hooks'
import { useRouter, useRoute } from 'vue-router'
import { pinyin } from 'pinyin-pro'
import GlobalAPI from '@/api/__generated__/Global'
import {
  useIndex,
  topSelection,
  formModelCode,
  bottomTabledata
} from './use-index'
import CiteRel from '@/components/CiteRel/index.vue'
import { onMounted } from 'vue'
import afterSubmit from '@/hooks/afterSubmit'
import draggable from 'vuedraggable'
const useSubmit = afterSubmit()
const router = useRouter()
const transferDialogOpen = ref(false)
// 只能查看
const onlyready = computed(() => {
  return route.name === 'ModelsdetailsAppend'
})
const state = reactive({})
const props = defineProps({})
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
const editFlag = ref(false)
const num = ref(0)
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

const getType = async () => {
  const { data } = await getGlobalList([11])
  typeList.value = data
  typeList.value = typeList.value.filter((i) => i.globalKey != 'GC_ML_BOX')
}
getType()
const opentransferfun = () => {
  bottomTabledata.value = tableData.value
  transferDialogOpen.value = true
}
// 当页面为详情的状况下 下面的按钮不给它
if (route.name != 'ModelsdetailsAppend') {
  useBottomBar((h) => {
    return route.name === 'ModelsdetailsAppend'
      ? null
      : h('div', {}, [
          h(
            ElButton,
            {
              type: 'primary',
              loading: submitLoading.value,
              onClick() {
                save()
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

const emit = defineEmits(['on-submit'])

function saveSetup() {
  const setup = {
    form,
    table: tableData.value,
    topdata: topSelection.value
  }

  localStorage.setItem('FORMMODELCODE', JSON.stringify(setup))
  ElMessage.success('保存成功')
}

const deleteList = () => {
  tableData.value = tableData.value.filter(
    (item1) =>
      !selection.value.some(
        (item2) => item1.formAttributeCode === item2.formAttributeCode
      )
  )
}
async function init() {
  if (route.name == 'ModelsAppend') {
    topSelection.value = []
  } else {
    num.value += 1
  }
  if (route.name == 'ModelseditAppend') {
    editFlag.value = true
  }
  if (route.query.code) {
    isSubmit.value = false
    const isdata = await queryData(route.query.code)
    tableData.value = isdata.tableData
  }
  await getFormCateList()
  const setup = localStorage.getItem('FORMMODELCODE')
  if (setup && route.name === 'ModelsAppend') loadSetupDialog.value = true
  if (route.query.cate) {
    form.formModelCate = route.query.cate
  }
}

async function save() {
  const valid = await formRef.value.validate()

  if (!valid) return false

  if (tableData.value.length) {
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
    try {
      if (route.name == 'ModelseditAppend') {
        await updateForm(obj)
        isSubmit.value = true
        router.push({ path: 'modelsList' })
      } else {
        const res = await saveForm(obj)
        if (res.code == 200) {
          useSubmit({ to: 'ModelsList' })
        }
      }
      submitLoading.value = false
    } catch (err) {
      submitLoading.value = false
    }
  } else {
    ElMessage.error('请选择关联表单')
    submitLoading.value = false
  }
}

const setTableData = (val) => {
  transferDialogOpen.value = false
  tableData.value = val
}
watch(
  () => tableData.value,
  () => {
    tableData.value.map((item, index) => {
      item.sort = index
    })
  },
  {
    deep: true
  }
)
function loadSetup(setup) {
  tableData.value = setup.table
  Object.assign(form, setup.form)
  topSelection.value = setup.topdata
  loadSetupDialog.value = false
}

const delForm = (i) => {
  if (!onlyready.value) {
    tableData.value.splice(i, 1)
  }
}
const uppercase = (val) => {
  if (route.name == 'ModelsAppend') {
    form.formModelCode = pinyin(val, { pattern: 'first', type: 'array' })
      .join('')
      .toUpperCase()
  }
}
const isSubmit = ref(false)
const isEditValue = ref(route.query.code)
onActivated(() => {
  // if (route.name != "ModelsdetailsAppend") {
  //   useBottomBar((h) => {
  //     return h("div", {}, [
  //       h(
  //         ElButton,
  //         {
  //           type: "primary",
  //           loading: submitLoading.value,
  //           onClick() {
  //             save();
  //           },
  //         },
  //         { default: () => "提交" }
  //       ),
  //       h(
  //         ElButton,
  //         {
  //           onClick() {
  //             saveSetup();
  //           },
  //         },
  //         { default: () => "保存" }
  //       ),
  //     ]);
  //   });
  // }

  if (isEditValue.value !== route.query.code) {
    isEditValue.value = route.query.code
    init()
  } else {
    if (isSubmit.value) {
      init()
    }
  }
})

init()
const handleSelectionChange = (val) => {
  selection.value = val
}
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

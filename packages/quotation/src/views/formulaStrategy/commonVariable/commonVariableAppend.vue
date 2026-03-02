<template>
  <div class="app-container">
    <el-row justify="center">
      <el-col :span="18">
        <div class="append-header">
          <router-link
            to="/formulaStrategy/commonVariable/commonVariablelist"
            style="display: flex"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              {{
                route.name === 'CommonVariableAppend'
                  ? '新增公共变量'
                  : route.name === 'EditCommonVariableAppend'
                    ? '编辑公共变量'
                    : '详情公共变量'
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
              <el-form-item label="名称" prop="publicVariableName">
                <el-input
                  v-model="selectform.publicVariableName"
                  :disabled="onlyready"
                  autofocus
                  maxlength="28"
                  show-word-limit
                  @input="capitalize"
                />
              </el-form-item>
              <el-form-item label="数值" prop="publicVariableRealValue">
                <el-input
                  v-model="selectform.publicVariableRealValue"
                  :disabled="onlyready"
                  autofocus
                  maxlength="28"
                  show-word-limit
                />
              </el-form-item>
              <el-form-item label="分类" prop="variableCateCode">
                <el-tree-select
                  v-model="selectform.variableCateCode"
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
              <el-form-item label="编码" prop="publicVariableCode">
                <el-input
                  v-model="selectform.publicVariableCode"
                  :disabled="
                    onlyready || route.name == 'EditCommonVariableAppend'
                  "
                  placeholder="输入名称后自动填充"
                  maxlength="28"
                  show-word-limit
                >
                  <template #prepend> PV- </template>
                </el-input>
              </el-form-item>
              <el-form-item label="单位" prop="publicVariableUnit">
                <el-select
                  v-model="selectform.publicVariableUnit"
                  class="unit"
                  size="default"
                  :disabled="onlyready"
                >
                  <el-option
                    v-for="item in unitList"
                    :key="item.globalKey"
                    :label="item.globalValue"
                    :value="item.globalKey"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="说明" prop="variableDescription">
                <el-input
                  v-model="selectform.variableDescription"
                  :disabled="onlyready"
                  type="textarea"
                />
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
            </el-col>
          </el-row>
        </el-form>
      </el-col>
      <SaveData
        v-if="loadSetupDialog"
        :open="loadSetupDialog"
        @close="loadSetupDialog = false"
        :name="SETUP_COMMON_KEY"
        @getData="loadSetup"
      ></SaveData>
    </el-row>
    <el-row justify="center">
      <el-col :span="18">
        <div v-if="route.name != 'DetailsVariableAppend'">
          <div class="font-sans text-base my-2">关联的公式</div>
          <CiteRel
            :code="
              route.query.row
                ? JSON.parse(route.query.row)?.publicVariableCode
                : ''
            "
          ></CiteRel>
        </div>
      </el-col>
    </el-row>
    <el-row justify="center">
      <el-col :span="18">
        <div
          style="margin-top: 40px"
          v-if="route.name == 'CommonVariableAppend'"
        >
          <Log
            :code="
              route.query.row
                ? JSON.parse(route.query.row)?.publicVariableCode
                : ''
            "
            :isGet="num"
          ></Log>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { ElMessage, ElButton, ElLink } from 'element-plus'
import { useBottomBar, usePinyin, useReload } from '@qiyin/hooks'
import { useIndex } from './use-index'
import { useRouter } from 'vue-router'
import SaveData from '@/components/saveData/index.vue'
import CiteRel from '@/components/CiteRel/index.vue'
import Log from '@/components/Log'
import PriceFormAPI from '@/api/__generated__/PriceForm.ts'
import { PriceVariableAPI } from '@/api/__generated__'
import afterSubmit from '@/hooks/afterSubmit'
import { customPinyin, pinyin } from 'pinyin-pro'
import to from 'await-to-js'

const useSubmit = afterSubmit()
const state = reactive({})
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})
const router = useRouter()
const submitLoading = ref(false)
const { PriceVariableCategoryAPI, CommonVariableAPI, selectform } = useIndex(
  state,
  props
)
const route = useRoute()
const unitList = ref([])
const editForm = ref()
const categories = ref([])
const num = ref(0)
// 只能查看
const onlyready = computed(() => {
  return route.name === 'DetailsVariableAppend'
})
// 表单名称
const formRef = ref()
const rules = reactive({
  publicVariableName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  publicVariableRealValue: [
    {
      required: true,
      message: '缺少数值',
      trigger: 'blur'
    }
  ],
  variableCateCode: [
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
  publicVariableCode: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ],
  publicVariableUnit: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ]
})

useBottomBar((h) => {
  return route.name === 'DetailsVariableAppend'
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

const loadSetupDialog = ref(false)
const SETUP_COMMON_KEY = 'commonVariable_setup'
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

function loadSetup(setup) {
  Object.assign(selectform, setup.selectform)
  loadSetupDialog.value = false
}

function saveSetup() {
  const setup = {
    selectform
  }
  localStorage.setItem(SETUP_COMMON_KEY, JSON.stringify(setup))
  ElMessage.success('保存成功')
}

// 初始化分类的树数据
async function init() {
  const res = await PriceVariableCategoryAPI.variableCategoryList()
  const tree = arrayToTree(res.data, 'cateVariableCode')
  addPropertyToTree(tree, 'cateName', 'cateVariableCode')
  categories.value = tree
  getUnitList()

  if (route.query.row) {
    const data = JSON.parse(route.query.row)

    const [err, res] = await to(
      PriceVariableAPI.saveVariable2({
        publicVariableCode: data.publicVariableCode
      })
    )

    if (!err) {
      editForm.value = res.data
      isCopyValue.value = res.data.publicVariableCode
      Object.assign(selectform, res.data)
      selectform.publicVariableCode = selectform.publicVariableCode.substring(3)
      selectform.curStatus = parseInt(selectform.curStatus)
    }
  } else {
    if (localStorage.getItem(SETUP_COMMON_KEY)) {
      loadSetupDialog.value = true
    }

    if (route.query.cate) {
      selectform.variableCateCode = route.query.cate
    }
  }
  if (route.name != 'CommonVariableAppend') {
    num.value += 1
  }
}
const getUnitList = async () => {
  const res = await PriceFormAPI.getAttrConfig({ num: 2 })
  unitList.value = res.data
}
async function saveVariable() {
  const validate = await formRef.value.validate()
  //   if (editForm) {
  //     selectform.variableCateCode = selectform.variableCateCode.split('VC-')[1]
  //   }

  if (validate) {
    submitLoading.value = true
    try {
      if (route.name == 'EditCommonVariableAppend') {
        const res = await CommonVariableAPI.upVariable({
          ...selectform,
          publicVariableCode: `PV-${selectform.publicVariableCode}`,
          variableCateCode:
            typeof selectform.variableCateCode === 'string'
              ? `${selectform.variableCateCode}`
              : selectform.variableCateCode[
                  selectform.variableCateCode.length - 1
                ]
        })
        isSubmit.value = true
        ElMessage.success('编辑成功')
      } else {
        const res = await CommonVariableAPI.saveVariable({
          ...selectform,
          publicVariableCode: `PV-${selectform.publicVariableCode}`,
          variableCateCode:
            typeof selectform.variableCateCode === 'string'
              ? `${selectform.variableCateCode}`
              : selectform.variableCateCode[
                  selectform.variableCateCode.length - 1
                ]
        })
        if (res.code == 200) {
          useSubmit({ to: 'CommonVariablelist' })
          ElMessage.success('新增成功')
        }
      }

      router.push({ name: 'CommonVariablelist' })
      submitLoading.value = false
    } catch (err) {
      submitLoading.value = false
    }
  }
}
const isSubmit = ref(false)
const isCopyValue = ref()
// onActivated(() => {
//   // if (route.name != 'DetailsVariableAppend') {
//   //   useBottomBar((h) => {
//   //     return h('div', {}, [
//   //       h(
//   //         ElButton,
//   //         {
//   //           type: 'primary',
//   //           loading: submitLoading.value,
//   //           onClick() {
//   //             saveVariable()
//   //           }
//   //         },
//   //         { default: () => '提交' }
//   //       ),
//   //       h(
//   //         ElButton,
//   //         {
//   //           onClick() {
//   //             saveSetup()
//   //           }
//   //         },
//   //         { default: () => '保存' }
//   //       )
//   //     ])
//   //   })
//   // }
//   if (route.query.row) {
//     let data = JSON.parse(route.query.row)
//     if (isCopyValue.value !== data.publicVariableCode) {
//       isCopyValue.value = data.publicVariableCode
//       // editForm.value = route.query
//       init()
//     } else {
//       if (isSubmit.value) {
//         isSubmit.value = false
//         selectform.updateVersion += 1
//       }
//     }
//   }
// })

useReload('row', () => {
  init()
})
onMounted(() => {
  init()
})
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
.unit {
  width: 100%;
  margin: 0;
}
</style>

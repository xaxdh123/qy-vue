<template>
  <div class="flex w-full items-center">
    <el-form
      ref="formRef"
      :inline="true"
      :model="formData"
      :rules="rules"
      label-position="top"
      class="w-full"
    >
      <el-form-item label="关联表" prop="relationTable">
        <el-select
          filterable
          v-model="formData.relationTable"
          placeholder="请选择"
          @change="changeKeyTpe"
        >
          <el-option
            v-for="item in Object.keys(relationTable)"
            :label="item"
            :value="item"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="字段" prop="fieldName">
        <el-select
          filterable
          v-model="formData.fieldName"
          placeholder="请输入字段"
          class="w-200px"
          @change="handleFieldChange"
        >
          <el-option
            v-for="[label, value] in Object.entries(
              relationTable[formData.relationTable] ?? []
            )"
            :key="value"
            :label="label"
            :value="value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="操作符">
        <div class="flex items-center">
          <div
            v-for="(itemO, indexO) in operator"
            :key="itemO.value"
            class="cursor-pointer flex items-center justify-center pl-2 pr-2 h-[30px] rounded-[2px] text-[14px] bg-gray-50 mr-3 last:mr-0 hover:bg-blue-100 hover:text-blue-400"
            :class="
              navIndex === indexO ? 'bg-blue-200 text-blue-400 font-bold' : ''
            "
            @click="selectIndex(indexO, itemO.value)"
          >
            {{ itemO.label }}
          </div>
        </div>
      </el-form-item>

      <el-form-item label="内容" prop="value" class="grow">
        <div class="flex items-center w-full">
          <!-- <el-select
            filterable
            v-model="value"
            placeholder="请选择条件值"
            class="w-160px"
          >
            <el-option :key="2" :label="2223" :value="222" />
          </el-select> -->
          <el-input
            class="w-full"
            v-model="formData.value"
            placeholder="请输入字符串、范围、正则、JSON等"
          />
          <div class="ml-2">
            <el-button
              v-if="showSelectorBtn"
              type="primary"
              @click="handleSelect"
              >选择器</el-button
            >
          </div>
        </div>
      </el-form-item>
      <el-form-item label="操作">
        <el-button type="primary" plain @click="addCondition"> 添加 </el-button>
      </el-form-item>
    </el-form>
  </div>

  <div>
    <qy-table
      ref="tableRef"
      v-loading="loading"
      :data="list"
      border
      height="100%"
      tooltip-effect="dark"
      row-key="produceFlowId"
    >
      <cols />
    </qy-table>
  </div>
</template>

<script lang="jsx" setup>
import { useCol, useCreateInstance } from '@qiyin/hooks'
import { ref, reactive, watch } from 'vue'
import { S3API } from '@api/index' //  getS3FlagRuleField
import to from 'await-to-js'
import SelectShops from '@/components/selectShops'
import ConditionSelector from './condition-select'
import { ElMessage } from 'element-plus'

const list = ref([])
const formRef = ref(null)
const formData = ref({})
const value = ref()
const navIndex = ref(0)
const loading = ref(false)
const tableRef = ref(null)
const relationTable = ref([])
const query = reactive({
  page: 1,
  pageSize: 20
})
const showSelectorBtn = ref(false)

const conditionSelector = new ConditionSelector()

const props = defineProps({
  conditionList: {
    type: Array,
    default: () => []
  }
})

const operator = ref([
  { label: '等于', value: '=' },
  { label: '不等于', value: '!=' },
  { label: '大于', value: '>' },
  { label: '小于', value: '<' },
  { label: '被包含', value: 'IN' },
  { label: '包含', value: 'LIKE' }
])

const rules = ref({
  relationTable: [{ required: true, message: '请选择关联表', trigger: 'blur' }],
  fieldName: [{ required: true, message: '请选择字段', trigger: 'blur' }],
  operator: [{ required: true, message: '请选择操作符', trigger: 'blur' }],
  value: [
    { required: true, message: '请选择对应条件再输入值', trigger: 'blur' }
  ]
})

const { cols } = useCol(
  [
    {
      label: '字段名称',
      prop: 'fieldName'
    },
    // {
    //   label: 'key',
    //   prop: 'field',
    // },
    {
      label: '操作符',
      prop: 'operator'
    },
    {
      label: '关联表',
      prop: 'relationTable'
    },
    {
      label: '内容',
      prop: 'value'
    },
    {
      label: '操作',
      width: 120,
      render(h, { $index }) {
        return (
          <ElButton type="danger" onClick={() => list.value.splice($index, 1)}>
            删除
          </ElButton>
        )
      }
    }
  ],
  {
    showOverflowTooltip: true
  }
)
function changeKeyTpe(params) {
  formData.value.fieldName = ''
}

function handleFieldChange(value) {
  showSelectorBtn.value = conditionSelector.hasSelector(value)
}

async function handleSelect() {
  const [err, data] = await to(
    conditionSelector.select(formData.value.fieldName)
  )
  if (!err) {
    formData.value.value = data
  } else {
    ElMessage.error(err.message)
  }
}

async function FlagRuleField(params) {
  let [err, res] = await to(S3API.getS3FlagRuleField())
  if (!err) {
    relationTable.value = res.data
  }
}
function selectIndex(index) {
  navIndex.value = index
}

async function addCondition() {
  const isValid = await formRef.value.validate()
  if (!isValid) return
  list.value.unshift({
    ...formData.value,
    fieldName: Object.entries(
      relationTable.value[formData.value.relationTable]
    ).find((i) => i[1] === formData.value.fieldName)?.[0],
    field: formData.value.fieldName,
    operator: operator.value[navIndex.value].value
  })
  console.log('list.value', list.value)
  // 清空表单
  formData.value = {}
  navIndex.value = 0
}

watch(
  () => props.conditionList,
  (newValue) => {
    list.value = [...newValue] // 使用浅拷贝确保响应式更新
  },
  { immediate: true }
) // 添加immediate选项确保初始化时执行
function init() {
  FlagRuleField()
}
init()
defineExpose({
  list: () => list.value
})
</script>

<style scoped>
.w-200px {
  width: 200px;
}

.w-160px {
  width: 160px;
}
</style>

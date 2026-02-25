<template>
  <div>
    <el-form ref="formRef" label-width="110px" v-bind="getFormProps()">
      <div class="grid grid-cols-1 gap-x-20 gap-y-2 items-start">
        <form-item v-for="(item, key) in modelForm" :key="key" :prop="key" />
      </div>
    </el-form>

    <!-- 选择策略节点弹窗 -->
    <qy-dialog
      v-model="selectDialogVisible"
      title="选择策略节点"
      width="1000px"
      @opened="reselectItems"
    >
      <div class="mb-3 flex space-x-2">
        <el-input
          v-model="selectQuery.stepName"
          placeholder="节点名称"
          class="w-48"
          clearable
        />
        <el-input
          v-model="selectQuery.stepCode"
          placeholder="节点编码"
          class="w-48"
          clearable
        />
        <el-button type="primary" @click="fetchSelectList">查询</el-button>
        <el-button @click="onResetQuery">重置</el-button>
        <el-button type="success" @click="openAddNode">新增节点</el-button>
      </div>
      <el-table
        :data="selectList"
        v-loading="selectLoading"
        row-key="id"
        height="560px"
        ref="tableRef"
      >
        <cols />
      </el-table>
      <template #footer>
        <div class="flex justify-end">
          <el-button @click="onPick">确认</el-button>
        </div>
      </template>
    </qy-dialog>

    <!-- 弹窗内新增节点 -->
    <qy-dialog v-model="addNodeDialogVisible" title="新增节点" width="600px">
      <NodeForm ref="nodeFormRef" :detail="{}" :is-detail="false" />
      <template #footer>
        <div class="flex justify-end space-x-2">
          <el-button @click="addNodeDialogVisible = false">取消</el-button>
          <el-button
            type="primary"
            :loading="addNodeSaving"
            @click="handleAddNodeSave"
            >保存</el-button
          >
        </div>
      </template>
    </qy-dialog>
  </div>
</template>

<script setup lang="jsx" name="rulesDetail">
import to from 'await-to-js'
import { useFormItem, useCreateInstance, useCol } from '@/hooks'
import { S3API } from '@api/index'
import NodeForm from '../../node/component/form.vue'
import { getFirstLetter } from '@qiyin/utils'
import { nextTick } from 'vue'
import { CODE_ENUM } from '@qiyin/enum'
const prop = defineProps({
  detail: {
    type: Object,
    default: () => ({})
  },
  isDetail: {
    type: Boolean,
    default: false
  },
  isEdit: {
    type: Boolean,
    default: false
  }
})
const flagRule = ref([])
// 选择节点弹窗
const selectDialogVisible = ref(false)
const selectList = ref(prop.detail?.stepList ?? [])
const selectLoading = ref(false)
const selectQuery = ref({ page: 1, pageSize: 10, stepName: '', stepCode: '' })
// 新增节点弹窗
const addNodeDialogVisible = ref(false)
const nodeFormRef = ref(null)
const addNodeSaving = ref(false)
const tableRef = ref(null)

const formRef = ref(null)
const nodeList = ref([])
const createInstance = useCreateInstance()

async function fetchSelectList() {
  selectLoading.value = true
  const [err, res] = await to(
    S3API.getS3StrategyStepList({ ...selectQuery.value })
  )
  if (!err) {
    selectList.value = res?.data?.records || []
  }
  selectLoading.value = false
}

function onResetQuery() {
  selectQuery.value.stepName = ''
  selectQuery.value.stepCode = ''
  selectQuery.value.page = 1
  fetchSelectList()
}

function openAddNode() {
  addNodeDialogVisible.value = true
}

async function handleAddNodeSave() {
  if (!nodeFormRef.value) return
  try {
    let data = await nodeFormRef.value.modelForm()
    if (!data) return
    addNodeSaving.value = true
    const [err, res] = await to(S3API.addS3StrategyStep(data))
    if (!err && res?.code === 200) {
      ElMessage.success('新增节点成功')
      addNodeDialogVisible.value = false
      await fetchSelectList()
    } else {
      ElMessage.error(res?.msg || '新增失败')
    }
  } finally {
    addNodeSaving.value = false
  }
}

function onPick() {
  const rows = tableRef.value.getSelectionRows()
  selectList.value = rows
  modelForm.stepIdList = rows.map((i) => i.id)
  selectDialogVisible.value = false
}
async function getData() {
  const [err, res] = await to(
    S3API.getS3FlagRuleList({
      page: 1,
      pageSize: 888
    })
  )
  if (res) {
    flagRule.value = res.data?.records || []
  }
}
getData()

const formList = ref([
  {
    label: '策略名称',
    key: 'strategyName',
    type: 'string',
    props: {
      disabled: prop.isDetail
    },
    value: prop.detail?.strategyName,
    rules: [
      {
        required: true,
        message: '请输入策略名称',
        trigger: 'change'
      }
    ]
  },
  {
    label: '策略编码',
    key: 'strategyCode',
    type: 'string',
    props: {
      disabled: prop.isDetail || prop.isEdit
    },
    value: prop.detail?.strategyCode,
    rules: [
      {
        required: true,
        message: '请输入策略编码',
        trigger: 'change'
      }
    ]
  },
  {
    label: '关联策略节点',
    key: 'stepIdList',
    type: 'string',
    value: prop.detail?.stepList?.map((i) => i.id) ?? [],
    props: {
      disabled: true,
      placeholder: '请选择策略节点'
    },
    rules: [
      {
        required: true,
        message: '请选择策略节点'
      }
    ],
    render(h, { modelForm }) {
      const selected = selectList.value
        .filter((i) => modelForm.stepIdList.includes(i.id))
        .map((j) => j.stepName)
      return (
        <div class="flex items-center space-x-2 w-full">
          <div class="gap-x-2 gap-y-1 flex flex-wrap">
            {selected.length ? (
              selected
                .toSorted((a, b) => a.length - b.length)
                .map((item) => {
                  return (
                    <span class="rounded-full px-2 py-1 flex items-center bg-blue-200 text-blue-500 text-xs">
                      {item}
                    </span>
                  )
                })
            ) : (
              <span class="rounded-full px-2 py-1 flex items-center bg-gray-200 text-gray-500 text-xs">
                请选择策略节点
              </span>
            )}
          </div>

          {!prop.isDetail && (
            <ElButton
              type="primary"
              onClick={() => {
                selectDialogVisible.value = true
                fetchSelectList()
              }}
            >
              选择
            </ElButton>
          )}
        </div>
      )
    }
  },
  {
    label: '策略说明',
    key: 'description',
    type: 'string',
    props: {
      //   disabled: true
      disabled: prop.isDetail
    },
    value: prop.detail?.description,
    rules: [
      {
        required: true,
        message: '请输入策略说明',
        trigger: 'change'
      }
    ]
  },

  {
    label: '是否启用',
    key: 'enabled',
    type: 'radio',
    props: {
      //   disabled: true
      disabled: prop.isDetail
    },
    value: prop.detail?.enabled ?? 1,
    rules: [
      {
        required: true,
        message: '',
        trigger: 'change'
      }
    ],
    options: [
      { label: '启用', value: 1 },
      { label: '禁用', value: 0 }
    ]
  }

  // {
  //   label: '是否已删除',
  //   key: 'isDel',
  //   type: 'string',
  //   props: {
  //     //   disabled: true
  //   },
  //   value: prop.detail?.isDel?? 1,
  //   rules: [
  //     {
  //       required: true,
  //       message: '',
  //       trigger: 'change'
  //     }
  //   ],
  //   render(h, { modelForm }) {
  //     return (
  //       <ElRadioGroup
  //         onUpdate:modelValue={(val) => {
  //           modelForm.isDel = val
  //         }}
  //         modelValue={modelForm.isDel}
  //       >
  //         <ElRadio label={1}>正常</ElRadio>
  //         <ElRadio label={0}>已删除</ElRadio>
  //       </ElRadioGroup>
  //     )
  //   }
  // },
  // {
  //   type: 'select',
  //   label: '绑定规则',
  //   key: 'flagRuleId',
  //   options: computed(() => {
  //     return flagRule.value.map((i) => ({
  //       label: i.ruleName,
  //       value: i.id
  //     }))
  //   }),
  //   value: prop.detail?.flagRuleId,
  //   props: {
  //     'collapse-tags': true,
  //     filterable: true,
  //     clearable: true,
  //     disabled: prop.isDetail,
  //     placeholder: '请选择规则'
  //   },
  //   rules: [
  //     {
  //       required: true,
  //       message: '请选择规则'
  //     }
  //   ]
  // }
])

const { cols } = useCol([
  {
    type: 'selection'
  },
  {
    label: '执行顺序',
    prop: 'stepNo',
    width: 80
  },
  {
    label: '触发方式',
    prop: 'executionMethod',
    width: 120,
    formatter(r, c, v) {
      return v === '1' ? '自动' : '手动'
    }
  },
  {
    label: '编码',
    prop: 'stepCode'
  },
  {
    label: '名称',
    prop: 'stepName'
  }
])
const { modelForm, formItems, formItem, getFormProps } = useFormItem(
  formList.value
)

watch(
  () => modelForm.strategyName,
  () => {
    if (prop.isEdit) return
    modelForm.strategyCode =
      CODE_ENUM.ERP_STRATEGY_CODE + getFirstLetter(modelForm.strategyName)
  }
)

defineExpose({
  formRef,
  modelForm: async () => {
    let x = await formRef.value?.validate()
    return {
      ...modelForm
    }
  }
})

function reselectItems() {
  prop.detail.stepList.forEach((item) => {
    const row = selectList.value.find((i) => i.id === item.id)
    tableRef.value?.toggleRowSelection(row, true)
    // modelForm.stepIdList.push(item)
  })
}
</script>

<style scoped></style>

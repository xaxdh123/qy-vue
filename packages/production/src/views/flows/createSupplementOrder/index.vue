<template>
  <div class="p-3 md:p-5 bg-gray-50 min-h-screen">
    <!-- 流程图部分 -->
    <el-card
      v-if="order"
      class="mb-5 overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300 rounded-lg border-0"
      :body-style="{ padding: '16px' }"
    >
      <template #header>
        <div class="flex items-center py-2 border-b border-gray-100">
          <el-icon class="mr-2 text-blue-500"><Connection /></el-icon>
          <span class="text-gray-800 font-medium text-lg">流程图</span>
        </div>
      </template>
      <flowChart
        class="w-full h-[400px]"
        :flow-produce-no="order"
        :getApi="ProduceAPI.getNodeList"
        :chartWidth="1200"
        :chartHeight="500"
        code="flowProduceNo"
        selectable
        @select-widgets="selectWidgets"
        :scaleX="3"
        :scaleY="1.8"
      />
    </el-card>

    <!-- 表单部分 -->
    <el-card
      class="mb-5 shadow-md hover:shadow-lg transition-shadow duration-300 rounded-lg border-0"
      :body-style="{ padding: '20px' }"
    >
      <template #header>
        <div class="flex items-center py-2 border-b border-gray-100">
          <el-icon class="mr-2 text-green-500"><Document /></el-icon>
          <span class="text-gray-800 font-medium text-lg">基本信息</span>
        </div>
      </template>
      <el-form
        v-bind="getFormProps()"
        ref="formRef"
        label-width="100px"
        class="w-full mx-auto flex"
        label-position="right"
      >
        <form-items class="w-4/12 !mb-0" />
      </el-form>
    </el-card>

    <!-- 工艺列表部分 -->
    <div class="grid grid-cols-2 md:grid-cols-2 gap-2">
      <el-card
        v-for="item in widgetItems"
        :key="item.flowProductId"
        class="shadow-md hover:shadow-lg transition-shadow duration-300 rounded-lg border-0"
        :body-style="{ padding: '16px' }"
      >
        <template #header>
          <div
            class="flex items-center justify-between py-2 border-b border-gray-100"
          >
            <div class="flex items-center">
              <el-icon class="mr-2 text-orange-500"><Tools /></el-icon>
              <span class="text-gray-800 font-medium text-lg">{{
                item.flowProductName
              }}</span>
            </div>
            <el-tag
              size="small"
              type="success"
              effect="dark"
              class="rounded-full px-3"
            >
              工艺 {{ item._craft?.length || 0 }}
            </el-tag>
          </div>
        </template>
        <el-table
          :data="item._craft"
          border
          stripe
          size="small"
          class="w-full"
          :header-cell-class-name="'bg-blue-50 text-gray-700 font-medium'"
          :row-class-name="'hover:bg-blue-50 transition-colors duration-200'"
          :ref="(el) => (tableRefs[item.flowProductId] = el)"
        >
          <cols />
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="jsx" name="CreateSupplementOrder">
import { MainAPI, ProduceAPI } from '@/api/__generated__'
import flowChart from '@/components/flowChart/index'
import {
  useBottomBar,
  useCol,
  useCreateInstance,
  useFormItem,
  useRefresh,
  useReload
} from '@qiyin/hooks'
import { useRoute, useRouter } from 'vue-router'
import SelectWidget from '@/views/index/selectOrder'
import to from 'await-to-js'
import { Document, Tools, Connection } from '@element-plus/icons-vue'
import { nextTick } from 'vue'
import { ElButton, ElMessage } from 'element-plus'
import afterSubmit from '@/hooks/afterSubmit'

const props = defineProps({
  flowProduceNo: String
})
const createInstance = useCreateInstance()

const router = useRouter()
const route = useRoute()
const order = computed(() => route.query.order ?? null)
const widgetItems = ref([])
const tableRefs = ref({})
const formRef = ref()
const isInitialized = ref(false)
const isSubmitLoading = ref(false)

onMounted(() => {
  if (!order.value) setSelectWidget()
  else isInitialized.value = true
})

useBottomBar((h) => {
  return (
    <div class="flex space-x-3">
      <ElButton
        loading={isSubmitLoading.value}
        type="primary"
        onClick={() => {
          handleSubmit()
        }}
      >
        保存并跳转排单
      </ElButton>
      <ElButton
        loading={isSubmitLoading.value}
        type="primary"
        onClick={() => {
          handleSubmit(true)
        }}
      >
        保存并继续补单
      </ElButton>
      <ElButton onClick={() => setSelectWidget()}>选择大单</ElButton>
      <ElButton
        onClick={() => {
          router.push({ name: 'Index' })
        }}
      >
        回到首页
      </ElButton>
    </div>
  )
}, { id: 'CreateSupplementOrder'})

const { cols } = useCol([
  {
    type: 'selection'
  },
  {
    label: '工艺',
    prop: 'craftAttrName'
  },
  {
    label: '任务单号',
    prop: '_task.taskOrderNo'
  },
  {
    label: '任务工序',
    prop: '_task.processName'
  },
  {
    label: '任务车间',
    prop: '_task.workshopName'
  },
  {
    label: '预估数量',
    prop: '_task.orderExtra.taskOrderPlanInputCount',
    render(h, { row }) {
      return (
        <span>
          {!row._task
            ? '-'
            : `${row._task?.orderExtra.taskOrderPlanInputCount}/
          ${row._task?.orderExtra.taskOrderPlanOutputCount}`}
        </span>
      )
    }
  },
  {
    label: '实际数量',
    prop: '_task.orderExtra.taskOrderRealInputCount',
    render(h, { row }) {
      return (
        <span>
          {!row._task
            ? '-'
            : `${row._task?.orderExtra.taskOrderRealInputCount}/
          ${row._task?.orderExtra.taskOrderRealOutputCount}`}
        </span>
      )
    }
  }
])

const { modelForm, formItems, getFormProps, reset } = useFormItem(
  [
    {
      label: '任务单号',
      key: 'taskOrderNo',
      type: 'input'
    },
    {
      label: '原材料',
      key: 'materialName',
      type: 'input'
    },
    {
      label: '数量',
      key: 'quantity',
      rules: [
        {
          required: true,
          message: '请输入数量',
          trigger: 'blur'
        }
      ]
    }
  ],
  {
    form: {
      task: null,
      material: null
    }
  }
)

function setSelectWidget() {
  route.query.order = null
  tableRefs.value = {}
  widgetItems.value = []
  const { destroy } = createInstance(
    <SelectWidget
      onAdd={(rows) => {
        if (rows.length > 1) {
          ElMessage.warning('请选择一个大单')
          return
        }
        router.push({
          name: 'CreateSupplementOrder'
        })
        setTimeout(() => {
          router.push({
            name: 'CreateSupplementOrder',
            query: {
              order: rows.map((i) => i.flowProduceNo).join(',')
            }
          })
        })
        destroy()
      }}
    />
  )
}

function selectWidgets(widgets, selectedNode, taskList) {
  let quantity = modelForm.quantity
  reset()
  modelForm.quantity = quantity
  if (selectedNode.sourceId) {
    modelForm.material = selectedNode
    modelForm.materialName = selectedNode.sourceName
  } else if (selectedNode.taskOrderNo) {
    modelForm.task = selectedNode
    modelForm.taskOrderNo = selectedNode.taskOrderNo
  }

  widgetItems.value = widgets.map((widget) => {
    const _craft = widget.erpAttrsList
      .map((attr) => {
        return (
          attr.erpCraftList?.map((i) => {
            return {
              ...i,
              _task: taskList.find((j) =>
                j._task.craftAttrList?.find(
                  (k) => k.craftVo.craftAttrCode === i.craftAttrCode
                )
              )?._task
            }
          }) ?? []
        )
      })
      .flat(2)
      .filter(Boolean)
    return {
      ...widget,
      _craft
    }
  })

  // 在下一个渲染周期中全选表格
  setTimeout(() => {
    selectAllTables()
  })
}

// 全选所有表格的方法
function selectAllTables() {
  Object.values(tableRefs.value).forEach((tableRef) => {
    if (tableRef && tableRef.data && tableRef.data.length > 0) {
      if (!modelForm.taskOrderNo) {
        tableRef.toggleAllSelection(true)
      } else {
        const num = modelForm.taskOrderNo.split('-')[1]
        tableRef.data
          .filter((i) => !i._task || i._task.taskOrderNo.split('-')[1] <= num)
          .forEach((row) => {
            tableRef.toggleRowSelection(row, true)
          })
      }
    }
  })
}

async function handleSubmit(continueOrder) {
  const valid = await formRef.value?.validate()
  if (!valid) return
  isSubmitLoading.value = true
  const craftIds = Object.values(tableRefs.value)
    .flatMap((tableRef) => {
      return tableRef.getSelectionRows().map((i) => {
        return i
      })
    })
    .map((craft) => craft.flowProdCraftId)
  const prodList = widgetItems.value.map((i) => ({
    ...i,
    erpAttrsList: i.erpAttrsList.map((attr) => ({
      ...attr,
      erpCraftList:
        attr.erpCraftList?.filter((k) =>
          craftIds.includes(k.flowProdCraftId)
        ) ?? []
    }))
  }))
  const [err, res] = await to(
    MainAPI.repairOrderProd({
      taskNo: modelForm.taskOrderNo,
      num: modelForm.quantity,
      prodList
    })
  )
  if (!err) {
    if (continueOrder) {
      router.push({
        name: 'CreateSupplementOrder'
      })
      setSelectWidget()
    } else {
      router.push({
        name: 'AddArrangeOrder',
        query: {
          orders: route.query.order
        }
      })
    }
    ElMessage.success('提交成功')
  }
  isSubmitLoading.value = false
}
</script>

<style scoped>
:deep(.el-table) {
  --el-table-header-bg-color: theme('colors.blue.50');
  --el-table-header-text-color: theme('colors.gray.700');
  --el-table-row-hover-bg-color: theme('colors.blue.50');
  border-radius: 8px;
  overflow: hidden;
}

:deep(.el-table th) {
  font-weight: 500;
  padding: 12px 8px;
}

:deep(.el-table td) {
  padding: 10px 8px;
}

:deep(.el-card) {
  --el-card-border-color: transparent;
  --el-card-border-radius: 12px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: theme('colors.gray.700');
}

:deep(.el-button) {
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.3s;
}
</style>

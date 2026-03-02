<template>
  <div>
    <div class="flex justify-between mb-2 items-center">
      <div class="text-gray-700 text-sm">耗损</div>
      <div v-if="!isDetail">
        <el-button size="small" type="primary" @click="handleOpen">
          新增
        </el-button>
        <el-button size="small" type="danger" @click="deleteList">
          批量删除
        </el-button>
      </div>
    </div>
    <el-table
      ref="tableRef"
      :data="tableData"
      row-key="attrLimitDisplayValue"
      border
      size="small"
      style="width: 100%"
    >
      <cols />
    </el-table>
    <el-dialog v-model="dialogOpen" title="设置耗损" width="350px">
      <el-form
        ref="refWasteForm"
        :model="form"
        :rules="rules"
        label-width="80px"
        label-position="right"
      >
        <el-form-item label="属性值" prop="attrLimitDevelopValue">
          <el-select v-model="form.attrLimitDevelopValue" class="w-full">
            <el-option
              v-for="t in limits"
              :key="t.attrLimitDevelopValue"
              :label="t.attrLimitDisplayValue"
              :value="t.attrLimitDevelopValue"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="固定损耗" prop="wasteNumEachPlate">
          <el-input v-model.number="form.wasteNumEachPlate" />
        </el-form-item>
        <el-form-item label="千张耗损" prop="wasteNumEachThousand">
          <el-input v-model.number="form.wasteNumEachThousand" />
        </el-form-item>
      </el-form>
      <div class="mt-6">
        <el-button type="primary" class="w-full" @click="add"> 确认 </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ElMessage } from 'element-plus'
import { useCol, useFormItem } from '@qiyin/hooks'

const props = defineProps({
  limits: {
    type: Array,
    default: () => []
  },
  detail: {
    type: Object,
    default: null
  },
  detailSetup: {
    type: Object,
    default: null
  }
})

const limits = computed(() => {
  return [
    {
      attrLimitDevelopValue: 'default',
      attrLimitDisplayValue: '默认',
      sortNo: 0
    },
    ...props.limits
  ]
})

const form = reactive({
  attrLimitDevelopValue: '',
  wasteNumEachThousand: '',
  wasteNumEachPlate: ''
})
const rules = reactive({
  attrLimitDevelopValue: [
    {
      required: true,
      message: '缺少属性值',
      trigger: 'blur'
    }
  ],
  wasteNumEachThousand: [
    {
      required: true,
      message: '缺少固定损耗',
      trigger: 'blur'
    },
    {
      type: 'number',
      message: '损耗格式为数字',
      trigger: 'blur'
    }
  ],
  wasteNumEachPlate: [
    {
      required: true,
      message: '缺少千张耗损',
      trigger: 'blur'
    },
    {
      type: 'number',
      message: '耗损格式为数字',
      trigger: 'blur'
    }
  ]
})
const refWasteForm = ref(null)
const dialogOpen = ref(false)
const tableData = ref(
  props.detailSetup
    ? props.detailSetup.tableList.processWasteList
      ? props.detailSetup.tableList.processWasteList
      : [
          {
            attrLimitDevelopValue: 'default',
            wasteNumEachThousand: 0,
            wasteNumEachPlate: 0,
            attrLimitDisplayValue: '默认'
          }
        ]
    : props.detail
    ? format(props.detail.processWasteList ?? [])
    : [
        {
          attrLimitDevelopValue: 'default',
          wasteNumEachThousand: 0,
          wasteNumEachPlate: 0,
          attrLimitDisplayValue: '默认'
        }
      ]
)
const Tag = ref(false)
const tableRef = ref(null)
const emit = defineEmits(['change'])
const { isEdit, isDetail } = inject('pageState')
function emitData() {
  emit('change', tableData.value)
}

const { cols, updateCol } = useCol([
  {
    type: 'selection'
  },
  {
    label: '名称',
    prop: 'attrLimitDisplayValue'
  },
  {
    label: '固定损耗',
    prop: 'wasteNumEachPlate',
    type: 'edit-input'
  },
  {
    label: '千张耗损',
    prop: 'wasteNumEachThousand',
    type: 'edit-input'
  }
])

watch(
  () => props.limits,
  () => {
    if (Tag.value) {
      const iitem = []
      const iindexCur = tableData.value.findIndex(
        (val) => val.attrLimitDisplayValue === '默认'
      )
      const iiitem = tableData.value[iindexCur]
      props.limits.forEach((val) => {
        const ii = tableData.value.findIndex(
          (item) =>
            (item.processDisplayValue
              ? item.processDisplayValue
              : item.attrLimitDisplayValue) === val.attrLimitDisplayValue
        )

        if (ii > -1) {
          iitem.push(tableData.value[ii])
        }

        // tableData.value = tableData.value.filter(item =>item.processDisplayValue === val.attrLimitDisplayValue)
      })

      tableData.value = iitem
      tableData.value.unshift({ ...iiitem })
    }
    Tag.value = true
    emitData()
  }
)

function handleOpen() {
  dialogOpen.value = true
}

async function add() {
  const res = await refWasteForm.value
    ?.validate()
    .catch((err) => console.log(err))
  if (!res) return
  const curIndex = tableData.value.findIndex(
    (val) =>
      val.attrLimitDisplayValue ===
      limits.value.find(
        (limit) => limit.attrLimitDevelopValue === form.attrLimitDevelopValue
      ).attrLimitDisplayValue
  )
  if (curIndex > -1) return ElMessage.warning('重复项')
  tableData.value.push({
    ...form,
    attrLimitDisplayValue: limits.value.find(
      (limit) => limit.attrLimitDevelopValue === form.attrLimitDevelopValue
    ).attrLimitDisplayValue
  })
  emitData()
  form.attrLimitDevelopValue = ''
  form.wasteNumEachThousand = ''
  form.wasteNumEachPlate = ''
  dialogOpen.value = false
}

function deleteList() {
  const list = tableRef.value
    .getSelectionRows()
    .map((i) => i.attrLimitDevelopValue)
  tableData.value = tableData.value.filter(
    (item) => !list.includes(item.attrLimitDevelopValue)
  )
  emitData()
}

function format(list) {
  return list.map((i) => ({
    ...i,
    attrLimitDisplayValue: i.processDisplayValue,
    attrLimitDevelopValue: i.processDevelopValue
  }))
}
emitData()
</script>

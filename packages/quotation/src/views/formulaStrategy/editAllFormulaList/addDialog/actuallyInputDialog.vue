<template>
  <div class="overflow-y-auto">
    <Dialog
      v-if="attrFlag"
      :open="attrFlag"
      :category="attrType.category"
      :categoryFormatter="attrType.categoryFormatter"
      :query="attrType.query"
      :tagName="attrType.tagName"
      :mainKey="attrType.mainKey"
      :selection="attrType.selection"
      :title="attrType.title"
      @close="handleClose"
      @submit="saveAttr"
      :append="attrType.append"
      :attr-type="attrType"
      :type="attrType.type || null"
      :tableData="attrType.tableData"
      :selected="attrType.selected"
      @tags-dragger-to-recycle="handleDraggerToRecycle"
      @tags-dragger-to-tree="handleDraggerToTree"
      @select-change="handleSelectChange"
    >
      <template v-slot:cols>
        <!-- 实际入参 -->
        <el-table-column
          prop="inputParamGroupCode"
          label="编码"
          align="center"
        />
        <el-table-column
          prop="inputParamGroupName"
          label="名称"
          align="center"
        />
        <el-table-column prop="groupRelVOList" label="内容列表" align="center">
          <template #default="{ row }">
            <div class="flex flex-wrap">
              <div
                class="mr-1 mb-1"
                v-for="craft in row.groupRelVOList"
                :key="craft.inputParamCode"
                data-group="tree-node-container"
              >
                <el-tag>
                  {{ craft.inputParamName }}
                </el-tag>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="150px">
          <template #default="{ row }">
            <span
              v-hasPermi="['quotation:actualInput:edit']"
              style="cursor: pointer; color: #165dff"
              @click="edit(row)"
              >编辑</span
            >
          </template>
        </el-table-column>
      </template>

      <template #dialog="{ state, getData }">
        <!-- 实际入参 -->
        <template>
          <el-dialog
            v-model="state.dialogOpen"
            @close="state.dialogOpen = false"
            width="1200px"
            title="新增实际入参"
            :append-to-body="true"
            draggable
            align-center
            :z-index="2000"
            ><div v-hasPermi="['quotation:actualInput:append']">
              <AppendActualInput
                v-if="state.dialogOpen"
                @close="
                  (val) => {
                    state.dialogOpen = false
                    getData()
                    selecAdd = val
                  }
                "
              ></AppendActualInput></div
          ></el-dialog>
        </template>
      </template>
    </Dialog>
  </div>
</template>
<script setup lang="ts">
import { ref, onBeforeMount, watch, h } from 'vue'
import Dialog from './dialog.vue'
import AppendActualInput from '@/components/AppendActualInput/index.vue'
import vDraggable from '../treeOrg/directives/v-draggable'

import { GroupCategoryAPI, ParamGroupAPI } from '@/api/__generated__/index.ts'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  selectList: {
    type: Array,
    default: () => []
  }
})

const selecAdd = ref()
const isCopy = ref(false)

const attrFlag = ref(true)
const attrType = ref({
  name: 'actuallyInputList',
  nameV1: 'GC_NOR_PARAM',
  label: '实际入参',
  title: '选择实际入参',
  category: GroupCategoryAPI.getCategoryList,
  categoryFormatter: ['cateName', 'cateCode'],
  query: ParamGroupAPI.getParamGroupsVoPage,
  tagName: 'inputParamGroupName',
  mainKey: 'inputParamGroupCode',
  selection: 'multi',
  append: true,
  tableData: null,
  get selected() {
    const target = props.selectList.find(
      (item) => item.name === 'actuallyInput'
    )
    return target ? target.value : []
  }
})

watch(
  () => props.open,
  (val) => {
    attrFlag.value = val
  },
  { immediate: true }
)

const emit = defineEmits([
  'change',
  'close',
  'select-change',
  'select-tag-change',
  'tags-dragger-to-recycle',
  'tags-dragger-to-tree'
])

const handleSelectChange = (val) => {
  if (
    attrType.value.name === 'formVOList' ||
    attrType.value.name === 'formModelVOList'
  )
    return

  emit('select-change', {
    attrType: {
      name: 'actuallyInput',
      nameV1: 'GC_NOR_PARAM',
      label: '实际入参'
    },
    attrValue: {
      ...val
    }
  })
}

const handleDraggerToRecycle = (val) => {
  // 从tags 放到回收站的item,需要在item身上留下数据data-list
  // console.log('从tags到回收站', val)
  let arr = val.nodeData
  let evt = val.event
  if (!Array.isArray(arr)) {
    arr = [arr]
  }
  let result = formatSelection(arr)[0]
  evt.item.setAttribute('data-list', JSON.stringify(result))

  emit('tags-dragger-to-recycle', {
    nodeData: result,
    event: val.event,
    needsDelete: false
  })
}

const handleDraggerToTree = (val) => {
  // console.log('从tags到树', val)
  let arr = val.nodeData
  if (!Array.isArray(arr)) {
    arr = [arr]
  }
  let result = formatSelection(arr)[0]
  emit('tags-dragger-to-tree', {
    nodeData: {
      label: result.label,
      type: result.type,
      value: result.value,
      pid: val.nodeParentId,
      id: Date.now() + Math.floor(Math.random() * 1000)
    },
    insertIndex: val.nodeIndex,
    event: val.event
  })
}

const formatSelection = (selection) => {
  let result = []
  switch (attrType.value.name) {
    case 'attributeVOList':
      result = selection.map((i) => {
        return {
          label: i.attrName,
          value: i.attrCode,
          type: 'GC_FP_OUTSIDE'
        }
      })
      break
    case 'formVOList':
      result = selection.map((i) => {
        return {
          label: i.formName,
          value: i.formCode,
          type: 'GC_FP_FORM'
        }
      })
      break
    case 'formModelVOList':
      result = selection.map((i) => {
        return {
          label: i.formModelName,
          value: i.formModelCode,
          type: 'GC_FP_MODEL'
        }
      })
      break
    case 'formulaCombinationVOList':
      result = selection.map((i) => {
        return {
          label: i.formulaName,
          value: i.formulaCode,
          type: 'GC_FP_FORMULA',
          isCopy: isCopy.value
        }
      })
      break
    case 'variableList':
      result = selection.map((i) => {
        return {
          label: i.publicVariableName,
          value: i.publicVariableCode,
          type: 'GC_FP_VARIABLE'
        }
      })
      break
    case 'rangeVOList':
      result = selection.map((i) => {
        return {
          label: i.rangeName,
          value: i.rangeCode,
          type: 'GC_FP_RANGE'
        }
      })
      break
    case 'intermediateBoxConfigList':
      result = selection.map((i) => {
        return {
          label: i.intermediateBoxName,
          value: i.intermediateBoxCode,
          type: 'GC_FP_BOX'
        }
      })
      break
    case 'selfDefineConfigList':
      result = selection.map((i) => {
        return {
          label: i.selfDefineFuncName,
          value: i.selfDefineFuncCode,
          type: 'GC_FP_FUNCTION'
        }
      })
      break
    case 'symbol':
      result = selection.map((i) => {
        return {
          label: i.symbolName,
          value: i.symbolCode,
          type: 'symbol'
        }
      })
      break
    default:
      break
  }

  return result
}

const saveAttr = ({ selection }) => {
  let result = formatSelection(selection)

  emit('change', result)
}

function handleClose() {
  emit('close')
}

const edit = (val) => {
  window.open(
    `/quotation/formulaStrategy/actualInput/actualInputEdit?code=${val.inputParamGroupCode}`
  )
}
</script>

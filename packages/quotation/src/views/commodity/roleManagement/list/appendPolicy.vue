<template>
  <el-dialog
    :model-value="props.open"
    width="960px"
    destroy-on-close
    draggable
    @opened="init"
    @closed="handleClosed"
    title="新增权限策略"
    align-center
    append-to-body
    z-index="2000"
  >
    <div>
      <div class="selected-attrs">
        <span>选中的用户角色</span>
        <div v-if="selection.length" class="tag-wrapper">
          <el-tooltip
            content="拖拽选择调整顺序"
            placement="right"
            effect="light"
          >
            <draggable
              v-model="selection"
              item-key="roleKey"
              class="cursor-move"
              @start="drag = true"
              @end="drag = false"
            >
              <template #item="{ element }">
                <el-tag
                  closable
                  style="margin-right: 6px"
                  @close="handleCloseTag(element)"
                >
                  {{ element.roleName }}
                </el-tag>
              </template>
            </draggable>
          </el-tooltip>
        </div>
        <div v-else>无</div>
      </div>
      <div class="controls">
        <el-form inline>
          <el-form-item label="搜索">
            <el-input
              v-model="queryForm.conditions"
              clearable
              style="width: 200px"
              @clear="handleConditionChange"
              @keydown.prevent.enter="handleConditionChange"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleConditionChange">
              查询
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <div>
        <el-table
          ref="tableRef"
          v-loading="loading"
          row-key="roleName"
          :data="tableData"
          border
          height="350"
          style="width: 100%"
          @selection-change="handleSelect"
          @row-click="selectRow"
        >
          <el-table-column type="selection" width="50" />
          <el-table-column
            prop="roleName"
            label="用户类型"
            show-overflow-tooltip
          />
          <el-table-column
            prop="strategyTypeCode"
            label="策略类型"
            show-overflow-tooltip
            ><template #default="{ row }">
              <el-select
                v-model="row.strategyTypeCode"
                class="type"
                placeholder="请选中策略类型"
                @change="changeStrategyType(row)"
              >
                <el-option
                  v-for="item in categories"
                  :key="item.strategyTypeCode"
                  :label="item.strategyTypeName"
                  :value="item.strategyTypeCode"
                />
              </el-select> </template
          ></el-table-column>
        </el-table>

        <div class="text-center">
          <el-button
            type="primary"
            class="w-250Mt-10"
            @click="handleAddAttribute"
          >
            确定
          </el-button>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { RoleStrategyAPI } from '@/api/__generated__/index'
import draggable from 'vuedraggable'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { ElMessage } from 'element-plus'
const props = defineProps({
  open: {
    type: Boolean,
    default: true
  }
})
const selection = ref([])
const setSelected = ref([])
const categories = ref([])
const tableData = ref([])
const total = ref(0)
const tableRef = ref(null)
const config = ref([])
const loading = ref(true)
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  conditions: '',
  category: [],
  code: '',
  type: ''
})

const emit = defineEmits(['close'])

// 获取表格的数据
const getMaterials = async () => {
  const body = {
    ...queryForm
  }
  const res = await RoleStrategyAPI.getRoleList(body)
  tableData.value = res.data
}
async function handleConditionChange() {
  loading.value = true
  await getMaterials()
  loading.value = false
}

// 表格选中状态的切换&取值
function handleSelect(selectionAll) {
  selection.value = selectionAll
}

function handleClosed() {
  emit('close')
}
const getStrategyTypeList = async () => {
  const body = {
    ...queryForm
  }
  const { data } = await RoleStrategyAPI.getStrategyPage(body)
  categories.value = data.records
}
// 确定操作
async function handleAddAttribute() {
  if (selection.value.length) {
    let arr = selection.value.filter((i) => i.strategyTypeCode == null)

    if (arr.length) {
      ElMessage.error('请给选中的用户选择策略类型')
    } else {
      const res = await RoleStrategyAPI.saveRoleStrategyRel(selection.value)
      emit('close')
    }
  } else {
    emit('close')
  }
}

//
function handleCloseTag(value) {
  selection.value = selection.value.filter((i) => i.roleKey != value.roleKey)
  tableRef.value.toggleRowSelection(value, false)
}

async function init() {
  handleConditionChange()
  getStrategyTypeList()
}
const changeStrategyType = (val) => {
  categories.value.map((item) => {
    if (item.strategyTypeCode == val.strategyTypeCode) {
      val.strategyTypeName = item.strategyTypeName
    }
  })
  tableRef.value.toggleRowSelection(val, true)
}
const selectRow = (row) => {
  if (selection.value.length) {
    let arr = selection.value.filter((i) => i.roleKey == row.roleKey)
    if (arr.length) {
      tableRef.value.toggleRowSelection(row, false)
      selection.value = selection.value.filter((i) => i.roleKey != row.roleKey)
    } else {
      tableRef.value.toggleRowSelection(row, true)
    }
  } else {
    tableRef.value.toggleRowSelection(row, true)
  }
}
</script>

<style lang="scss" scoped>
.selected-attrs {
  display: flex;
  height: 24px;
  span {
    font-weight: bold;
  }
  div {
    margin-left: 10px;
  }
}
.controls {
  margin-top: 24px;
}

.tag-wrapper {
  > * {
    margin-right: 8px;
  }
}
.type {
  margin: 0;
}
</style>

<template>
  <qy-dialog
  
    title="批量修改"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="save"
    @cancel="emit('close')"
    width="1500px"
    align-center
    append-to-body
  >
    <div>
      <div class="flex justify-end">
        <el-button type="primary" @click="dialogOpen = true">新增</el-button>
        <el-button
          type="danger"
          @click="delList"
          :disabled="userSelection.length == 0"
          >批量删除</el-button
        >
      </div>
      <el-table
        ref="multipleTableRef"
        :data="tableData"
        style="width: 100%; margin-top: 20px"
        max-height="300px"
        @selection-change="userHandleSelectionChange"
        :border="true"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="设计师Id" property="designerId" />

        <el-table-column label="设计师名称" property="userName" />
        <el-table-column label="最多可设计单数" property="maxDesignNum">
          <template #default="{ row }">
            <div>
              <div v-if="!row.flag">{{ row.maxDesignNum }}</div>
              <el-input
                v-model="row.num1"
                v-else
                @input="
                  (val) => {
                    row.num1 = onlyNumber(val)
                  }
                "
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="最大待设计单数" property="maxWaitNum">
          <template #default="{ row }">
            <div>
              <div v-if="!row.flag">{{ row.maxWaitNum }}</div>
              <el-input
                v-model="row.num2"
                v-else
                @input="
                  (val) => {
                    row.num2 = onlyNumber(val)
                  }
                "
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="能力分值" property="designerScore">
          <template #default="{ row }">
            <div>
              <div v-if="!row.flag">{{ row.designerScore }}</div>
              <el-input
                v-model="row.num3"
                v-else
                @input="
                  (val) => {
                    row.num3 = onlyNumber(val)
                  }
                "
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="限制条件列表"
          property="strategyLimitList"
          width="350px"
        >
          <template #default="{ row, $index }">
            <div class="flex flex-wrap gap-2 my-2 items-center">
              <el-tag
                v-for="item in row.strategyLimitList"
                closable
                @close="removeLimit(row, item.strategyLimitId)"
                :key="item.strategyLimitId"
                >{{ item.strategyLimitName }}</el-tag
              >
              <!-- <el-button
                v-show="!row.flag"
                type="primary"
                size="small"
                :disabled="onlyready"
                @click="showSelect(row, $index)"
                >选择</el-button
              > -->
              <el-button
                v-show="!row.flag && row.strategyLimitList.length"
                size="small"
                type="primary"
                class="mb-1"
                @click="copyLimit(row, $index)"
                >复制</el-button
              >
              <el-select
                v-show="row.flag"
                :ref="(el) => (selectRefs[$index] = el)"
                v-model="row.strategyLimitList"
                placeholder="请选择限制条件"
                filterable
                value-key="strategyLimitId"
                size="small"
                placement="bottom"
                style="width: 240px !important"
                multiple
                collapse-tags
                remote
                :remote-method="
                  (val) => {
                    setSelection(val, row, $index)
                    getStrategyLimit(val, row.strategyLimitList)
                  }
                "
              >
                <el-option
                  v-for="item in strategyLimit"
                  :key="item.strategyLimitId"
                  :label="item.strategyLimitName"
                  :value="item"
                />
              </el-select>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template #default="{ row, $index }">
            <div v-if="!row.flag">
              <span
                class="text-blue-500 cursor-pointer mr-2"
                @click="editTable(row, $index)"
                >编辑</span
              >

              <span
                @click="del(row, $index)"
                class="cursor-pointer mr-2 text-red-500"
                >删除</span
              >
            </div>
            <div v-else>
              <span
                @click="saveTable(row, $index)"
                class="cursor-pointer mr-2 text-blue-500"
                >确定</span
              ><span
                @click="cancel(row, $index)"
                class="cursor-pointer mr-2 text-red-500"
                >取消</span
              >
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div class="flex justify-between my-5">
        <div class="w-[90%] selected-attrs">
          <span class="whitespace-nowrap">已选项</span>
          <div v-if="selection.length">
            <el-tooltip
              content="拖拽选择调整顺序"
              placement="right"
              effect="light"
            >
              <div>
                <draggable
                  v-model="selection"
                  item-key="userCode"
                  class="cursor-move"
                  @start="state.drag = true"
                  @end="state.drag = false"
                >
                  <template #item="{ element }">
                    <el-tag
                      closable
                      class="mb-0.5"
                      style="margin-right: 6px"
                      @close="handleCloseTag(element)"
                    >
                      {{ element.designStrategyName }}
                    </el-tag>
                  </template>
                </draggable>
              </div>
            </el-tooltip>
          </div>
          <div v-else>
            <el-tag type="info"> 无 </el-tag>
          </div>
        </div>
      </div>
      <div>
        <el-form ref="queryRef" :inline="true" label-width="68px">
          <el-form-item label="策略名称" prop="conditions">
            <el-input
              v-model="query.conditions"
              placeholder="请输入策略名称"
              clearable
              style="width: 200px"
              @keydown.enter.prevent="getList"
            />
          </el-form-item>
          <el-form-item
            ><el-button type="primary" @click="getList"
              >查询</el-button
            ></el-form-item
          >
        </el-form>
        <el-table
          ref="tableRef"
          :data="designStrategyList"
          v-loading="loading"
          row-key="designStrategyId"
          height="300px"
          border
          @row-click="handleCurrentChange"
          @select="handleSelectionChange"
          @select-all="selectAll"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column label="策略Id" property="designStrategyId" />
          <el-table-column label="策略名称" property="designStrategyName" />
          <el-table-column label="最多可设计单数" property="maxDesignNumScore" />
          <el-table-column label="最大待设计单数" property="maxWaitNumScore" />
          <el-table-column label="业务能力" property="abilityScore" />
        </el-table>
        <Pagination
          v-show="total > 0"
          v-model:page="query.page"
          v-model:limit="query.pageSize"
          v-compute
          :total="total"
          @pagination="getList"
        />
      </div>
    </div>
    <SelectUser
      v-if="dialogOpen"
      :open="dialogOpen"
      :data="tableData"
      :single="false"
      @close="dialogOpen = false"
      @save="saveUser"
    ></SelectUser>
  </qy-dialog>
</template>
<script setup lang="jsx">
import qyDialog from '@qiyin/components/qyDialog'
import { DesignAPI, GlobalAPI, StrategyAPI } from '@api/index'
import { ref, defineProps, defineEmits, nextTick } from 'vue'
import draggable from 'vuedraggable'
import to from 'await-to-js'
import PermissionApi from '@qiyin/api/__generated__/PermissionApi'
import SelectUser from "@/components/SelectDesigner"
import { useCol } from '@qiyin/hooks'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  data: {
    type: Array,
    default: null
  }
})
const emit = defineEmits()
const tableData = ref([])
const tableData2 = ref([])
const loading = ref(false)
const selection = ref([])
const userSelection = ref([])
const deptList = ref([])
const userName = ref('')
const tableRef = ref()
const total = ref(0)
const dialogOpen = ref(false)
const defaultValue = ref([])
const strategyLimit = ref([])
const designStrategyList = ref([])
const selectRefs = ref([])
const query = reactive({
  page: 1,
  pageSize: 20,
  conditions:''
})
const getList = async () => {
  loading.value = true
  const [err, res] = await to(DesignAPI.getErpDesignStrategyList({ ...query }))
  if (!err) {
    designStrategyList.value = res.data.records
    designStrategyList.value.forEach((item) => {
      selection.value.forEach((item2) => {
        if (item.designStrategyId === item2.designStrategyId) {
          nextTick(() => {
            tableRef.value.toggleRowSelection(item, true)
          })
        }
      })
    })
    total.value = res.data.total
    loading.value = false
  }
  loading.value = false
}
const handleCurrentChange = (val) => {
  console.log(val)
  let index = selection.value.findIndex(
    (i) => i.designStrategyId === val.designStrategyId
  )
  if (index != -1) {
    selection.value.splice(index, 1)
    tableRef.value.toggleRowSelection(val, false)
  } else {
    selection.value.push(val)
    tableRef.value.toggleRowSelection(val, true)
  }
}
const handleCloseTag = (val) => {
  selection.value = selection.value.filter(
    (i) => i.designStrategyId !== val.designStrategyId
  )
  tableRef.value.toggleRowSelection(val, false)
}
const save = async () => {
  if(selection.value.length===0) return ElMessage.error('请选择策略')
  if(tableData.value.length===0) return ElMessage.error('请选择设计师')
  const res = await DesignAPI.batchRelDesigner({
    strategyIdList: selection.value.map((item) => item.designStrategyId),
    limitRelList: tableData.value.map((item) => {
      return {
        ...item,
        strategyLimitList: item.strategyLimitList.map((i) => i.strategyLimitId).join(',')
      }
    })
  })
  if (res.code == 200) {
    ElMessage.success('批量新增成功')
    emit('close')
  }
}
const handleConditionChange = () => {
  tableData.value = tableData2.value
  tableData.value = tableData.value.filter((i) =>
    i.userName.includes(userName.value)
  )
}
const handleSelectionChange = (val, row) => {
  console.log(val)
  if (val.length > selection.value.length) {
    selection.value.push(row)
  } else {
    selection.value = selection.value.filter(
      (i) => row.designStrategyId !== i.designStrategyId
    )
  }
}
const userHandleSelectionChange = (val) => {
  userSelection.value = val
}
const init = async () => {
  selection.value= JSON.parse(JSON.stringify(props.data))
  getDefaultValue()
  getList()
  getStrategyLimit()

}
const delList = () => {
  userSelection.value.forEach((item) => {
    tableData.value = tableData.value.filter(
      (i) => i.userId !== item.userId
    )
  })
}

const saveUser = (val) => {
  let arr = []
  val.forEach((item) => {
    let obj = {}
    let index = tableData.value.findIndex((i) => i.userId == item.userId)

    if (index == -1) {
      obj.maxDesignNum = defaultValue.value[0].globalValue ?? ''
      obj.maxWaitNum = defaultValue.value[1].globalValue ?? ''
      obj.designerScore = defaultValue.value[2].globalValue ?? ''
      obj.num1 = defaultValue.value[0].globalValue ?? ''
      obj.num2 = defaultValue.value[1].globalValue ?? ''
      obj.num3 = defaultValue.value[2].globalValue ?? ''
      obj.strategyLimitList = []

      obj.designerId = item.userId
      obj.userId = item.userId
      obj.userName = item.userName
      obj.designStrategyId = item.designStrategyId
      obj.flag = true
      obj.flag2 = true
    } else {
      obj.maxDesignNum = tableData.value[index].maxDesignNum
      obj.designerScore = tableData.value[index].designerScore
      obj.strategyLimitList = tableData.value[index].strategyLimitList
      obj.maxWaitNum = tableData.value[index].maxWaitNum
      obj.designerId = item.userId
      obj.userId = item.userId
      obj.userName = item.userName
      obj.designStrategyId = item.designStrategyId
    }

    arr.push(obj)
  })

  tableData.value = arr

  dialogOpen.value = false
}
const editTable = (row, i) => {
  row.flag = true
  tableData.value[i].num1 = row.maxDesignNum
  tableData.value[i].num2 = row.maxWaitNum
  tableData.value[i].num3 = row.designerScore
  row.flag2 = true
}
const saveTable = (row, i) => {
  tableData.value[i].maxDesignNum = row.num1
  tableData.value[i].maxWaitNum = row.num2
  tableData.value[i].designerScore = row.num3
  row.flag = false
  row.flag2 = false
}
const cancel = (row, i) => {
  row.flag = false
  row.flag2 = false
}

const del = (row, i) => {
  tableData.value.splice(i, 1)
}

// 只保留字符串中的数字，删除其他字符
const onlyNumber = (val) => {
  if (typeof val !== 'string') val = String(val)
  return val.replace(/\D/g, '')
}
const getDefaultValue = async () => {
  const res = await GlobalAPI.getErpConfig({ num: 2 })
  defaultValue.value = res
}
const getStrategyLimit = async (val = null, list = null) => {
  const body = {
    page: 1,
    pageSize: 100,
    conditions: val ? val.trim() : ''
  }
  const [err, res] = await to(StrategyAPI.getErpDesignStrategyLimitList(body))
  if (!err) {
    strategyLimit.value = res.data.records
    if (list) {
      strategyLimit.value.push(...list)
      // 根据strategyLimitId去重
      const map = new Map()
      strategyLimit.value = strategyLimit.value.filter((item) => {
        if (!item || !item.strategyLimitId) return false
        if (map.has(item.strategyLimitId)) {
          return false
        } else {
          map.set(item.strategyLimitId, true)
          return true
        }
      })
    }
  }
}
function setSelection(data, row, i) {
  if (!data) return
  function isJson(str) {
    try {
      JSON.parse(str)
      return true
    } catch {
      return false
    }
  }

  if (typeof data === 'string' && !isJson(data)) {
    return
  }

  if (typeof data === 'string') {
    data = JSON.parse(data)
  }
  data = data.filter((item) => item.strategyLimitId)
  for (const item of data) {
    const index = row.strategyLimitList.findIndex(
      (i) => i.strategyLimitId === item.strategyLimitId
    )
    if (index === -1) {
      row.strategyLimitList.push(item)
    }
  }
  selectRefs.value[i].blur?.()
}
const removeLimit = (row, id) => {
  row.strategyLimitList = row.strategyLimitList.filter(
    (i) => i.strategyLimitId != id
  )
}
const copyLimit = (row, i) => {
  copy(JSON.stringify(row.strategyLimitList))
  ElMessage.success('复制成功')
}
const selectAll = (arr) => {
  if (arr.length) {
    selection.value.push(...designStrategyList.value)
    selection.value = selection.value.filter(
      (item, index, self) =>
        index ===
        self.findIndex((obj) => obj.designStrategyId === item.designStrategyId)
    )
  } else {
    selection.value = selection.value.filter(
      (item) => !designStrategyList.value.includes(item)
    )
  }
}
</script>
<style lang="scss" scoped>
.selected-attrs {
  display: flex;
  span {
    font-weight: bold;
  }
  div {
    margin-left: 3px;
  }
}
</style>

<template>
  <qy-dialog
    v-bind="attrs"
    title="选择设计师"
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
      <div class="flex justify-between mb-5">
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
                      {{ element.nickName }}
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
      <el-row :gutter="20">
        <el-col :span="6" :xs="24">
          <div class="head-container">
            <el-input
              v-model="deptName"
              placeholder="请输入部门名称"
              clearable
              prefix-icon="Search"
              style="margin-bottom: 20px"
              @input="handleDeptNameChange"
            />
          </div>
          <div class="head-container max-h-[550px] overflow-y-auto">
            <el-tree
              ref="deptTreeRef"
              :data="deptList"
              :props="{ label: 'label', children: 'children' }"
              :expand-on-click-node="false"
              :filter-node-method="filterNode"
              highlight-current
              default-expand-all
              @node-click="handleNodeClick"
            />
          </div>
        </el-col>
        <el-col :span="18" :xs="24">
          <el-form ref="queryRef" :inline="true" label-width="68px">
            <el-form-item label="用户昵称" prop="userName">
              <el-input
                v-model="userName"
                placeholder="请输入用户昵称"
                clearable
                style="width: 200px"
                @keydown.enter.prevent="handleConditionChange"
              />
            </el-form-item>
            <el-form-item
              ><el-button type="primary" @click="handleConditionChange"
                >查询</el-button
              ></el-form-item
            >
          </el-form>
          <qy-table
            ref="tableRef"
            :data="tableData"
            v-loading="loading"
            row-key="userId"
            height="550px"
            highlight-current-row
            @row-click="handleCurrentChange"
            @select="handleSelectionChange"
            @select-all="selectAll"
          >
            <el-table-column type="selection" width="55" v-if="!props.single" />
            <el-table-column label="编码" align="center" property="userId" />
            <el-table-column property="userName" label="名称" align="center" />
            <el-table-column property="nickName" label="昵称" align="center" />
          </qy-table>
        </el-col>
      </el-row>
    </div>
  </qy-dialog>
</template>
<script setup>
import qyDialog from '@qiyin/components/qyDialog'
import { RequestAPI, ShopAPI } from '@api/index'
import { ref, defineProps, defineEmits, nextTick } from 'vue'
import draggable from 'vuedraggable'
import to from 'await-to-js'
import PermissionApi from '@qiyin/api/__generated__/PermissionApi'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },

  single: {
    type: Boolean,
    default: true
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
const deptList = ref([])
const userName = ref('')
const tableRef = ref()
const deptName = ref('')
const deptId = ref('')
const deptTreeRef = ref()
const getList = async () => {
  loading.value = true
  const [err, res] = await to(RequestAPI.getDesigner({ deptId: deptId.value }))
  if (!err) {
    tableData.value = res.rows

    tableData2.value = res.rows
    loading.value = false
  }
}
const handleCurrentChange = (val) => {
  if (props.single) {
    selection.value[0] = val
  } else {
    let index = selection.value.findIndex((i) => i.userId === val.userId)
    if (index != -1) {
      selection.value.splice(index, 1)
      tableRef.value.toggleRowSelection(val, false)
    } else {
      selection.value.push(val)
      tableRef.value.toggleRowSelection(val, true)
    }
  }
}
const handleCloseTag = (val) => {
  if (props.single) {
    selection.value = []
    tableRef.value.setCurrentRow()
  } else {
    selection.value = selection.value.filter((i) => i.userId !== val.userId)
    tableRef.value.toggleRowSelection(val, false)
  }
}
const save = () => {
  emit('save', selection.value)
}
const handleConditionChange = () => {
  tableData.value = tableData2.value
  tableData.value = tableData.value.filter((i) =>
    i.nickName.includes(userName.value)
  )
  nextTick(()=>{
if (props.single) {
    tableData.value.forEach((item) => {
      if (item.userId == selection.value[0].userId) {
        tableRef.value.setCurrentRow(item)
      }
    })
  } else {
    selection.value.forEach((item) => {
      let index = tableData.value.findIndex((i) => i.userId == item.userId)
      if (index != -1) {
        tableRef.value.toggleRowSelection(tableData.value[index], true)
      }
    })
  }
  })
  
}
const handleSelectionChange = (val, row) => {
  console.log(row)
  let index = selection.value.findIndex((i) => i.userId == row.userId)
  if (index != -1) {
     selection.value.splice(index, 1)
  } else {
    selection.value.push(row)
   
  }
}
const selectAll = (val) => {
  if (val.length) {
    selection.value.push(...val)
    selection.value = [
      ...new Map(selection.value.map((item) => [item.userId, item])).values()
    ]
  } else {
    val.forEach((item) => {
      selection.value = selection.value.filter((i) => i.userId != item.userId)
    })
  }
}
const init = async () => {
  await getList()
  getDeptList()
  nextTick(() => {
    if (props.data) {
      selection.value = JSON.parse(JSON.stringify(props.data))
      if (props.single) {
        tableData.value.forEach((item) => {
          if (item.userId == selection.value[0].userId) {
            tableRef.value.setCurrentRow(item)
          }
        })
      } else {
        selection.value.forEach((item) => {
          let index = tableData.value.findIndex((i) => i.userId == item.userId)
          if (index != -1) {
            tableRef.value.toggleRowSelection(tableData.value[index], true)
          }
        })
      }
    }
  })
}
const getDeptList = async () => {
  const res = await PermissionApi.deptTreeUsingGET()
  deptList.value = [
    {
      label: '全部',
      deptId: 'all',
      children: res.data
    }
  ]
}
const handleNodeClick = (val) => {
  tableData.value = tableData2.value
  deptId.value = val.id
  let arr = [val.id]
  if (val.children) {
    val.children.forEach((i) => {
      arr.push(i.id)
    })
  }
  console.log(arr)
  if (val.deptId == 'all') {
    tableData.value = tableData2.value
  } else {
    tableData.value = tableData.value.filter((i) => arr.includes(i.deptId))
  }
  tableData.value = tableData.value.filter((i) =>
    i.nickName.includes(userName.value)
  )
}
const filterNode = (value, data) => {
  if (!value) return true
  return data.label.includes(value)
}
const handleDeptNameChange = () => {
  deptTreeRef.value.filter(deptName.value)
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

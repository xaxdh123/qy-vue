<template>
  <el-dialog
    v-model="associationFlag"
    title="关联对象"
    @close="close"
    @open="open"
  >
    <el-row justify="space-between">
      <el-col :span="9"
        ><el-input
          v-model="input"
          placeholder="编码/名称"
          @keydown.enter="search"
        /><el-button type="primary" style="margin-left: 20px" @click="search"
          >查询</el-button
        ></el-col
      >
      <el-col :span="6">
        <el-button type="primary" @click="openTarnsfer">关联</el-button
        ><el-button type="danger" @click="delList">批量删除</el-button></el-col
      >
    </el-row>
    <el-table
      ref="multipleTableRef"
      :data="tableData"
      style="width: 100%; margin-top: 10px"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column
        label="编码"
        property="finishedProductCode"
        width="120"
        align="center"
      />
      <el-table-column
        property="finishedProductName"
        label="名称"
        align="center"
      />
      <el-table-column
        width="120"
        property="address"
        label="操作"
        align="center"
        show-overflow-tooltip
        ><template #default="scope">
          <span class="btn" @click="del(scope.row)">移除</span>
        </template></el-table-column
      >
    </el-table>
    <el-row justify="end" style="margin-top: 20px">
      <el-button type="primary" @click="save">确定</el-button>
      <!-- <el-button>取消</el-button> -->
    </el-row>
  </el-dialog>
  <Tranfers
    v-model:tarnsferFlag="tarnsferFlag"
    @closeTarnsfer="closeTarnsfer"
    @saveData="saveData"
    :tableData="tableData"
  ></Tranfers>
</template>
<script setup>
import { defineProps, ref, reactive, defineEmits } from 'vue'
import OrgAPI from '@/api/__generated__/Org'
import { useRoute } from 'vue-router'
import Tranfers from './Tranfers.vue'
import OrgProductRelAPI from '@/api/__generated__/OrgProductRel'

const props = defineProps({
  associationFlag: {
    type: Boolean,
    default: true
  },
  code: {
    type: String,
    default: ''
  },
  row: {
    type: Object,
    default: {}
  },
  association: {
    type: Array,
    default: []
  }
})
const { upAssociatedObject } = OrgProductRelAPI
const { getOrg } = OrgAPI
const associationSelect = ref([])
const route = useRoute()
const tableData2 = ref([])
const handleSelectionChange = (val) => {
  associationSelect.value = val
}
const listVariable = reactive({
  page: 1,
  pageSize: 10,
  conditions: '',
  code: '',
  category: '',
  type: '',
  required: '',
  togetherType: '',
  orgCode: ''
})
const tarnsferFlag = ref(false)
const emit = defineEmits()
const tableData = ref([])
const policyGroup = ref()
const searchData = ref([])
const input = ref('')
const multipleTableRef = ref()
const close = () => {
  input.value = ''
  multipleTableRef.value.clearSelection()
  emit('close')
}
const save = () => {
  if (route.name == 'PolicyGroupList') {
    saveStrategyGroup()
    emit('save')
  } else {
    emit('saveAssociation', tableData2.value)
  }
  input.value = ''
  multipleTableRef.value.clearSelection()
}

const search = () => {
  if (input.value == '') {
    tableData.value = tableData2.value
  }
  let arr = []
  if (tableData2.value.length) {
    tableData2.value.map((item) => {
      if (
        item.finishedProductCode.includes(input.value) ||
        item.finishedProductName.includes(input.value)
      ) {
        arr.push(item)
      }
    })
    tableData.value = arr
  }
}

const saveStrategyGroup = async () => {
  let arr = []
  tableData.value.map((item) => {
    let obj = {
      strategyGroupCode: props.row.strategyGroupCode,
      finishedProductCode: item.finishedProductCode,
      finishedProductName: item.finishedProductName
    }
    arr.push(obj)
  })

  policyGroup.value.orgProductRels = arr
  const data = await upAssociatedObject(policyGroup.value)
}
const closeTarnsfer = () => {
  tarnsferFlag.value = false
}
const openTarnsfer = () => {
  tarnsferFlag.value = true
}
const saveData = (row) => {
  tableData.value = row
  tableData2.value = row
  tarnsferFlag.value = false
}
const del = (row) => {
  tableData.value.map((item, index) => {
    if (item.finishedProductCode == row.finishedProductCode) {
      tableData.value.splice(index, 1)
    }
  })
  tableData2.value.map((item, index) => {
    if (item.finishedProductCode == row.finishedProductCode) {
      tableData2.value.splice(index, 1)
    }
  })
}
const open = () => {
  if (route.name == 'PolicyGroupList') {
    policyGroup.value = props.row
    if (props.row.orgProductRels) {
      tableData.value = props.row.orgProductRels
      tableData2.value = props.row.orgProductRels
    }
  } else {
    tableData.value = props.association
    tableData2.value = props.association
  }
}
const delList = () => {
  tableData.value = tableData.value.filter((item1) => {
    return !associationSelect.value.some(
      (item2) => item2.finishedProductCode === item1.finishedProductCode
    )
  })
  tableData2.value = tableData2.value.filter((item1) => {
    return !associationSelect.value.some(
      (item2) => item2.finishedProductCode === item1.finishedProductCode
    )
  })
}
</script>
<style scoped lang="scss">
.el-input {
  width: 200px;
}
.btn {
  cursor: pointer;
  color: #2d6dff;
}
</style>

<template>
  <el-dialog
    v-model="craftFlag"
    title="工艺"
    @close="clsoeCraft"
    @opened="open"
    close-on-press-escape
    draggable
  >
    <el-form :model="form">
      <el-row style="line-height: 32px" justify="center">
        <el-col :span="10">
          <el-form-item label="首款策略树">
            <div class="content-wrapper">
              <span v-if="first.length">
                <el-tag
                  v-for="iitem in first"
                  :key="iitem.strategyTreeCode"
                  style="margin-right: 4px"
                >
                  {{ iitem.strategyTreeName }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="openFollow('first')"
                  class="ml-1"
                >
                  修改
                </el-button>
              </span>
              <span v-else style="margin-right: 4px">
                <el-tag type="info">无</el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="openFollow('first')"
                  class="ml-1"
                >
                  添加
                </el-button>
              </span>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="10">
          <el-form-item label="续款策略树">
            <div class="content-wrapper">
              <span v-if="followData.length">
                <el-tag
                  v-for="iitem in followData"
                  :key="iitem.strategyTreeCode"
                  style="margin-right: 4px"
                >
                  {{ iitem.strategyTreeName }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="openFollow('follow')"
                  class="ml-1"
                >
                  修改
                </el-button>
              </span>
              <span v-else style="margin-right: 4px">
                <el-tag type="info">无</el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="openFollow('follow')"
                  class="ml-1"
                >
                  添加
                </el-button>
              </span>
            </div>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row justify="center">
        <el-col :span="10">
          <el-form-item label="策略类型 ">
            <el-select
              v-model="strategyTypeCode"
              class="m-2"
              placeholder="请选择类型"
              size="large"
              @change="getType"
            >
              <el-option
                v-for="item in strategyType"
                :key="item.strategyTypeCode"
                :label="item.strategyTypeName"
                :value="item.strategyTypeCode"
              /> </el-select
          ></el-form-item>
        </el-col>
        <el-col :span="10">
          <el-form-item label="首款规则 " class="rule"
            ><el-select
              v-model="globalKey"
              class="m-2"
              placeholder="请选择规则"
              size="large"
              @change="getRules"
            >
              <el-option
                v-for="item in regulation"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              /> </el-select
          ></el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <el-row justify="end">
      <el-col :span="6">
        <el-button @click="save" type="primary">确定</el-button
        ><el-button @click="clsoeCraft">取消</el-button></el-col
      >
    </el-row>
  </el-dialog>

  <Follow
    v-if="followFlag"
    :open="followFlag"
    @saveFollow="saveFollow"
    @close="followFlag = false"
    :defaultCodes="rowData.map((i) => i.strategyTreeCode)"
  ></Follow>
</template>
<script setup>
import { defineProps, ref, reactive, defineEmits, nextTick } from 'vue'
import RoleStrategyAPI from '@/api/__generated__/RoleStrategy'
import GlobalAPI from '@/api/__generated__/Global'

import TreeCategoryAPI from '@/api/__generated__/TreeCategory'
import Dialog from '@qiyin/components/Dialog'
import AbstractStrategyTreeAPI from '@/api/__generated__/AbstractStrategyTree'
import AddStrategyTree from '@/components/AddStrategyTree/addStrategyTree.vue'
import { ElMessage, componentSizeMap } from 'element-plus'
import Follow from './Follow.vue'
import draggable from 'vuedraggable'
const { getStrategyTreeList } = AbstractStrategyTreeAPI
const { getStrategyPage } = RoleStrategyAPI
const props = defineProps({
  craftFlag: {
    type: Boolean,
    default: true
  },
  DetailData: {
    type: Object,
    default: {}
  }
})

const { getGlobalList } = GlobalAPI
const follow = ref([])
const emit = defineEmits()
const first = ref([])

const strategyFlag = ref(false)
const regulation = ref([])
const processFlag = ref(false)
const followFlag = ref(false)
const followData = ref([])
const rowData = ref([])
const craftTableData = ref([])
const type = ref()
const selection = ref([])
const strategyTypeCode = ref('')
const globalKey = ref('')
const strategyMultipleTableRef = ref(null)
const cateList = ref([])
const strategy = reactive({
  tableData: [],
  total: 0
})
const listStrategy = reactive({
  page: 1,
  pageSize: 10,
  conditions: '',
  code: '',
  category: [],
  type: '',
  required: '',
  togetherType: '',
  orgCode: ''
})
const craftForm = reactive({
  rule: {
    globalKey: ''
  },
  type: {
    strategyTypeCode: ''
  }
})
const listForm = reactive({
  page: 1,
  pageSize: 10,
  code: '',
  conditions: '',
  category: [],
  type: '',
  required: ''
})
const storage = reactive({
  craftStorageData: [],
  firstStorageData: [],
  followStorageData: []
})
const handleSelectionChange = (val) => {
  if (val.length > 1) {
    val.splice(0, 1)
  }
  selection.value = val
}
const classNa = ({ columnIndex }) => {
  if (columnIndex === 0) {
    return 'checkbox'
  }
}
const getCateList = async () => {
  const { data } = await TreeCategoryAPI.getCategoryList()
  cateList.value = data
  let obj = {
    cateName: '未分类',
    strategyTreeCateCode: ''
  }
  cateList.value.unshift(obj)
}
const open = () => {
  if (props.DetailData) {
    craftForm.rule = props.DetailData.rules.rule
    globalKey.value = props.DetailData.rules.rule.globalKey
    craftForm.type = props.DetailData.rules.type
    strategyTypeCode.value = props.DetailData.rules.type.strategyTypeCode
    first.value[0] = props.DetailData.first

    if (
      props.DetailData.follow != undefined &&
      props.DetailData.follow.strategyTreeCode
    ) {
      followData.value[0] = props.DetailData.follow
    }
  }
}
const list = (val, row) => {
  if (val.length > 1) {
    strategyMultipleTableRef.value.toggleRowSelection(val[0], false)
    selection.value = val.splice(1, 1)
  } else {
    selection.value = val
  }
}
const search = () => {
  listStrategy.conditions = input.value
  getStrategyList()
}
const openFirst = () => {
  selection.value = first.value

  getStrategyList()
}
const particulars = () => {
  router.push({
    name: 'Addstrategy',
    query: { code: row.strategyCode, title: '策略详情' }
  })
}
const compile = (row) => {
  router.push({
    name: 'Addstrategy',
    query: { code: row.strategyCode, title: '编辑策略' }
  })
}
const strategyType = ref([])
const openProcess = () => {
  processFlag.value = true
}
const openFollow = (val) => {
  type.value = val
  if (val == 'first') {
    if (first.value.length) {
      rowData.value = first.value
    }
  } else {
    if (followData.value.length) {
      rowData.value = followData.value
    }
  }
  followFlag.value = true
}
const getType = (val) => {
  strategyType.value.map((item) => {
    if (item.strategyTypeCode == val) {
      craftForm.type = item
    }
  })
}
const getRules = (val) => {
  regulation.value.map((item) => {
    if (item.globalKey == val) {
      craftForm.rule = item
    }
  })
}
const getStrategyList = async () => {
  const { data } = await getStrategyTreeList(listStrategy)
  strategy.tableData = data.records
  if (selection.value.length) {
    strategy.tableData.map((item) => {
      if (item.strategyTreeCode == selection.value[0].strategyTreeCode) {
        nextTick(() => {
          strategyMultipleTableRef.value.toggleRowSelection(item, true)
        })
      }
    })
  }
  strategy.total = data.total
}

const openStrategy = () => {
  getCateList()
  strategyFlag.value = true
}
const close = () => {
  strategyFlag.value = false
}
const clsoeCraft = () => {
  craftForm.rule = {
    globalKey: ''
  }
  craftForm.type = {
    strategyTypeCode: ''
  }

  first.value = []
  followData.value = []
  if (strategyMultipleTableRef.value) {
    strategyMultipleTableRef.value.clearSelection()
  }

  emit('clsoeCraft')
}
const saveFirst = () => {
  first.value = selection.value
  strategyFlag.value = false
}
const saveSelection = (row) => {
  strategyFlag.value = false
  storage.firstStorageData.push(row)
  first.value = row
}
const getGlobal = async () => {
  const { data } = await getGlobalList([9])
  regulation.value = data
}
const getStrategyType = async () => {
  const { data } = await getStrategyPage(listForm)
  strategyType.value = data.records
}
getStrategyType()
const clsoeProcess = () => {
  processFlag.value = false
}
const saveProcess = (row, val) => {
  let data = []
  data.push(Object.assign(row[0], val[0]))
  storage.craftStorageData.push(data)
  craftTableData.value = data
  processFlag.value = false
}
const closeFollow = () => {
  followFlag.value = false
}
const saveFollow = (selection) => {
  if (type.value == 'first') {
    first.value = selection
  } else {
    followData.value = selection
  }
  followFlag.value = false
  rowData.value = []
}
const clearFirst = () => {
  first.value = []
  strategyFlag.value = false
}
const clearFollo = () => {
  followData.value = []
  followFlag.value = false
}
const save = () => {
  if (craftForm.rule.globalKey == '') {
    ElMessage.error('请选择首款规则')
  } else if (craftForm.type.strategyTypeCode == '') {
    ElMessage.error('请选择策略类型')
  } else if (first.value.length == 0) {
    ElMessage.error('请选择首款策略')
  } else {
    emit(
      'saveCraft',
      first.value[0],
      followData.value[0],
      { type: craftForm.type, rule: craftForm.rule },
      craftTableData.value
    )
    clsoeCraft()
  }
}
const del = (row) => {
  craftTableData.value.map((item, index) => {
    if (
      item.strategyCode == row.strategyCode &&
      item.effectCraftCode == row.effectCraftCode
    ) {
      craftTableData.value.splice(index, 1)
    }
  })
}
const handleCloseTag = (val) => {
  selection.value = []
}
const edit = (val) => {
  window.open(
    `/quotation/formulaStrategy/policyGroup/strategyTree/addStrategyTree?id=${val.strategyTreeCode}&title=编辑策略树`
  )
}
getGlobal()
</script>
<style scoped lang="scss">
.el-row {
  margin-bottom: 30px;
}
.el-input {
  width: 200px;
}
:deep(.checkbox) {
  .el-checkbox {
    display: none;
  }
}
.tag-wrapper {
  display: inline-block;
  margin-bottom: 20px;
}
.btn {
  cursor: pointer;
  margin-right: 5px;
  color: #165dff;
}
.text {
  display: inline-block;
  height: 56px;
  line-height: 56px;
}
.el-select {
  margin: 0;
  width: 77%;
  margin-left: 13px;
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 80%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
.el-form-item {
  color: #606266;
  font-weight: bold;
}
</style>

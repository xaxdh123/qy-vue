<template>
  <el-container class="attribute-wrapper">
    <el-aside class="override-aside" v-if="cateFlag">
      <Category
        :get-api="getApi"
        :create-api="createApi"
        :delete-api="deleteApi"
        :update-api="updateApi"
        :search-api="getApi"
        :code="keyCateCode"
        :prefix="prefix"
        @change="handleCategoryChange"
        :flag="flag"
      />
    </el-aside>

    <el-main>
      <div v-compute class="flex items-center justify-between title">
        <h2>{{ title }}</h2>
        <slot name="expand"></slot>
      </div>
      <div
        v-compute
        :class="props.phoneFlag ? 'table-controls2' : 'table-controls'"
      >
        <el-form inline>
          <el-form-item v-if="props.depat">
            <el-select
              v-model="form.type"
              placeholder="请选择部门"
              style="width: 240px"
              @change="init"
            >
              <el-option
                v-for="item in props.depat"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-input
              v-model="form.conditions"
              :clearable="true"
              placeholder="名称/编码"
              @keydown.enter.prevent="init({ conditions: form.conditions })"
              @clear="init({ page: 1 })"
              :class="props.phoneFlag ? 'w-[80px]' : ''"
            />
          </el-form-item>
          <el-form-item v-if="timeFlag">
            <div v-if="!props.phoneFlag">
              <el-date-picker
                v-model="time"
                type="daterange"
                range-separator="到"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                value-format="YYYY-MM-DD"
                :style="props.phoneFlag ? 'width: 160px' : ''"
              />
            </div>
            <div v-else>
              <el-date-picker
                v-model="startTime"
                type="date"
                placeholder="开始时间"
                style="width: 82px; margin-right: 2px"
                value-format="YYYY-MM-DD"
                format="MM/DD"
                :disabled-date="disabledDate2"
                :clearable="false"
              />
              <el-date-picker
                v-model="endTime"
                type="date"
                placeholder="结束时间"
                style="width: 82px; margin-right: 2px"
                :disabled-date="disabledDate"
                value-format="YYYY-MM-DD"
                format="MM/DD"
                :clearable="false"
                :disabled="startTime === null || startTime === ''"
              />
            </div>
          </el-form-item>

          <el-form-item>
            <div :class="props.phoneFlag ? 'flex' : ''">
              <el-button
                @click="init({ conditions: form.conditions })"
                class="button"
              >
                查询
              </el-button>
              <el-button
                type="primary"
                @click="emit('borrow')"
                v-if="cacheFlag"
                v-hasPermi="[hasPermi + 'borrow']"
              >
                借书
              </el-button>
            </div>
          </el-form-item>

          <el-form-item
            :style="props.phoneFlag ? '' : 'float: right'"
            v-if="buttonFlag"
          >
            <!-- <el-button
              type="warning"
              @click="dialogFlag = true"
              :disabled="selectionTable.length == 0"
              v-if="cateFlag"
              v-hasPermi="[hasPermi + 'move']"
            >
              移动分组
            </el-button> -->
            <el-button
              type="primary"
              @click="emit('append', form.category, getTableList)"
              v-hasPermi="[hasPermi + 'append']"
            >
              {{ props.appendText }}
            </el-button>
            <el-button
              type="danger"
              @click="delList"
              :disabled="selectionTable.length == 0"
              v-hasPermi="[hasPermi + 'batchDelete']"
              v-if="!props.phoneFlag"
            >
              批量删除
            </el-button>

            <el-button
              type="success"
              v-if="tableType == 'expand'"
              @click="expansionfun(true)"
            >
              展开</el-button
            >
            <el-button
              type="success"
              v-if="tableType == 'expand'"
              @click="expansionfun(false)"
              >折叠</el-button
            >
          </el-form-item>
          <!-- <el-form-item
            :style="props.phoneFlag ? '' : 'float: right'"
            v-if="recycle"
          >
            <div style="display: flex">
              <el-button
                type="danger"
                @click="delList"
                :disabled="selectionTable.length == 0"
                v-hasPermi="[hasPermi + 'batchDelete']"
                v-if="props.batchDelete"
              >
                批量删除</el-button
              >
              <el-button
                type="primary"
                @click="emit('restoreList', selectionTable, getTableList)"
                style="margin-right: 20px"
                v-hasPermi="[hasPermi + 'restoreList']"
                :disabled="selectionTable.length == 0"
                >批量还原</el-button
              >
            </div>
          </el-form-item> -->

          <el-form-item style="float: right" v-if="!phoneFlag">
            <slot name="addButton"> </slot>
          </el-form-item>
        </el-form>
      </div>
      <wrapper>
        <el-table
          ref="multipleTableRef"
          :data="pageData.tableData"
          style="width: 100%"
          border
          height="100%"
          @selection-change="handleSelectionChange"
          v-compute.target
        >
          <el-table-column
            type="selection"
            width="55"
            v-if="tableType == 'single' && !props.phoneFlag"
            align="center"
          />

          <slot name="cols" :getData="init"> </slot>
        </el-table>
      </wrapper>
      <pagination
        v-compute
        v-show="pageData.total > 0"
        v-model:page="form.page"
        v-model:limit="form.pageSize"
        :total="pageData.total"
        @pagination="init"
        :layout="
          props.phoneFlag
            ? 'total, prev, pager, next'
            : 'total, sizes, prev, pager, next, jumper'
        "
      />
    </el-main>
    <!-- <MovingPacket
      v-if="dialogFlag"
      :open="dialogFlag"
      @close="dialogFlag = false"
      @save="
        () => {
          dialogFlag = false
          getTableList()
        }
      "
      :keyCode="keyCode"
      :keyCateCode="keyCateCode"
      :tableApi="movingApi"
      :cateApi="getApi"
      :selectData="selectionTable"
    ></MovingPacket> -->
  </el-container>
</template>

<script setup>
// hoook

import Category from '@/components/Category'
import {
  nextTick,
  provide,
  defineProps,
  ref,
  reactive,
  defineEmits,
  watch
} from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
// import MovingPacket from "@/components/MovingPacket/index";
import { useHeight, useAfterSubmit } from '@qiyin/hooks'

const form = reactive({
  page: 1,
  pageSize: 20,
  conditions: '',
  code: '',
  category: [],
  type: '',
  required: '',
  togetherType: '',
  orgCode: ''
})
const loading = ref(false)
const startTime = ref('')
const endTime = ref('')
const pageData = reactive({
  tableData: [],
  total: 0
})
const updateTabel = function (value) {
  init()
}

provide('updateTabel', updateTabel)
const { wrapper, vCompute } = useHeight({
  defaultHeight: '180px'
})
const props = defineProps({
  buttonFlag: {
    type: Boolean,
    default: false
  },
  cacheFlag: {
    type: Boolean,
    default: false
  },
  cacheApi: {
    type: Function,
    default: () => {}
  },
  tableApi: {
    type: Function,
    default: () => {}
  },
  keyCode: {
    type: String,
    default: ''
  },
  keyCateCode: {
    type: String,
    default: ''
  },
  prefix: {
    type: String,
    default: ''
  },
  getApi: {
    type: Function,
    default: () => {}
  },
  deleteApi: {
    type: Function,
    default: () => {}
  },
  updateApi: {
    type: Function,
    default: () => {}
  },
  createApi: {
    type: Function,
    default: () => {}
  },
  movingApi: {
    type: Function,
    default: () => {}
  },
  title: {
    type: String,
    default: ''
  },

  tableType: {
    type: String,
    default: 'single'
  },
  cateFlag: {
    type: Boolean,
    default: true
  },
  cacheName: {
    type: String,
    default: '更新缓存'
  },
  hasPermi: {
    type: String,
    default: ''
  },
  recycle: {
    type: Boolean,
    default: false
  },
  isDel: {
    type: Boolean,
    default: false
  },
  num: {
    type: Number,
    default: 0
  },
  flag: {
    type: Boolean,
    default: true
  },
  appendText: {
    type: String,
    default: '新增'
  },
  phoneFlag: {
    type: Boolean,
    default: false
  },
  layout: {
    type: String,
    default: 'total, sizes, prev, pager, next, jumper'
  },
  timeFlag: {
    type: Boolean,
    default: false
  },
  returnData: {
    type: Object,
    default: null
  },
  batchDelete: {
    type: Boolean,
    default: true
  },
  category: {
    type: Array,
    default: []
  }
})

const emit = defineEmits()
const multipleTableRef = ref(null)
const selectionTable = ref([])
const time = ref([])
const dialogFlag = ref(false)
const handleSelectionChange = (val) => {
  selectionTable.value = val
}
const init = () => {
  getTableList()
}

defineExpose({
  init,
  selectionTable,
  pageData,
  form
})
const disabledDate = (time) => {
  if (startTime.value === '') return
  const minDate = new Date(startTime.value)

  return time.getTime() < minDate.getTime() // 禁用传入日期之前的日期
}
const disabledDate2 = (time) => {
  if (endTime.value === '') return
  const minDate = new Date(endTime.value)

  return time.getTime() > minDate.getTime() // 禁用传入日期之前的日期
}
const funSynRegister = async () => {
  loading.value = true
  let arr = []
  if (props.tableType !== 'expand') {
    arr = selectionTable.value.map((i) => i[props.keyCode])
  }
  try {
    const res = await props.cacheApi(arr)
    loading.value = false
    ElMessage({
      message: '更新缓存成功',
      type: 'success'
    })
  } catch (e) {
    loading.value = false
  }
}
const handleCategoryChange = (val) => {
  form.category = val
  init()
}
const delList = () => {
  emit('delList', selectionTable.value, getTableList)
}
const expansionfun = (val) => {
  pageData.tableData.map((item) => {
    multipleTableRef.value.toggleRowExpansion(item, val)
  })
}
const getTableList = async () => {
  const body = {
    ...form,
    conditions: form.conditions.trim()
  }
  if (props.phoneFlag) {
    body.startTime =
      startTime.value === '' || startTime.value === null
        ? ''
        : startTime.value + ' 00:00:00'
    body.endTime =
      endTime.value === '' || endTime.value === null
        ? ''
        : endTime.value + ' 00:00:00'
  } else {
    if (time.value && time.value.length) {
      body.startTime = time.value[0] + ' 00:00:00'
      body.endTime = time.value[1] + ' 00:00:00'
    }
  }

  if (props.isDel) {
    body.isDel = props.isDel
  }
  const { data } = await props.tableApi(body)
  pageData.tableData = data.records
  pageData.total = data.total
}

watch(
  () => props.num,
  () => {
    init()
  }
)
watch(
  () => props.category,
  () => {
    if (props.phoneFlag) {
      handleCategoryChange(props.category)
    }
  }
)
watch(
  () => props.returnData,
  () => {
    if (props.returnData) {
      const index = pageData.tableData.findIndex(
        (item) => item.id === props.returnData.id
      )
      pageData.tableData[index] = props.returnData
    }
  }
)

init()
useAfterSubmit(getTableList)
// input.value.focus();
</script>
<style scoped lang="scss">
.table-controls {
  height: 50px;
}
.table-controls .el-form-item {
  margin-right: 10px;
  margin-bottom: 8px;
}
.table-controls2 {
  max-height: 100px;
}
.table-controls2 .el-form-item {
  margin-right: 10px;
}
.tree-wrapper {
  margin-top: 12px;
  max-height: 570px;
  /* height: 70%; */
  overflow: auto;
}

.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
}

.table-op span {
  font-size: 12px;
  margin-right: 6px;
  cursor: pointer;
  user-select: none;
}

.table-op .primary {
  color: var(--el-color-primary);
}

.node-icon-wrapper > * {
  margin-left: 4px;
}

.node-icon-wrapper > *:hover {
  color: var(--el-color-primary);
}
</style>
<style lang="scss" scoped>
.attribute-wrapper .el-tree-node__label {
  width: 100%;
}

.attribute-wrapper .el-tree-node__content {
  margin-top: 4px;
}
.tableBox {
  width: 100%;
}
.table {
  width: 100%;
  flex-grow: 1;
}
.text-primary {
  margin-right: 5px;
  cursor: pointer;
}
.text-red-500 {
  cursor: pointer;
}
.button {
  background-color: #fff;
  color: #000;
}
.detail {
  cursor: pointer;
}
// .el-main {
//   padding: 0;
//   padding-left: 10px;
// }
// .app-container {
//   padding: 0;
// }
.title {
  height: 40px;
}
.el-aside {
  background-color: #fff;
}
</style>

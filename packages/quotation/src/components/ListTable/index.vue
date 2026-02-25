<template>
  <el-container class="attribute-wrapper">
    <el-aside class="override-aside" v-if="cateFlag">
      <Category
        :get-api="getApi"
        :create-api="createApi"
        :delete-api="deleteApi"
        :update-api="updateApi"
        :search-api="getApi"
        :batch-category-api="batchCategoryApi"
        :batch-category-list="batchCategoryList"
        :code="keyCateCode"
        :prefix="prefix"
        @change="handleCategoryChange"
        :flag="flag"
      />
    </el-aside>

    <el-main class="!py-0">
      <div v-compute class="flex items-center justify-between title">
        <h2>{{ title }}</h2>
        <slot name="expand"></slot>
      </div>
      <div v-compute class="table-controls">
        <el-form inline>
          <el-form-item>
            <el-input
              v-model="form.conditions"
              :clearable="true"
              placeholder="名称/编码"
              @keydown.enter.prevent="init({ conditions: form.conditions })"
              @clear="init({ page: 1 })"
            />
          </el-form-item>

          <el-form-item>
            <el-button
              @click="init({ conditions: form.conditions })"
              class="button"
            >
              查询
            </el-button>
            <el-button
              type="primary"
              @click="funSynRegister()"
              v-if="cacheFlag"
              v-hasPermi="[hasPermi + 'cache']"
              v-loading="loading"
            >
              {{ cacheName }}
            </el-button>
          </el-form-item>
          <el-form-item style="float: right" v-if="buttonFlag">
            <el-button
              type="warning"
              @click="dialogFlag = true"
              :disabled="selectionTable.length == 0"
              v-if="cateFlag"
              v-hasPermi="[hasPermi + 'move']"
            >
              移动分组
            </el-button>
            <el-button
              type="primary"
              @click="emit('append', form.category, getTableList)"
              v-hasPermi="[hasPermi + 'append']"
            >
              新增
            </el-button>
            <el-button
              type="danger"
              @click="delList"
              :disabled="selectionTable.length == 0"
              v-hasPermi="[hasPermi + 'batchDelete']"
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
          <el-form-item style="float: right" v-if="recycle">
            <div style="display: flex">
              <el-button
                type="danger"
                @click="delList"
                :disabled="selectionTable.length == 0"
                v-hasPermi="[hasPermi + 'batchDelete']"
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
          </el-form-item>
          <el-form-item style="float: right" v-if="tableType == 'expand'">
            <div style="display: flex">
              <el-button type="success" @click="expansionfun(true)">
                展开</el-button
              >
              <el-button
                type="success"
                @click="expansionfun(false)"
                style="margin-right: 20px"
                >折叠</el-button
              >

              <FileUpload
                :isShowTip="false"
                api="/material/saveFormRelExcel"
              ></FileUpload>
            </div>
          </el-form-item>

          <el-form-item style="float: right">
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
          @row-click="rowClick"
          highlight-current-row
          v-compute.target
        >
          <el-table-column
            v-if="!props.selectionType"
            type="selection"
            width="55"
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
      />
    </el-main>
    <MovingPacket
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
    ></MovingPacket>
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
import MovingPacket from '@/components/MovingPacket/index'
import { useHeight, useAfterSubmit } from '@qiyin/hooks'
import { type } from '@qiyin/components/relation/components/jsonConfig'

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
  batchCategoryApi: {
    type: Function,
    default: null
  },
  batchCategoryList: {
    type: Array,
    default: null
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
  selectionType: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits()
const multipleTableRef = ref(null)
const selectionTable = ref([])

const dialogFlag = ref(false)
const handleSelectionChange = (val) => {
  selectionTable.value = val
  emit('selectionChange', val)
}
const init = () => {
  getTableList()
  selectionTable.value = []
}
defineExpose({
  init,
  selectionTable
})

const funSynRegister = async () => {
  loading.value = true
  let arr = []
  if (props.tableType !== 'expand') {
    arr = selectionTable.value.map((i) => i[props.keyCode])
  }
  console.log(arr)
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
init()
useAfterSubmit(getTableList)
// input.value.focus();
const rowClick = (row) => {
  if (props.selectionType) {
    selectionTable.value = [row]
  }
}
</script>
<style scoped lang="scss">
.table-controls {
  height: 50px;
}
.table-controls .el-form-item {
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
</style>

<template>
  <el-container class="attribute-wrapper">
    <el-main>
      <div v-compute class="flex items-center justify-between">
        <div class="text-3xl">配置列表</div>
      </div>
      <div v-compute class="table-controls mt-2">
        <el-form inline>
          <el-form-item>
            <el-select
              v-model="queryForm.type"
              clearable
              @change="getSystem(queryForm.type)"
            >
              <el-option
                v-for="item in category"
                :key="item.keyValue"
                :label="item.value"
                :value="item.keyValue"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button @click="getSystem(queryForm.type)"> 查询 </el-button>
          </el-form-item>
        </el-form>
      </div>
      <div v-for="tableList in tableData" class = 'mt-12'>
        <div class="w-full">
          <span class=" text-xl">{{ tableList.category+': '+mapping[tableList.category] }}</span>
          <div style="float: right; margin-bottom: 10px">
            <el-button
              v-hasPermi="['product:dataSystem:append']"
              type="primary"
              @click="handleAppendSystem(tableList.category)"
            >
              新增
            </el-button>
          </div>
        </div>
        <el-table
          ref="tableRef"
          v-compute.target
          v-loading="loading"
          :data="tableList.children"
          height="100%"
          row-key="idConfig"
          border
          style="width: 100%; margin-bottom: 10px"
          @selection-change="handleSelect"
        >
          <!-- <el-table-column type="selection" reserve-selection width="35" />
          <el-table-column
            prop="globalValue"
            label="名称"
            show-overflow-tooltip
          />
          <el-table-column prop="globalKey" label="编码" show-overflow-tooltip>
          </el-table-column>
          <el-table-column
            prop="category"
            label="分类名称"
            show-overflow-tooltip
          >
            <template #default="{ row }"
              >{{ mapping[Number(row.category)] }}
            </template>
          </el-table-column>
          <el-table-column label="操作" show-overflow-tooltip>
            <template #default="{ row }">
              <div class="table-op">
                <span
                  v-hasPermi="['product:dataSystem:edit']"
                  class="text-blue-500"
                  @click="editData(row)"
                  >编辑</span
                >
              </div>
            </template>
          </el-table-column> -->
          <cols />
        </el-table>
      </div>

      <!-- </wrapper> -->
      <div v-compute class="flex justify-end">
        <Pagination
          v-show="total > 0"
          v-model:page="queryForm.page"
          v-model:limit="queryForm.pageSize"
          :total="total"
          @pagination="getSystem"
        />
      </div>
    </el-main>
    <el-dialog
      :model-value="dialogOpen"
      width="350px"
      :title="isEdit ? '编辑配置' : '新增配置'"
      draggable
      @closed="cancelData"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="80px"
        label-position="right"
      >    
        <el-form-item label="编码" prop="globalKey">
          <el-input v-model="form.globalKey" />
        </el-form-item>
        <el-form-item label="名称" prop="globalValue">
          <el-input v-model="form.globalValue" />
        </el-form-item>
      </el-form>
      <div style="text-align: center">
        <el-button type="primary" style="width: 70%" @click="add">
          提交
        </el-button>
      </div>
    </el-dialog>
  </el-container>
</template>

<script setup lang="jsx" name="DataSystem">
import { GlobalAPI, BasicCategoryAPI } from '@api/index'
import Pagination from '@qiyin/components/Pagination'
import { useCol, useHeight } from '@qiyin/hooks'
import { provide, reactive } from 'vue'
const updateTabel = function (value) {
  queryForm.category = []
  getSystem({ page: 1 })
}

provide('updateTabel', updateTabel)

const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)
const dialogOpen = ref(false)
const isEdit = ref(false)
const category = ref([])

const selection = ref([])
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  code: '',
  conditions: '',
  category: [],
  type: ''
})

const formRef = ref(null)
const form = reactive({
  globalValue: '',
  globalKey: '',
  category: '',
  idConfig: 0
})

const rules = reactive({
  globalValue: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  globalKey: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ],
  category: [
    {
      required: true,
      message: '缺少分类',
      trigger: 'blur'
    }
  ]
})

const mapping = ref()

const { wrapper, vCompute } = useHeight({
  defaultHeight: '180px'
})

const { cols } = useCol([
  {
    type:'setup'
  },
  {
    type:'selection'
  },
  {
    prop:'globalValue',
    label:'名称'
  },
  {
    prop:'globalKey',
    label:'编码'
  },
  {
    prop:'category',
    label:'分类名称',
    render(h,{row}){
      return <div>
        { mapping.value[Number(row.category)] }
      </div>
    }
  },
  {
    prop:'setting',
    label:'操作',
    type:'menu',
    menus:[
      {
        label:'编辑',
        function({row}){
          editData(row)
        }
      }
    ]
  }
],{
  showOverflowTooltip:true,
  id:'foundationDataSystem'
})

function handleSelect(select) {
  selection.value = select
}

function cancelData() {
  dialogOpen.value = false
  isEdit.value = false

  form.globalValue = ''
  form.globalKey = ''
  form.category = ''
  form.idConfig = 0

  formRef.value.clearValidate()
}

function handleAppendSystem(cate) {
  dialogOpen.value = true
  form.category = cate
}

function editData(row) {
  dialogOpen.value = true
  isEdit.value = true

  form.idConfig = row.idConfig
  form.globalValue = row.globalValue
  form.globalKey = row.globalKey
  form.category = row.category
}

async function add() {
  const run = isEdit.value ? GlobalAPI.updateConfig : GlobalAPI.saveConfig
  const valid = await formRef.value.validate().catch((e) => {
    console.log(e)
  })
  if (!valid) return
  const res = await run(form)
  if (res.code === 200) {
    cancelData()
    getSystem()
  }
}
async function getSystem(num) {
  if (num) {
    const res = await GlobalAPI.getConfig({ num })
    tableData.value = res.data
  } else {
    const res = await GlobalAPI.getConfig()
    tableData.value = res.data
  }
  tableData.value.sort(function(a,b){
    return a.category-b.category
  })
  const deps = []
  for (const dep of tableData.value) {
    const index = deps.findIndex((i) => i.category === dep.category)
    if (index <= -1) {
      deps.push({
        category: dep.category,
        children: [dep]
      })
    } else {
      deps[index].children.push(dep)
    }
  }
  tableData.value = deps
}
async function init() {
  const res = await GlobalAPI.getConfigCate()
  mapping.value = res.data
  for (const item in res.data) {
    category.value.push({
      value: res.data[item],
      keyValue: Number(item)
    })
  }
}

init()
getSystem()
</script>
<style scoped>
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
<style>
.attribute-wrapper .el-tree-node__label {
  width: 100%;
}

.attribute-wrapper .el-tree-node__content {
  margin-top: 4px;
}
</style>

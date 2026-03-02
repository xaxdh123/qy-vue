<template>
  <div>
    <div v-compute>
      <el-form size="small">
        <div class="flex flex-wrap space-x-4">
          <form-items @keydown.enter="handleQuery" />
          <el-button type="primary" class="w-15 ml-2" @click="handleQuery">
            查询
          </el-button>
        </div>
      </el-form>
    </div>
    <div v-compute class="flex justify-end mb-1">
      <!-- <FileUpload :isShowTip="false" api="dianSan/dsSkuImportExcel">
        <template #addTemp>
          <el-button type="success" :loading="syncLoading">导入SKU</el-button>
        </template>
      </FileUpload>
      
      <el-button
        type="primary"
        @click="exportLoad('dianSan/dsSkuImportTemplate','材料模板.xlsx','get')"
        :loading="syncLoading"
        class="ml-2"
        >获取导入模板</el-button
      > -->
      <FileUpload :isShowTip="false" api="dianSan/dsSkuCostImport" :callBack="uploadBack">
        <template #addTemp>
          <el-button type="success" :loading="syncLoading">导入公式</el-button>
        </template>
      </FileUpload>
      
      <el-button
        type="primary"
        @click="exportLoad('dianSan/dsSkuCostImportTemplate','公式模板.xlsx','get')"
        :loading="syncLoading"
        class="ml-2"
        >获取导入公式模板</el-button
      >
      <el-button
        type="primary"
        disabl
        :disabled="!selection.length"
        @click="addTaps"
        class="ml-2"
        >批量打标</el-button
      >
      <el-button
        type="primary"
        @click="exportLoad('dianSan/dsSkuExport','材料.xlsx','post')"
        :loading="syncLoading"
        class="ml-2"
        >导出</el-button
      >
      <el-button type="warning" @click="sync" :loading="syncLoading"
        >同步</el-button
      >
    </div>
    <wrapper>
      <qy-table
        ref="tableRef"
        v-compute.target
        v-loading="loading"
        :data="list"
        border
        height="100%"
        tooltip-effect="dark"
        row-key="skuId"
        @selection-change="handleSelect"
      >
        <cols />
        <el-table-column prop="skuCostList" label="报价公式" :width="350">
          <template #default="{ row }">
            <div>
              <formula
               :key="key"
                :ref="(el) => (formulaRef[row.skuId] = el)"
                :disabled="!row.updateRow"
                :list="row.skuCostList"
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="skuMark" label="标签" :width="200">
          <template #default="{ row }">
            <div class="flex items-start flex-wrap">
              <el-tag 
               class="mb-[1px] ml-[2px]" 
               v-for="item in row.skuMark?.split(',')">
                {{item}}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" :width="120">
          <template #default="{ row }">
            <div>
              <el-button
                v-if="row.updateRow"
                link
                type="success"
                size="small"
                @click="handleUpdate(row)"
              >
                确认
              </el-button>

              <el-button
                v-else
                type="primary"
                size="small"
                link
                @click="updateRow(row)"
              >
                修改
              </el-button>
              <el-button
                type="primary"
                size="small"
                style="margin-left: 0px"
                link
                @click="tagsDeal(row)"
              >
                编辑标签
              </el-button>
            </div>
          </template>
        </el-table-column>
      </qy-table>
    </wrapper>
    <Pagination
      v-show="total > 0"
      v-model:page="query.page"
      v-model:limit="query.pageSize"
      v-compute
      :total="total"
      @pagination="handleQuery"
    />
  </div>
</template>

<script setup lang="jsx" name="LabelGoodsMaterialList">
import FileUpload from '@/components/FileUpload'
import qyDialog from '@qiyin/components/qyDialog'
import TagsEdit from './tagsEdit.vue'

import { useCol, useFormItem, useHeight, useOperateMode, useCreateInstance, useKey } from '@qiyin/hooks'
import { FlowAPI, MatchAPI, RequestAPI, DianSanAPI } from '@api/index'
import { useRequest } from 'vue-request'
import Pagination from '@qiyin/components/Pagination'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import { ElMessageBox, ElMessage } from 'element-plus'
import Exrel from '@/plugins/download'
import to from 'await-to-js'
import formula from '../processList/formula'
import { amountFormatter, resolveInfinity } from '@qiyin/utils'

const [key, updateKey] = useKey()
import { nextTick } from 'vue'

const list = ref([])
const total = ref(0)
const tableRef = ref(null)
const loading = ref(true)
const syncLoading = ref(false)
const btnLoading = ref(false)
const tagRef = ref(null)
const createInstance = useCreateInstance()

const query = reactive({
  page: 1,
  pageSize: 20
})
const selection = ref([])
const formulaRef = ref({})

const { wrapper, vCompute } = useHeight()

const { modelForm, formItems, formItem } = useFormItem([
  {
    label: 'id',
    key: 'skuId',
    type: 'string'
  },
  {
    label: 'spu编码',
    key: 'spuName',
    type: 'string'
  },
  {
    label: 'sku名称',
    key: 'skuName',
    type: 'string'
  },
  {
    label: 'sku编码',
    key: 'skuCode',
    type: 'string'
  },
  {
    label: '规格',
    key: 'specName',
    type: 'string'
  },
  {
    label: '标签',
    key: 'skuMark',
    type: 'string'
  },

])

const { cols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      label: 'id',
      prop: 'skuId',
      width: 75
    },
    {
      label: 'sku名称',
      prop: 'skuName'
    },
    {
      label: 'sku编码',
      prop: 'skuCode'
    },
    {
      label: '规格名称',
      prop: 'specName'
    },
    {
      label: 'spu名称',
      prop: 'spuName'
    },
    {
      label: 'spu分类名称',
      prop: 'spuCateName'
    }
  ],
  {
    showOverflowTooltip: true
  }
)

function exportLoad(url,name,method) {
  Exrel.nameSave(url, {data:query},name,method)
}

function updateRow(row) {
  row.updateRow = true
  nextTick(() => {
    console.log(formulaRef.value[row.skuId], formulaRef)
    formulaRef.value[row.skuId].trigger()
  })
}
function addTaps() {
  console.log('selection',selection.value)      //  setSkuMarkBatch
  ElMessageBox.prompt('请输入标签内容', '批量增加标签', {
    confirmButtonText: '打标',
    cancelButtonText: '取消',
  })
    .then( async({ value }) => {
       let arr = selection.value.map(item => {
        return {
          skuMark: value,
          skuId: item.skuId
        }
       })
       
        const [err, res] = await to(
          DianSanAPI.setSkuMarkBatch(arr)
        )
        if(!err) {
          ElMessage.success('打标成功')
          handleQuery()
        }
    })
}
function uploadBack(params, fn) {
  if(fn) fn()
  handleQuery()
}
function tagsDeal(row) {
  console.log('标签编辑:', row)     
  const { destroy } = createInstance(
    <qyDialog
      width={600}
      modelValue={true}
      show-fullscreen={false}
      title="标签编辑"
      confirmProps={computed(() => ({
        loading: btnLoading.value
      }))}
      onCancel={() => destroy()}
      onConfirm={async () => {
        btnLoading.value = true
        const [err, res] = await to(
          DianSanAPI.setSkuMark({
            skuId: row.skuId,
            skuMark: tagRef.value.getData().join(',')
          })
        )
        if(!err) {
          ElMessage.success('修改成功')
          btnLoading.value = false
          handleQuery()
          destroy()
        }
        btnLoading.value = false
      }}
    >
      <TagsEdit ref={tagRef} tagsText={ row.skuMark } />
    </qyDialog>
  )
}
async function handleUpdate(row) {
  console.log({ row })
  const [err, res] = await to(
    DianSanAPI.updateDsSku({
      skuId: row.skuId,
      skuCostList: row.skuCostList.map((formula) => ({
        ...formula,
        costEachOne: Math.round(formula.costEachOne * 100),
        costMustStart: Math.round(formula.costMustStart * 100),
        endNum: resolveInfinity(formula.endNum),
        fromQuoteStartNum: resolveInfinity(formula.endNum),
        insertLeft: +formula.insertLeft
      }))
    })
  )
  if (!err) {
    ElMessage.success('更新成功')
    handleQuery()
    
  }
}

async function sync() {
  syncLoading.value = true
  const [err, res] = await to(DianSanAPI.saveErpDiansanSpu())
  if (!err) {
    ElMessage.success('同步成功')
    handleQuery()
  }
  syncLoading.value = false
}

async function handleQuery(pagination) {
  loading.value = true
  query.page = pagination?.page || query.page
  const [err, res] = await to(
    DianSanAPI.getDsSkuPage({
      ...query,
      ...modelForm
    })
  )
  if(err) return 
  list.value = res.data.records.map((i) => ({
    ...i,
    skuCostList: i.skuCostList.map((formula) => ({
      ...formula,
      costEachOne: amountFormatter(formula.costEachOne / 100),
      costMustStart: amountFormatter(formula.costMustStart / 100)
    })),
    updateRow: false
  }))
  updateKey()
  total.value = res.data.total
  loading.value = false
}

function handleSelect(select) {
  selection.value = select
}

async function init() {
  await handleQuery()
}

init()
</script>
<style>
.el-table .warning-row {
  --el-table-tr-bg-color: var(--el-color-error-light-9);
}

.el-table .success-row {
  --el-table-tr-bg-color: var(--el-color-success-light-9);
}
</style>

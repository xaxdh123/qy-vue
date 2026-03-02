<template>
  <el-container class="attribute-wrapper">
    <el-aside class="override-aside">
      <Category
        :get-api="BasicModel.getModelCategory"
        :delete-api="BasicModel.deleteCategory"
        :create-api="BasicModel.saveCategory"
        :update-api="BasicModel.updateCategory"
        :search-api="BasicModel.getChildCategory"
        code="limitModelCateCode"
        name="limitModelCateName"
        :prefix="CODE_ENUM.ATTR_TEMPLATE_CATE_CODE"
        @change="handleCategoryChange"
      />
    </el-aside>
    <el-main>
      <div v-compute class="append-header">
        <router-link
          :to="{ name: 'Attributes' }"
          style="display: flex"
          class="hover:text-blue-500 transition-colors"
        >
          <el-icon :size="24" style="margin: auto">
            <Back />
          </el-icon>
          <div class="text-3xl">属性值模板列表</div>
        </router-link>
      </div>

      <div v-compute class="table-controls mt-2">
        <el-form inline>
          <el-form-item>
            <el-input
              v-model="queryForm.conditions"
              clearable
              placeholder="属性名称"
              @keydown.enter="getAttributes({ page: 1 })"
              @clear="getAttributes({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-select
              v-model="queryForm.type"
              clearable
              @change="getAttributes({ page: 1 })"
            >
              <el-option
                v-for="item in config"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button @click="getAttributes({ page: 1 })"> 查询 </el-button>
          </el-form-item>
          <el-form-item style="float: right">
            <el-button
              type="warning"
              @click="isMove = true"
              :disabled="selection.length === 0"
            >
              移动分组
            </el-button>
            <el-button type="primary" @click="handleAppendAttribute">
              新增
            </el-button>
            <el-button
              style="margin-left: 8px"
              type="danger"
              :disabled="selection.length === 0"
              @click="deleteList"
            >
              批量删除
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <wrapper>
        <el-table
          ref="tableRef"
          v-compute.target
          v-loading="loading"
          :data="tableData"
          height="100%"
          row-key="limitModelCode"
          border
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <cols />
        </el-table>
      </wrapper>
      <div v-compute class="flex justify-end">
        <Pagination
          v-show="total > 0"
          v-model:page="queryForm.page"
          v-model:limit="queryForm.pageSize"
          :total="total"
          @pagination="getAttributes"
        />
      </div>
    </el-main>
    <Overlay
      v-if="isOverlay"
      :open="isOverlay"
      :over-value="overValue"
      :overModelName="overModelName"
      @close="isOverlay = false"
    />
    <moving-packet
      v-if="isMove"
      :open="isMove"
      :get-api="BasicModel.getModelCategory"
      :save-api="BasicModelAPI.moveBatch"
      :default-code="selection.map((item) => item.limitModelCode)"
      code="limitModelCateCode"
      name="limitModelCateName"
      :prefix="CODE_ENUM.ATTR_TEMPLATE_CATE_CODE"
      @close="isMove = false"
      @successfulMove="
        () => {
          handleCategoryChange()
          selection = []
          tableRef.clearSelection()
        }
      "
    />
  </el-container>
</template>

<script setup name="AttributeTemplate" lang="jsx">
import { ref, reactive, watch, provide } from 'vue'
import { GlobalAPI, BasicModel } from '@/api/system'
import { BasicAPI, BasicCategoryAPI, BasicModelAPI } from '@api/index'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import { ElMessage, ElMessageBox } from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import { useAfterSubmit, useHeight,useCol } from '@qiyin/hooks'
import Category from '@/components/Category'
import { getCodePath } from '@/utils'
import Overlay from './Overlay.vue'

import movingPacket from '@/components/movingPacket'

const updateTabel = function (value) {
  queryForm.category = []
  getAttributes({ page: 1 })
}

useAfterSubmit(getAttributes)

provide('updateTabel', updateTabel)

const config = ref([])
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)
const selection = ref([])
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  code: '',
  conditions: '',
  category: [],
  type: ''
})

const router = useRouter()
const overValue = ref()
const overModelName = ref()
const isOverlay = ref(false)
const isMove = ref(false)
const { wrapper, vCompute } = useHeight({
  defaultHeight: '180px'
})

const { cols } = useCol(
  [
    {
      type: 'setup'
    },
    {
      type: 'selection'
    },
    {
      label: '编码',
      prop: 'limitModelCode',
      render(h, { row }) {
        return (
          <RouterLink
            class="text-primary underline"
            to={getCodePath(row.limitModelCode, true)}
          >
            {row.limitModelCode}
          </RouterLink>
        )
      }
    },
    {
      label: '名称',
      prop: 'limitModelName'
    },
    {
      label: '分类名称',
      prop: 'limitModelCateName',
      width:160
    },
    {
      label: '选择',
      prop: 'attrIsMulti',
      width:100,
      render(h, { row }) {
        return <div>{row.attrIsMulti < 1 ? '单选' : '多选'}</div>
      }
    },
    {
      label: '排序',
      prop: 'sortNo',
      width:70
    },
    {
      label: '状态',
      prop: 'curStatus',
      render(h, { row }) {
        return row.curStatus === 0 ? '启用' : '禁用'
      },
      width:70
    },
    {
      label: '备注',
      prop: 'remark'
    },
    {
      type: 'menu',
      label: '操作',
      menus: [
        {
          permission: ['product:attributeTemp:copy'],
          label: '复制属性模板',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.ATTR_TEMPLATE_APPEND_ROUTE,
              query: { limitModelCode: row.limitModelCode }
            })
          }
        },
        {
          permission: ['product:attributeTemp:edit'],
          label: '编辑属性模板',
          function({ row }) {
            router.push({
              name: ROUTE_NAME_ENUM.ATTR_TEMPLATE_EDIT_ROUTE,
              query: { limitModelCode: row.limitModelCode }
            })
          }
        },
        {
          permission: ['product:attributeTemp:overlay'],
          label: '覆盖属性模板',
          function({ row }) {
            overlaySelection(row)
          }
        },
        {
          type:'danger',
          permission: ['product:craft:delete'],
          label: '删除属性模板',
          function({ row }) {
            deleteAttribute(row.limitModelCode)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationattributeTemplate'
  }
)


function handleSelect(select) {
  selection.value = select
}

function handleAppendAttribute() {
  router.push({
    name: ROUTE_NAME_ENUM.ATTR_TEMPLATE_APPEND_ROUTE,
    query: { limitModelCateCode: queryForm.category[0] }
  })
}

async function getAttributes(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim()
  }
  const res = await BasicModel.getModelList(body)
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

async function handleCategoryChange(node) {
  queryForm.category = node
  loading.value = true
  await getAttributes()
  loading.value = false
}

async function overlaySelection(value) {
  isOverlay.value = true
  overValue.value = value.limitModelCode
  overModelName.value = value.limitModelName
}

async function getAttrValue() {
  const { data: configRes } = await GlobalAPI.getConfig(1)
  config.value = configRes
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的属性吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const code = selection.value.map((i) => i.limitModelCode)
    const res = await BasicModel.delAttrModel(code)
    if (res.code === 200) {
      ElMessage.success('批量删除成功')
      queryForm.page = 1
      getAttributes()
      // 清除选中状态
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}

function deleteAttribute(limitModelCode) {
  ElMessageBox({
    title: '删除属性',
    message: '确认要删除该属性吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        const code = [limitModelCode]
        instance.confirmButtonText = '删除中...'
        const res = await BasicModel.delAttrModel(code)
        if (res.code === 200) {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          getAttributes()
          done()
        } else {
          ElMessage.error(res.msg)
        }
      } else {
        done()
      }
    }
  })
}

getAttributes()
getAttrValue()
</script>
<style scoped>
.table-controls .el-form-item {
  margin-right: 10px;
}
.append-header {
  display: flex;
  align-items: center;
}
.append-header .el-icon {
  font-size: 1.3rem;
  margin-right: 8px;
  cursor: pointer;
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
  color: var(--el-color-primary);
  cursor: pointer;
  user-select: none;
}
.node-icon-wrapper > * {
  margin-left: 4px;
}
.node-icon-wrapper > *:hover {
  color: var(--el-color-primary);
}
.attribute-wrapper .el-aside {
  background-color: unset;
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

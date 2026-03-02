<template>
  <el-dialog
    :model-value="props.open"
    width="1200px"
    :title="`使用 ${props.overModelName} 模板的属性列表`"
    destroy-on-close
    draggable
    @opened="init"
    @closed="handleClosed"
  >
    <div>
      <div>
        <el-table
          ref="tableRef"
          v-loading="loading"
          row-key="attrCode"
          :data="tableData"
          border
          height="350"
          style="width: 100%"
          @selection-change="handleSelect"
          @row-click="pushRow"
        >
          <el-table-column type="selection" reserve-selection width="35" />
          <el-table-column
            prop="attrCode"
            label="编码"
            width="120"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <router-link
                class="text-blue-600 underline"
                :to="getCodePath(row.attrCode, true)"
                target="_blank"
              >
                {{ row.attrCode }}
              </router-link>
            </template>
          </el-table-column>
          <el-table-column
            prop="attrName"
            label="名称"
            width="180"
            show-overflow-tooltip
          />
          <el-table-column
            prop="attrCateCode"
            label="分类"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div>
                {{ Categorys[row.attrCateCode] }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="attrIsMulti"
            label="选择"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div>
                {{ row.attrIsMulti < 1 ? '单选' : '多选' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="attrKeyType"
            label="来源类型"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div>
                {{ configs[row.attrKeyType] }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="sortNo" label="排序" show-overflow-tooltip />
          <el-table-column prop="curStatus" label="状态" show-overflow-tooltip>
            <template #default="{ row }">
              <div :class="row.curStatus === 0 ? '' : 'text-red-500'">
                {{ row.curStatus === 0 ? '启用' : '禁用' }}
              </div>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-wrapper">
          <pagination
            v-show="total > 0"
            v-model:page="queryForm.page"
            v-model:limit="queryForm.pageSize"
            :total="total"
            @pagination="crafts"
          />
        </div>
        <div style="text-align: center">
          <el-button
            type="primary"
            style="width: 250px; margin-top: 10px"
            @click="handleAddAttribute"
          >
            确定覆盖
          </el-button>
        </div>
      </div>
    </div>
  </el-dialog>
  <el-dialog
    v-model="addCraftDialog"
    width="1400px"
    draggable
    destroy-on-close
    top="20px"
    append-to-body
  >
    <add-craft
      ref="addAttributeRef"
      show-submit
      :onlyattr-key-type="queryForm.type"
      @on-submit="
        () => {
          addCraftDialog = false
          crafts()
        }
      "
    />
  </el-dialog>
</template>

<script setup lang="ts">
import { BasicAPI, GlobalAPI, BasicCategoryAPI } from '@api/index'
import { GlobalAPI as GlobalAPIType } from '@/api/system'
import addCraft from '@/views/craft/append/index.vue'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { ElMessage } from 'element-plus'
import { getCodePath } from '@/utils'
import { ref, reactive, computed } from 'vue'
import { useCategory, usePaginationSelect } from '@/hooks'
import { useConfig } from '@/hooks'

// interface

type PropsType = {
  /*
  打开
  */
  open?: boolean
  /*
  已选中
  */
  overValue?: string,
  /**
   * 模板名称
   */
  overModelName?: string
}

const props = withDefaults(defineProps<PropsType>(), {
  open: true,
  overValue: '',
  overModelName:''
})
const configs = ref([])
const Categorys = ref([])

const addCraftDialog = ref(false)
const tableData = ref([])
const selection = ref([])
const addAttributeRef = ref(false)
const total = ref(0)
const tableRef: any = ref(null)
const loading = ref(false)
const queryForm = reactive({
  page: 1,
  type: '',
  pageSize: 10,
  category: [],
  conditions: ''
})

const emit = defineEmits(['close', 'add-attribute'])

async function crafts(pagination?: { page: any } | undefined) {
  loading.value = true
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    code: props.overValue
  }

  const res = await (BasicAPI.getAttrByModel as any)(body)
  tableData.value = res.data

  loading.value = false
  return res
}

function handleSelect(value: any) {
  selection.value = value
}

function pushRow(row: any) {
  const indexTag = selection.value.findIndex((val) => val === row)
  if (indexTag === -1) {
    tableRef.value.toggleRowSelection(row, true)
  }
}

function handleClosed() {
  emit('close')
}

async function handleAddAttribute() {
  if (!selection.value.length) return ElMessage.warning('请选择数据')
  const body = {
    code: props.overValue,
    codes: selection.value.map((item) => item.attrCode)
  }
  const res = await BasicAPI.synAttr(body)
  if (res.code === 200) {
    ElMessage.success('覆盖成功')
  }
  emit('close')
}

async function getConfig() {
  const res = await GlobalAPIType.getConfig(1)
  for (const item in res.data) {
    configs.value[res.data[item]['globalKey']] = res.data[item]['globalValue']
  }

  const cates = await (BasicCategoryAPI.getCategoryList as any)()
  for (const item in cates.data) {
    Categorys.value[cates.data[item]['cateAttrCode']] = cates.data[item]['cateName']
  }
}

async function init() {
  getConfig()
  // 获取数据
  await crafts()
}
</script>

<style lang="scss" scoped>
.selected-attrs {
  display: flex;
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
.pagination-wrapper {
  margin-bottom: 30px;
}
.tag-wrapper {
  > * {
    margin-right: 8px;
  }
}
</style>

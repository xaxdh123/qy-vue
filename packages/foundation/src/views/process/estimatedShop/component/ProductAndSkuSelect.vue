<template>
  <qy-dialog
    :title="dialogTitle"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="handleClosed"
    width="1400px"
    top="20px"
    align-center
    append-to-body
  >
    <div class="flex">
      <div class="basis-full">
        <div class="flex justify-between" v-if="!isEdit">
          <div
            class="w-[90%] selected-attrs max-h-[200px] overflow-y-auto py-2"
          >
            <span class="whitespace-nowrap">已选项</span>
            <div class="flex flex-wrap items-center">
              <div
                v-if="state.selection.length"
                class="inline-flex flex-wrap items-center"
              >
                <el-tooltip
                  content="拖拽选择调整顺序"
                  placement="right"
                  effect="light"
                >
                  <div class="inline-block">
                    <draggable
                      v-model="state.selection"
                      item-key="finishedProductCode"
                      class="cursor-move inline-flex flex-wrap"
                      @start="state.drag = true"
                      @end="state.drag = false"
                    >
                      <template #item="{ element }">
                        <div class="inline-block mb-0.5 mr-1">
                          <el-popover
                            placement="bottom"
                            trigger="hover"
                            popper-style="max-width: 500px; width: max-content; max-height: 500px; overflow-y: auto;"
                          >
                            <template #reference>
                              <el-badge
                                v-if="getSelectedMaterialCount(element) > 0"
                                :value="getSelectedMaterialCount(element)"
                                type="primary"
                                class="ml-1"
                              >
                                <el-tag
                                  closable
                                  disable-transitions
                                  @close="handleCloseTag(element)"
                                >
                                  {{ element.finishedProductName }}
                                </el-tag>
                              </el-badge>
                              <el-tag
                                v-else
                                closable
                                disable-transitions
                                @close="handleCloseTag(element)"
                              >
                                {{ element.finishedProductName }}
                              </el-tag>
                            </template>
                            <div>
                              <div class="font-bold mb-1">已选材质:</div>
                              <div
                                v-if="getSelectedMaterials(element).length > 0"
                              >
                                <el-tag
                                  v-for="material in getSelectedMaterials(
                                    element
                                  )"
                                  :key="material.attrValueDevelop"
                                  type="primary"
                                  size="small"
                                  class="mr-1 mb-1"
                                >
                                  {{ material.attrValueDisplay }}
                                </el-tag>
                              </div>
                              <div v-else>
                                <el-tag type="info" size="small"
                                  >无选中材质</el-tag
                                >
                              </div>
                            </div>
                          </el-popover>
                        </div>
                      </template>
                    </draggable>
                  </div>
                </el-tooltip>
                <el-tag
                  type="danger"
                  size="small"
                  class="ml-1 mb-0.5 cursor-pointer flex-shrink-0"
                  @click="clearAllSelections"
                >
                  删除所有
                </el-tag>
              </div>
              <div v-if="!state.selection.length">
                <el-tag type="info"> 无 </el-tag>
              </div>
            </div>
          </div>
          <div class="w-[120px] text-right">
            <el-button size="small" @click="copySelection" :disabled="isEdit"
              >复制</el-button
            >
            <el-button
              size="small"
              @click="state.pasteDataDialog = true"
              :disabled="isEdit"
              >粘贴</el-button
            >
          </div>
        </div>
        <div class="mt-4">
          <el-form inline>
            <div class="flex justify-between">
              <div>
                <el-form-item label="分类" v-if="ProductAPI.getProductCategory">
                  <el-tree-select
                    :disabled="isEdit"
                    v-model="queryForm.category"
                    class="w-full"
                    :data="state.categories"
                    clearable
                    placeholder="请选择分类"
                    check-strictly
                    :render-after-expand="false"
                    @change="handleConditionChange"
                  />
                </el-form-item>
                <el-form-item label="类型" v-if="configs.length > 0">
                  <el-select
                    v-model="queryForm.type"
                    @change="handleConditionChange"
                    clearable
                    :disabled="!!props.attrKeyType || isEdit"
                  >
                    <el-option
                      v-for="item in configs.map((i) => ({
                        value: i.globalKey,
                        label: i.globalValue
                      }))"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item label="搜索">
                  <el-input
                    :disabled="isEdit"
                    v-model="queryForm.conditions"
                    clearable
                    style="width: 200px"
                    @keydown.enter.prevent="handleConditionChange"
                  />
                </el-form-item>
                <el-form-item>
                  <el-button
                    type="primary"
                    @click="handleConditionChange"
                    :disabled="isEdit"
                  >
                    查询
                  </el-button>
                </el-form-item>
              </div>
              <div>
                <el-button
                  type="primary"
                  @click="state.dialogOpen = true"
                  v-if="true"
                  :disabled="isEdit"
                >
                  新增
                </el-button>
              </div>
            </div>
          </el-form>
          <div style="max-height: 605px">
            <div>
              <div>
                <el-table
                  ref="tableRef"
                  :data="state.tableData"
                  v-loading="loading"
                  highlight-current-row
                  @select="handleSelect"
                  @select-all="handleSelectAll"
                  row-key="finishedProductCode"
                  :row-class-name="tableRowClassName"
                  border
                  height="500"
                >
                  <el-table-column
                    v-if="
                      props.single ? 'single' : 'multi' === 'multi' && !isEdit
                    "
                    type="selection"
                    reserve-selection
                    width="35"
                  />
                  <el-table-column
                    prop="finishedProductCode"
                    label="编码"
                    width="150"
                    show-overflow-tooltip
                  >
                    <template #default="{ row }">
                      <router-link
                        class="text-blue-600 underline"
                        :to="getCodePath(row.finishedProductCode, true)"
                        target="_blank"
                        @click.stop
                      >
                        {{ row.finishedProductCode }}
                      </router-link>
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="finishedProductName"
                    label="名称"
                    width="180"
                    show-overflow-tooltip
                  />
                  <el-table-column
                    prop="attrValueType"
                    label="类型"
                    width="90"
                    show-overflow-tooltip
                  >
                    <template #default="{ row }">
                      <span>
                        {{ mapping[row.productTypeCode] }}
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="finishedProductName" label="材质属性">
                    <template #default="{ row }">
                      <div class="flex flex-wrap gap-1 my-1">
                        <template
                          v-for="attr in row.materialAttrList"
                          :key="attr.productAttrType"
                        >
                          <div
                            v-for="item in attr.saleFinishedProductAttrValues"
                            :key="item.attrValueDevelop"
                            class="inline-flex"
                            @click.stop
                          >
                            <!-- 修改材质属性显示逻辑，为所有标签添加点击事件 -->
                            <el-badge
                              v-if="isMaterialSelected(row, item)"
                              is-dot
                              class="item mr-1 cursor-pointer"
                              type="primary"
                              @click.stop="
                                toggleMaterialSelection(row, attr, item)
                              "
                            >
                              <el-tag type="primary" disable-transitions>
                                {{ item.attrValueDisplay }}
                              </el-tag>
                            </el-badge>
                            <el-tag
                              disable-transitions
                              v-else
                              type="info"
                              class="mr-1 cursor-pointer"
                              @click.stop="
                                toggleMaterialSelection(row, attr, item)
                              "
                            >
                              {{ item.attrValueDisplay }}
                            </el-tag>
                          </div>
                        </template>
                      </div>
                    </template>
                  </el-table-column>
                </el-table>
              </div>

              <div>
                <pagination
                  class="!mb-0"
                  v-show="state.total > 0"
                  v-model:page="queryForm.page"
                  v-model:limit="queryForm.pageSize"
                  :total="state.total"
                  @pagination="handleConditionChange"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <el-dialog v-model="state.pasteDataDialog" title="粘贴数据">
      <div>
        <el-input type="textarea" v-model="state.pasteData" :rows="8">
        </el-input>
        <div class="mt-2 text-right">
          <el-button @click="state.pasteDataDialog = false">取消</el-button>
          <el-button type="primary" @click="setSelection(state.pasteData)"
            >确认</el-button
          >
        </div>
      </div>
    </el-dialog>

    <qy-dialog
      :model-value="state.dialogOpen"
      :layout="false"
      title="新增产品"
      width="1400px"
      draggable
      destroy-on-close
      append-to-body
      top="20px"
      @close="state.dialogOpen = false"
    >
      <add-product
        show-submit
        :onlyattr-key-type="queryForm.type"
        @on-submit="
          () => {
            state.dialogOpen = false
            handleConditionChange()
          }
        "
      />
    </qy-dialog>
  </qy-dialog>
</template>

<script setup name="" lang="ts">
import { ProductAPI } from '@api/index'
import { useConfig } from '@/hooks'
import { getCodePath } from '@/utils'
import addProduct from '@/views/product/component/index.vue'
import { ref, reactive, watch, nextTick } from 'vue'
import { usePaginationSelect } from '@qiyin/hooks'
import { ElMessage } from 'element-plus'
import to from 'await-to-js'
import draggable from 'vuedraggable'
import { useClipboard } from '@vueuse/core'
import qyDialog from '@qiyin/components/qyDialog'
import { arrayToTree, addPropertyToTree } from '@qiyin/utils'

type PropsType = {
  /**
   * 是否打开
   */
  open: boolean
  /**
   * 限定属性类型
   */
  attrKeyType?: string
  /**
   * 标题
   */
  title?: string
  /**
   * 已选中的
   */
  defaultCodes?: string[]
  /**
   * 判断是不是必选工艺
   */
  single?: boolean
  /**
   * 不可选的属性列
   */
  selectable?: () => boolean
  /**
   * 通过编辑进来的编辑内容
   */
  editForm?: any
  /**
   * 选中的内容
   */
  selectList?: Object[]
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  attrKeyType: '',
  defaultCodes: () => [],
  single: false,
  selectable: () => true,
  editForm: () => ({}),
  selectList: () => []
})

// 计算对话框标题
const dialogTitle = props.title || '选择产品'

const tableRef = ref()
const loading = ref(false)
const isEdit = ref(false)
const queryForm = reactive({
  category: [],
  code: '',
  conditions: '',
  page: 1,
  pageSize: 10,
  type: '',
  ...(props.attrKeyType ? { type: props.attrKeyType } : {})
})

const state = reactive({
  total: 0,
  tableData: [],
  open: false,
  selection: [],
  categories: [],
  types: [],
  tableRef: null,
  drag: false,
  dialogOpen: false,
  pasteData: '',
  pasteDataDialog: false,
  selectedMaterials: new Map()
})

const { mapping, getConfig, configs } = useConfig(7)
getConfig()

const { copy } = useClipboard()

const emit = defineEmits(['close', 'add-attribute'])

watch(
  () => state.pasteDataDialog,
  () => {
    state.pasteData = ''
  }
)

async function init() {
  // 初始化时处理 selectList 回显
  if (props.selectList && props.selectList.length > 0) {
    state.selection = [...props.selectList]

    // 处理每个选中项的材质选择回显
    props.selectList.forEach((item) => {
      if (item.selectedMaterials && item.selectedMaterials.length > 0) {
        const selectedMaterialsSet = new Set(
          item.selectedMaterials.map((mat: any) => mat.attrValueDevelop)
        )
        state.selectedMaterials.set(
          item.finishedProductCode,
          selectedMaterialsSet
        )
      }
    })
  }

  await getCategory()
  await handleConditionChange()
}

async function getData(pagination?) {
  const category = getCategoryQueryParam(state.categories)
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim(),
    category
  }

  if (props.editForm && Object.keys(props.editForm).length > 0) {
    isEdit.value = true
    body.conditions = props.editForm.finishedProductCode
    body.pageSize = 1
    body.page = 1
  }

  if (props.attrKeyType) {
    body.type = props.attrKeyType
  }

  let [err, res] = await to(ProductAPI.getProductPage(body))
  if (err) return

  state.tableData = res.data.records
  state.total = res.data.total

  // 如果是编辑模式且回显数据存在，设置选中状态
  if (
    props.editForm &&
    Object.keys(props.editForm).length > 0 &&
    res.data.records.length > 0
  ) {
    // console.log('res.data.records', props.editForm)
    const editRecord = res.data.records[0]
    // 自动选中编辑项
    state.selection = [editRecord]

    // 如果编辑项有已选材质，恢复这些材质的选择状态
    if (
      props.editForm.selectedMaterials &&
      props.editForm.selectedMaterials.length > 0
    ) {
      const selectedMaterialsSet = new Set(
        props.editForm.selectedMaterials.map((mat: any) => mat.attrValueDevelop)
      )
      state.selectedMaterials.set(
        editRecord.finishedProductCode,
        selectedMaterialsSet
      )
    }

    nextTick(() => {
      // 设置表格行选中状态
      if ((props.single ? 'single' : 'multi') === 'multi') {
        tableRef.value?.toggleRowSelection(editRecord, true)
      } else {
        tableRef.value?.setCurrentRow(editRecord)
      }
    })
  } else {
    nextTick(() => {
      // 分页后保持选中状态
      state.tableData.forEach((row) => {
        const isSelected = state.selection.some(
          (selectedItem) =>
            selectedItem.finishedProductCode === row.finishedProductCode
        )
        if (isSelected) {
          if ((props.single ? 'single' : 'multi') === 'multi') {
            tableRef.value?.toggleRowSelection(row, true)
          } else {
            tableRef.value?.setCurrentRow(row)
          }
        }
      })

      // 处理 selectList 中项目的选中状态
      if (props.selectList && props.selectList.length > 0) {
        state.tableData.forEach((row) => {
          const isSelected = props.selectList.some(
            (selectedItem: any) =>
              selectedItem.finishedProductCode === row.finishedProductCode
          )
          if (isSelected) {
            if ((props.single ? 'single' : 'multi') === 'multi') {
              tableRef.value?.toggleRowSelection(row, true)
            } else {
              tableRef.value?.setCurrentRow(row)
            }
          }
        })
      }
    })
  }

  return res
}

async function getCategory() {
  const [err, res] = await to(ProductAPI.getProductCategory())
  if (err) return

  const tree = arrayToTree(res.data, 'cateProductCode')
  addPropertyToTree(tree, 'cateName', 'cateProductCode')
  state.categories = tree
}

async function handleConditionChange() {
  loading.value = true
  await getData()
  loading.value = false
}

function copySelection() {
  copy(JSON.stringify(state.selection))
  ElMessage.success('复制成功')
}

function setSelection(data) {
  try {
    if (typeof data === 'string') {
      data = JSON.parse(data)
    }
  } catch (e) {
    ElMessage.error(`粘贴错误: ${e.message}`)
  }

  for (const item of data) {
    const index = state.selection.findIndex(
      (i) => i.finishedProductCode === item.finishedProductCode
    )
    if (index === -1) {
      state.selection.push(item)
      tableRef.value.toggleRowSelection(item, true)
    }
  }

  state.pasteDataDialog = false
  getData()
}

function tableRowClassName({ row }) {
  // 可以根据需要添加行类名逻辑
  return ''
}

function getCategoryQueryParam(categories) {
  const { category } = queryForm
  if (!category || !category.length) return []

  const searchCategory = (list) => {
    for (const item of list) {
      if (item.value === category) return item
      const res = searchCategory(item.children)
      if (res) return res
    }
  }
  const target = searchCategory(categories)
  const cates = []
  const getList = (item, cates) => {
    cates.push(item.value)
    for (const i of item.children) {
      getList(i, cates)
    }
  }

  getList(target, cates)
  return cates
}

function submit() {
  // 提交时将选中的材质信息一并传递
  let result

  // 如果是编辑模式且selection为空，但有editForm数据，则使用editForm作为结果
  if (
    isEdit.value &&
    state.selection.length === 0 &&
    props.editForm &&
    Object.keys(props.editForm).length > 0
  ) {
    // 对于编辑模式，即使没有新选择也应返回编辑项
    result = [
      {
        ...props.editForm,
        selectedMaterials: getSelectedMaterialsWithDetails(props.editForm),
        isEdited: true
      }
    ]
  } else {
    result = state.selection.map((item) => {
      return {
        ...item,
        selectedMaterials: getSelectedMaterialsWithDetails(item)
        // 添加编辑标识
      }
    })
  }
  // console.log('result', result)
  emit('add-attribute', result)
}
function handleClosed() {
  // 清空所有数据
  state.selection = []
  state.selectedMaterials.clear()
  queryForm.category = []
  queryForm.code = ''
  queryForm.conditions = ''
  queryForm.page = 1
  queryForm.pageSize = 10
  queryForm.type = props.attrKeyType || ''
  state.total = 0
  state.tableData = []
  state.pasteData = ''
  isEdit.value = false

  // 清空表格选中状态
  if (tableRef.value) {
    tableRef.value.clearSelection()
  }

  emit('close')
}

// 处理单行选择
function handleSelect(selectedRows: any, row?: any) {
  // 更新选中状态
  state.selection = selectedRows

  // 如果有row参数，说明是单行选择
  if (row) {
    // 检查该行是否被选中
    const isSelected = selectedRows.some(
      (selectedRow: any) =>
        selectedRow.finishedProductCode === row.finishedProductCode
    )

    if (isSelected) {
      // // 如果选中了该行，但该行还没有材质选择，则默认全选该行的所有材质
      // const selectedMaterials = state.selectedMaterials.get(
      //   row.finishedProductCode
      // )
      // // 如果还没有材质选择记录，则全选
      // if (!selectedMaterials || selectedMaterials.size === 0) {
      //   selectAllMaterialsForProduct(row)
      // }
    } else {
      // 如果取消选中该行，则清空该行的所有材质选择
      clearAllMaterialsForProduct(row)
    }
  }
}

// 处理全选
function handleSelectAll(selection: any) {
  state.selection = selection

  // 如果selection为空，表示全部取消选择
  if (selection.length === 0) {
    // 只清空当前页面产品的材质选择，而不是全部
    state.tableData.forEach((row: any) => {
      const selectedMaterials = state.selectedMaterials.get(
        row.finishedProductCode
      )
      if (selectedMaterials) {
        selectedMaterials.clear()
      }
    })
  } else {
    // 对于新选中的行（即当前页面的行），全选所有材质
    // 只处理当前页面的数据
    // state.tableData.forEach((row: any) => {
    //   const isRowSelected = selection.some(
    //     (selectedItem: any) =>
    //       selectedItem.finishedProductCode === row.finishedProductCode
    //   )
    //   if (isRowSelected) {
    //     // 只对当前页面选中的行执行全选操作
    //     selectAllMaterialsForProduct(row)
    //   }
    // })
  }

  // 触发视图更新
  state.tableData = [...state.tableData]
}

// 为产品选中所有材质
function selectAllMaterialsForProduct(product: any) {
  // 获取或创建该产品的材质集合
  let selectedMaterials = state.selectedMaterials.get(
    product.finishedProductCode
  )
  if (!selectedMaterials) {
    selectedMaterials = new Set()
    state.selectedMaterials.set(product.finishedProductCode, selectedMaterials)
  }

  // 清空并添加所有材质到选中集合
  selectedMaterials.clear()
  product.materialAttrList?.forEach((attr: any) => {
    attr.saleFinishedProductAttrValues?.forEach((material: any) => {
      selectedMaterials.add(material.attrValueDevelop)
    })
  })

  // 确保该产品在选中列表中
  const isAlreadySelected = state.selection.some(
    (item: any) => item.finishedProductCode === product.finishedProductCode
  )

  if (!isAlreadySelected) {
    state.selection = [...state.selection, product]
  }

  // 触发视图更新
  state.tableData = [...state.tableData]
}

// 为产品清空所有材质选择
function clearAllMaterialsForProduct(product: any) {
  // 获取该产品的材质集合并清空
  const selectedMaterials = state.selectedMaterials.get(
    product.finishedProductCode
  )
  if (selectedMaterials) {
    selectedMaterials.clear()
  }

  // 触发视图更新
  state.tableData = [...state.tableData]
}

// 清空所有选中项
function clearAllSelections() {
  // 清空选中列表
  state.selection = []

  // 清空所有产品的材质选择
  state.selectedMaterials.clear()

  // 清空表格中的选中状态
  if (tableRef.value) {
    tableRef.value.clearSelection()
  }

  // 触发视图更新
  state.tableData = [...state.tableData]
}

function pushRow(row) {
  // 移除了点击行选中的逻辑，只保留关闭弹窗的功能
  // 这样点击行就不会触发选择了
}

function handleCloseTag(value: any) {
  // 从选中列表中移除
  state.selection = state.selection.filter(
    (i) => i.finishedProductCode !== value.finishedProductCode
  )

  // 同步取消表格中的选中状态
  if ((props.single ? 'single' : 'multi') === 'single') {
    tableRef.value?.setCurrentRow()
    state.selection = []
  } else {
    // 在当前页面的数据中查找对应的行
    const rowInCurrentPage = state.tableData.find(
      (row) => row.finishedProductCode === value.finishedProductCode
    )
    if (rowInCurrentPage) {
      tableRef.value?.toggleRowSelection(rowInCurrentPage, false)
    }
  }

  // 清空该产品的材质选中状态
  const selectedMaterials = state.selectedMaterials.get(
    value.finishedProductCode
  )
  if (selectedMaterials) {
    selectedMaterials.clear()
  }

  // 触发视图更新
  state.tableData = [...state.tableData]
}

// 检查材质是否被选中
function isMaterialSelected(product, material) {
  const selectedMaterials = state.selectedMaterials.get(
    product.finishedProductCode
  )
  return selectedMaterials && selectedMaterials.has(material.attrValueDevelop)
}

// 切换材质选中状态（仅通过点击标签）
function toggleMaterialSelection(product, attr, material) {
  // 获取或创建该产品的材质集合
  let selectedMaterials = state.selectedMaterials.get(
    product.finishedProductCode
  )
  if (!selectedMaterials) {
    selectedMaterials = new Set()
    state.selectedMaterials.set(product.finishedProductCode, selectedMaterials)
  }

  // 切换选中状态
  if (selectedMaterials.has(material.attrValueDevelop)) {
    // 如果已选中，则取消选中
    selectedMaterials.delete(material.attrValueDevelop)
  } else {
    // 如果未选中，则选中
    selectedMaterials.add(material.attrValueDevelop)
  }

  // 检查该产品是否已在选中列表中
  const isProductSelected = state.selection.some(
    (item) => item.finishedProductCode === product.finishedProductCode
  )

  // 如果有选中的材质但产品未被选中，则选中该产品
  if (selectedMaterials.size > 0 && !isProductSelected) {
    state.selection.push(product)
    tableRef.value.toggleRowSelection(product, true)
  }
  // 如果没有选中的材质且产品已被选中，则取消选中该产品
  else if (selectedMaterials.size === 0 && isProductSelected) {
    const index = state.selection.findIndex(
      (item) => item.finishedProductCode === product.finishedProductCode
    )
    if (index > -1) {
      state.selection.splice(index, 1)
      // 在当前页面的数据中查找对应的行
      const rowInCurrentPage = state.tableData.find(
        (row) => row.finishedProductCode === product.finishedProductCode
      )
      if (rowInCurrentPage) {
        tableRef.value.toggleRowSelection(rowInCurrentPage, false)
      }
    }
  }

  // 触发视图更新
  state.tableData = [...state.tableData]
}

// 获取产品选中的材质数量
function getSelectedMaterialCount(product: any) {
  const selectedMaterials = state.selectedMaterials.get(
    product.finishedProductCode
  )
  return selectedMaterials ? selectedMaterials.size : 0
}

// 获取产品选中的材质列表（仅code）
function getSelectedMaterials(product: any) {
  const selectedMaterials = state.selectedMaterials.get(
    product.finishedProductCode
  )

  if (!selectedMaterials || selectedMaterials.size === 0) {
    return []
  }

  // 从产品数据中查找对应的具体材质信息
  const result = []
  product.materialAttrList?.forEach((attr: any) => {
    attr.saleFinishedProductAttrValues?.forEach((material: any) => {
      if (selectedMaterials.has(material.attrValueDevelop)) {
        result.push(material)
      }
    })
  })

  return result
}

// 获取产品选中的材质详细信息（包含code和name等）
function getSelectedMaterialsWithDetails(product: any) {
  const selectedMaterials = state.selectedMaterials.get(
    product.finishedProductCode
  )

  if (!selectedMaterials || selectedMaterials.size === 0) {
    return []
  }

  // 从产品数据中查找对应的具体材质信息
  const result = []
  product.materialAttrList?.forEach((attr: any) => {
    attr.saleFinishedProductAttrValues?.forEach((material: any) => {
      if (selectedMaterials.has(material.attrValueDevelop)) {
        result.push(material)
      }
    })
  })

  return result
}

function handleSubmit(state) {
  emit('add-attribute', state.selection)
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
.controls {
  margin-top: 24px;
}

:deep(.success-row) {
  --el-table-tr-bg-color: var(--el-fill-color-light) !important;
  cursor: not-allowed;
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

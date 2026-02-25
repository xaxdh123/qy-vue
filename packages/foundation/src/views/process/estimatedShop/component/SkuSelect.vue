<template>
  <qy-dialog
    :model-value="props.open"
    width="80%"
    top="20px"
    :title="props.title"
    destroy-on-close
    draggable
    lock-scroll
    @opened="init"
    @confirm="handleAddAttribute"
    @cancel="handleClosed"
  >
    <div>
      <el-form-item style="float: right">
        <el-button @click="copySelection"> 复制 </el-button>
        <el-button @click="handlePaste"> 粘贴 </el-button>
        <el-popover>
          <draggable
            tag="ul"
            :animation="150"
            ghost-class="bg-blue-300"
            @start="drag = true"
            @end="drag = false"
            class="list-none p-0 m-0"
            v-model="showskuArr"
            item-key="originMaterialSpuCode"
            popper-class="!p-0"
          >
            <template #item="{ element }">
              <li
                class="w-full py-2 text-center bg-blue-50 text-blue-500 text-xs cursor-pointer rounded mb-1"
              >
                {{ element.materialSpuName }}
              </li>
            </template>
          </draggable>
          <template #reference>
            <el-button>更改顺序</el-button>
          </template>
        </el-popover>
        <el-button type="primary" @click="addAttributeDialog = true">
          新增材质
        </el-button>
      </el-form-item>
      <el-form label-width="80">
        <el-form-item label="已选材质">
          <div class="selected-attrs">
            <!-- 根据传进来的sku的数组对象渲染  里面数据有all和select的材质 -->
            <div v-if="showskuArr.length !== 0" class="flex flex-wrap gap-2">
              <el-popover
                v-for="spu in showskuArr"
                :key="spu.originMaterialSpuCode"
                placement="bottom"
                trigger="click"
                popper-class="material-popper"
              >
                <div class="flex flex-wrap gap-2">
                  <el-tag
                    v-for="i in spu.selectSkus"
                    :key="i.originMaterialSkuCode"
                    closable
                    @close="handleTagClose(spu, i)"
                  >
                    {{ i.materialSkuName }}[{{ i.originMaterialSkuCode }}]
                  </el-tag>
                </div>
                <template #reference>
                  <el-badge :value="`${spu.selectSkus.length}`">
                    <el-tag
                      class="cursor-pointer flex items-center justify-center"
                    >
                      <span>
                        {{ spu.materialSpuName }}
                      </span>

                      <el-icon
                        @click.stop="cancelGroup(spu)"
                        class="relative top-0.5 hover:bg-blue-500 hover:text-white left-1"
                        ><Close
                      /></el-icon>
                    </el-tag>
                  </el-badge>
                </template>
              </el-popover>
            </div>
            <div v-else>无</div>
          </div>
        </el-form-item>
        <el-form-item label="分类">
          <el-tree-select
            v-model="queryForm.category"
            class="w-full"
            :data="categories"
            clearable
            placeholder="请选择分类"
            check-strictly
            :render-after-expand="false"
            @change="handleConditionChange"
          />
        </el-form-item>
        <el-form-item label="搜索">
          <el-input
            v-model="queryForm.conditions"
            @keydown.enter="handleConditionChange"
          />
        </el-form-item>
        <el-form-item>
          <div v-loading="loading" class="checkbox-wrapper">
            <div v-if="tableData.length">
              <div v-for="spu in tableData" :key="spu.originMaterialSpuCode">
                <el-checkbox
                  :model-value="getCheckboxStatus(spu).checkAll"
                  :disabled="spu.disabled"
                  :indeterminate="getCheckboxStatus(spu).isIndeterminate"
                  @change="(check) => handleCheckAllChange(spu, check)"
                >
                  {{ spu.materialSpuName }} - {{ spu.originMaterialSpuCode }}
                </el-checkbox>
                <el-checkbox-group
                  :model-value="spu.checked"
                  style="margin-left: 20px"
                >
                  <el-checkbox
                    v-for="sku in spu.allSkus.filter((s) => s.isDel !== -1)"
                    :key="sku.originMaterialSkuCode"
                    :disabled="spu.disabled"
                    :label="sku.originMaterialSkuCode"
                    @change="(check) => handleCheckedSkuChange(spu, sku, check)"
                  >
                    <span :class="[sku.isDel === -1 ? 'line-through' : '']">
                      {{ sku.materialSkuName }} -
                      {{ sku.originMaterialSkuCode }}
                    </span>
                  </el-checkbox>
                </el-checkbox-group>
              </div>
            </div>
            <div v-else>
              <el-empty></el-empty>
            </div>
          </div>
        </el-form-item>
        <el-form-item class="!mb-0">
          <pagination
            v-show="total > 0"
            v-model:page="queryForm.page"
            v-model:limit="queryForm.pageSize"
            layout="total, prev, pager, next, jumper"
            :total="total"
            @pagination="handleConditionChange"
          />
        </el-form-item>
      </el-form>
    </div>
  </qy-dialog>

  <qy-dialog
    v-model="addAttributeDialog"
    width="1400px"
    :layout="false"
    draggable
    destroy-on-close
    append-to-body
  >
    <add-attribute
      ref="addAttributeRef"
      show-submit
      :onlyattr-key-type="queryForm.type"
      @on-submit="
        () => {
          addAttributeDialog = false
          materials()
        }
      "
    />
  </qy-dialog>
</template>

<script setup lang="tsx">
import { MaterialAPI } from '@/api/system'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import addAttribute from '@/views/material/component/append-material.vue'
import { ElMessage } from 'element-plus'
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { useClipboard } from '@vueuse/core'
import qyDialog from '@qiyin/components/qyDialog/index.vue'
import { cloneDeep } from 'lodash-es'
import { useCreateInstance } from '@qiyin/hooks'
import draggable from 'vuedraggable'
import { Close } from '@element-plus/icons-vue'

interface PropsType {
  /*s
  打开 */
  open?: boolean
  /* 标题 */
  title?: string
  /* 复显列表 */
  skuArr?: string[]
}

const props = withDefaults(defineProps<PropsType>(), {
  open: true,
  title: '选择材质',
  skuArr: () => []
})

const { text, copy, copied, isSupported } = useClipboard()
const createInstance = useCreateInstance()

const route = useRoute()
// tag上的展示数据
const selection: any = ref([])
const categories: any = ref([])
const tableData: any = ref([])
const addAttributeDialog = ref(false)
const addAttributeRef = ref(false)
const total = ref(0)
const drag = ref(false)
const loading = ref(false)
const queryForm = reactive({
  page: 1,
  pageSize: 5,
  category: [],
  conditions: '',
  type: ''
})

const copyedData = ref([])
const emit = defineEmits(['close', 'add-attribute'])
/**
 * showskuArr中的selectSkus为选中的sku
 * tableData中的selectSkus为全部可选的sku（不包括已删除的sku）,选中的sku保存在checked数组中
 */
const showskuArr = ref([])
const displayBadge = computed(() => {
  return selection.value.filter((i: any) => i.checked.length)
})
watch(displayBadge, () => {
  copyedData.value = displayBadge.value
})

async function getCategories() {
  const res = await (MaterialAPI.getMaterialCategory as any)()
  const tree = arrayToTree(res.data, 'cateMaterialCode')
  addPropertyToTree(tree, 'cateName', 'cateMaterialCode')
  categories.value = tree
  return categories.value
}

function copySelection() {
  copy(JSON.stringify(showskuArr.value))
  ElMessage.success('复制成功')
}

function handlePaste() {
  const pasteData = ref('')
  const { destroy } = createInstance(
    <qyDialog
      width={750}
      title="粘贴数据"
      onCancel={() => destroy()}
      onConfirm={() => {
        setSelection(pasteData.value, destroy)
      }}
    >
      <div>
        <el-input type="textarea" v-model={pasteData.value} rows={8}></el-input>
      </div>
    </qyDialog>
  )
}

function setSelection(data, cb) {
  try {
    data = JSON.parse(data)

    if (!Array.isArray(data)) throw new Error('数据格式错误')
  } catch (e) {
    return ElMessage.error(`粘贴错误: ${e.message}`)
  }

  showskuArr.value = []

  for (const item of data) {
    const index = showskuArr.value.findIndex(
      (i) => i.originMaterialSpuCode === item.originMaterialSpuCode
    )
    if (index <= -1) {
      showskuArr.value.push(item)
      continue
    }

    for (const sku of item.selectSkus) {
      const skuIndex = showskuArr.value[index].selectSkus.findIndex(
        (i) => i.originMaterialSkuCode === sku.originMaterialSkuCode
      )
      if (skuIndex <= -1) {
        showskuArr.value[index].selectSkus.push(sku)
      }
    }
  }

  handleConditionChange()
  cb?.()
}

async function materials(pagination?) {
  queryForm.page = pagination?.page || queryForm.page

  // 处理分类参数，包含子分类
  let categoryParam = []
  if (queryForm.category && categories.value && categories.value.length > 0) {
    // 如果有选中的分类，获取该分类及其所有子分类
    const allCategoryCodes = getAllCategoryCodes(
      queryForm.category,
      categories.value
    )
    categoryParam = allCategoryCodes
  }

  console.log('categoryParam', categoryParam)

  const body = {
    ...queryForm,
    // category:
    //   queryForm.category === null
    //     ? []
    //     : queryForm.category?.length === 0
    //     ? []
    //     : queryForm.category[queryForm.category.length - 1] === ''
    //     ? []
    //     : [queryForm.category[queryForm.category.length - 1]],
    category: categoryParam,
    conditions: queryForm.conditions.trim()
  }

  // 获取表格展示的数据
  const res = await (MaterialAPI.getMaterialPage as any)(body)

  tableData.value = res.data.records
  total.value = res.data.total

  processTableDataSelection()

  if (route.query.originMaterialSpuCode) {
    tableData.value.forEach((i) => {
      i.disabled = i.originMaterialSpuCode === route.query.originMaterialSpuCode
    })
  }
  return res
}

// 添加一个函数来获取分类及其所有子分类
function getAllCategoryCodes(selectedCategory, categoryTree) {
  const codes = []

  // 先找到选中的分类节点
  function findNode(categoryCode, nodes) {
    for (const node of nodes) {
      if (node.cateMaterialCode === categoryCode) {
        return node
      }
      if (node.children) {
        const found = findNode(categoryCode, node.children)
        if (found) return found
      }
    }
    return null
  }

  // 递归收集所有子节点的编码
  function collectAllChildren(node) {
    if (!node) return

    codes.push(node.cateMaterialCode)

    if (node.children && node.children.length > 0) {
      node.children.forEach((child) => {
        collectAllChildren(child)
      })
    }
  }

  // 找到选中的节点并收集所有子节点
  const selectedNode = findNode(selectedCategory, categoryTree)
  if (selectedNode) {
    collectAllChildren(selectedNode)
  }

  return codes
}

async function handleConditionChange() {
  loading.value = true
  await materials()
  loading.value = false
}

async function handleCheckAllChange(spu, check) {
  if (!check) {
    showskuArr.value = showskuArr.value.filter(
      (item) => item.originMaterialSpuCode !== spu.originMaterialSpuCode
    )
  } else {
    const targetSpu = showskuArr.value.find(
      (item) => item.originMaterialSpuCode === spu.originMaterialSpuCode
    )

    if (targetSpu) {
      targetSpu.selectSkus = cloneDeep(spu.selectSkus)
    } else {
      showskuArr.value.push(cloneDeep(spu))
    }
  }
  processTableDataSelection()
}

function handleCheckedSkuChange(spu, sku, check) {
  const targetSpu = showskuArr.value.find(
    (item) => item.originMaterialSpuCode === spu.originMaterialSpuCode
  )

  if (check) {
    if (targetSpu) {
      targetSpu.selectSkus.push(sku)
    } else {
      showskuArr.value.push({ ...cloneDeep(spu), selectSkus: [sku] })
    }
  } else {
    if (targetSpu) {
      targetSpu.selectSkus = targetSpu.selectSkus.filter(
        (skuitem) => skuitem.originMaterialSkuCode !== sku.originMaterialSkuCode
      )
      if (!targetSpu.selectSkus.length) {
        showskuArr.value = showskuArr.value.filter(
          (item) => item.originMaterialSpuCode !== spu.originMaterialSpuCode
        )
      }
    }
  }
  processTableDataSelection()
}

function getCheckboxStatus(spu) {
  const allSku = spu.selectSkus.map((sku) => sku.originMaterialSkuCode)
  const isCheckAll =
    spu.checked.length !== 0 &&
    spu.checked.length >= spu.selectSkus.length &&
    allSku.every((skuCode) => {
      return spu.checked.includes(skuCode)
    })
  return {
    checkAll: isCheckAll,
    isIndeterminate: spu.checked.length !== 0 && !isCheckAll
  }
}

function handleClosed() {
  emit('close')
}

async function handleTagClose(spu, sku) {
  const targetSpu = showskuArr.value.find(
    (item) => item.originMaterialSpuCode === spu.originMaterialSpuCode
  )
  targetSpu.selectSkus = targetSpu.selectSkus.filter(
    (item) => item.originMaterialSkuCode !== sku.originMaterialSkuCode
  )

  if (!targetSpu.selectSkus.length) {
    showskuArr.value = showskuArr.value.filter(
      (item) => item.originMaterialSpuCode !== spu.originMaterialSpuCode
    )
  }

  processTableDataSelection()
}

function cancelGroup(spu) {
  showskuArr.value = showskuArr.value.filter(
    (item) => item.originMaterialSpuCode !== spu.originMaterialSpuCode
  )
  processTableDataSelection()
}

function processTableDataSelection() {
  tableData.value.forEach((spu) => {
    const targetSpu = showskuArr.value.find(
      (item) => item.originMaterialSpuCode === spu.originMaterialSpuCode
    )
    spu.checked =
      targetSpu?.selectSkus.map((sku) => sku.originMaterialSkuCode) ?? []
  })
}

function handleAddAttribute() {
  emit('add-attribute', showskuArr.value)
}

async function init() {
  loading.value = true

  showskuArr.value = cloneDeep(props.skuArr)
  await getCategories()
  await handleConditionChange()
  loading.value = false
}
</script>

<style lang="scss" scoped>
.controls {
  margin-top: 24px;
}
.pagination-wrapper {
  margin-bottom: 30px;
}

.checkbox-wrapper {
  min-height: 100px;
  width: 100%;
}
// 内容超出显示省略符
:deep(.el-checkbox .el-checkbox__label) {
  max-width: 430px;
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
</style>
<style>
.material-popper {
  width: unset !important;
  max-width: 500px;
}
</style>

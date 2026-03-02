<template>
  <div class="custom-product-selector">
    <div class="mt-4 p-2 border border-solid border-gray-200 rounded">
      <div class="font-bold mb-2 flex justify-between items-center">
        <span>已选择的分类:</span>
        <div>
          <el-button
            size="small"
            @click="
              () => {
                copy(JSON.stringify(selectedCategories))
                msg('mouse', '复制成功')
              }
            "
            >复制分类模板</el-button
          >
          <el-button size="small" @click="pasteCategories"
            >粘贴分类模板</el-button
          >
          <el-button
            size="small"
            type="primary"
            :disabled="selectedForMerge.length < 2"
            @click="showMergeDialog = true"
          >
            合并选中分类
          </el-button>
          <el-button
            size="small"
            plain
            :disabled="!selectedForMerge.length"
            @click="clearMergeSelection"
          >
            取消选择
          </el-button>
        </div>
      </div>
      <draggable
        v-model="selectedCategories"
        item-key="sellingWareCateCode"
        class="flex flex-wrap"
        @end="onDragEnd"
        :animation="150"
        handle=".el-tag"
      >
        <template #item="{ element: category }">
          <el-tag
            :key="category.sellingWareCateCode"
            closable
            class="mr-2 mb-2"
            :effect="selectedForMerge.includes(category) ? 'dark' : 'plain'"
            @close.stop="removeSelectedCategory(category)"
            @click.stop="toggleCategoryForMerge(category)"
          >
            {{ category.cateName }}
            <el-icon
              class="ml-0.5 cursor-pointer"
              @click.stop="showRenameDialog(category)"
              ><Edit
            /></el-icon>
            <template v-if="category.isMerged">
              <el-tooltip
                effect="dark"
                :content="`合并自: ${category.mergedFrom.map((c) => c.cateName).join(', ')}`"
                placement="top"
              >
                <el-icon class="ml-0.5"><CopyDocument /></el-icon>
              </el-tooltip>
            </template>
          </el-tag>
        </template>
        <template #footer>
          <div v-if="!selectedCategories.length" class="text-gray-400">
            未选择任何分类
          </div>
        </template>
      </draggable>
    </div>

    <div
      class="mt-4 category-tree max-h-[400px] overflow-auto border border-solid border-gray-200 rounded p-2"
    >
      <div
        v-for="category in categories"
        :key="category.sellingWareCateCode"
        class="category-item mb-3"
      >
        <div
          class="category-header font-bold py-1 cursor-pointer"
          :class="{ 'text-green-600': isCategorySelected(category) }"
          @click="toggleCategorySelection(category)"
        >
          {{ category.cateName }}
          <el-tag
            v-if="isCategorySelected(category)"
            size="small"
            type="success"
            class="ml-2"
            >已选择</el-tag
          >
        </div>

        <!-- 子分类 -->
        <div v-if="category.children && category.children.length" class="ml-4">
          <div
            v-for="child in category.children"
            :key="child.sellingWareCateCode"
            class="mb-2"
          >
            <div
              class="category-header text-gray-700 py-1 cursor-pointer"
              :class="{ 'text-green-600': isCategorySelected(child) }"
              @click="toggleCategorySelection(child)"
            >
              {{ child.cateName }}
              <el-tag
                v-if="isCategorySelected(child)"
                size="small"
                type="success"
                class="ml-2"
                >已选择</el-tag
              >
            </div>

            <!-- 更深层级子分类 -->
            <div v-if="child.children && child.children.length" class="ml-4">
              <div
                v-for="subChild in child.children"
                :key="subChild.sellingWareCateCode"
                class="mb-2"
              >
                <div
                  class="category-header text-gray-500 py-1 cursor-pointer"
                  :class="{ 'text-green-600': isCategorySelected(subChild) }"
                  @click="toggleCategorySelection(subChild)"
                >
                  {{ subChild.cateName }}
                  <el-tag
                    v-if="isCategorySelected(subChild)"
                    size="small"
                    type="success"
                    class="ml-2"
                    >已选择</el-tag
                  >
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 合并分类对话框 -->
    <qy-dialog
      v-model="showMergeDialog"
      title="合并分类"
      width="500px"
      @confirm="mergeCategories"
      @cancel="showMergeDialog = false"
    >
      <div class="mb-4">
        <div class="font-bold mb-2">选中的分类:</div>
        <div class="flex flex-wrap">
          <el-tag
            v-for="category in selectedForMerge"
            :key="category.sellingWareCateCode"
            class="mr-2 mb-2"
          >
            {{ category.cateName }}
          </el-tag>
        </div>
      </div>

      <el-form :model="mergeForm" label-width="100px">
        <el-form-item label="合并后名称:">
          <el-input
            v-model="mergeForm.cateName"
            placeholder="请输入合并后的分类名称"
          ></el-input>
        </el-form-item>
      </el-form>
    </qy-dialog>

    <!-- 分类改名对话框 -->
    <qy-dialog
      v-model="isShowRenameDialog"
      title="修改分类名称"
      width="600px"
      @confirm="renameCategory"
      @cancel="cancelRename"
    >
      <el-form :model="renameForm" label-width="100px">
        <el-form-item label="分类名称:">
          <el-input
            v-model="renameForm.cateName"
            placeholder="请输入新的分类名称"
          ></el-input>
        </el-form-item>

        <el-form-item label="产品排序:">
          <div
            v-if="categoryProducts.length"
            class="max-h-[300px] overflow-auto border border-gray-200 rounded p-2">
    
                  <draggable 
             v-model="categoryProducts" 
             item-key="sellingWareCode"
              :animation="150"
           w-full    handle=".drag-handle"
              class="w-full"
            >
              <template #item="{ element: product }">
                <span
                  class="drag-handle border border-solid border-gray-100 rounded mr-1 inline-flex items-center px-2 border-b hover:bg-gray-50"
                >
                  <span>{{ product.sellingWareName }}</span>
                </span>
              </template>
            </draggable>
          </div>
          <div v-else class="text-gray-400">该分类下暂无产品</div>
        </el-form-item>
      </el-form>
    </qy-dialog>
  </div>
</template>

<script setup lang="jsx">
import { ref, defineProps, defineEmits, computed, watch } from 'vue'
import {
  ElMessage,
  ElTag,
  ElButton,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElTooltip,
  ElIcon
} from 'element-plus'
import { CopyDocument, Edit, Operation } from '@element-plus/icons-vue'
import draggable from 'vuedraggable'
import { copy } from '@qiyin/utils'
import { useCreateInstance, useMessage } from '@qiyin/hooks'
import QyDialog from '@qiyin/components/qyDialog'

const props = defineProps({
  categories: {
    type: Array,
    required: true
  },
  value: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:value', 'change'])

const selectedCategories = ref([...props.value])
const selectedForMerge = ref([])
const showMergeDialog = ref(false)
const mergeForm = ref({
  cateName: ''
})
const createInstance = useCreateInstance()
const msg = useMessage()

// 分类改名相关数据
const isShowRenameDialog = ref(false)
const renameForm = ref({
  cateName: '',
  sellingWareCateCode: ''
})
const categoryToRename = ref(null)

// 监听选中项变化，更新默认合并名称
watch(
  selectedForMerge,
  (newVal) => {
    if (newVal.length >= 2) {
      mergeForm.value.cateName = newVal.map((c) => c.cateName).join('+')
    } else {
      mergeForm.value.cateName = ''
    }
  },
  { deep: true }
)

// 检查分类是否已被选择
function isCategorySelected(category) {
  return selectedCategories.value.some(
    (c) => c.sellingWareCateCode === category.sellingWareCateCode
  )
}

// 切换分类选择状态
function toggleCategorySelection(category) {
  const index = selectedCategories.value.findIndex(
    (c) => c.sellingWareCateCode === category.sellingWareCateCode
  )
  if (index > -1) {
    const removedCategory = selectedCategories.value[index]
    selectedCategories.value.splice(index, 1)

    // 如果移除的分类在合并选择中，也需要移除
    const mergeIndex = selectedForMerge.value.findIndex(
      (c) => c.sellingWareCateCode === removedCategory.sellingWareCateCode
    )
    if (mergeIndex > -1) {
      selectedForMerge.value.splice(mergeIndex, 1)
    }
  } else {
    if (selectedCategories.value.length >= 13) {
      ElMessage.warning('最多只能选择12个分类')
      return
    }

    // 创建精简版的分类对象，只保留必要字段
    const simplifiedCategory = {
      sellingWareCateCode: category.sellingWareCateCode,
      cateName: category.cateName,
      // 对sellingWare数组中的每个商品只保留必要字段
      sellingWare: (category.sellingWare || []).map((ware) => ({
        sellingWareCateCode: ware.sellingWareCateCode,
        sellingWareCode: ware.sellingWareCode,
        sellingWareName: ware.sellingWareName,
        sortNo: ware.sortNo
      }))
    }

    selectedCategories.value.push(simplifiedCategory)
  }

  emit('update:value', selectedCategories.value)
  emit('change', selectedCategories.value)
}

function pasteCategories() {
  const input = ref('')
  createInstance((destroy) => {
    return (
      <QyDialog
        title="粘贴分类模板"
        onCancel={() => destroy()}
        onConfirm={() => {
          try {
            selectedCategories.value = JSON.parse(input.value)
            emit('update:value', selectedCategories.value)
            emit('change', selectedCategories.value)
            destroy()
          } catch (e) {
            ElMessage.error('模板解析错误:' + e.message)
          }
        }}
      >
        <ElInput
          v-model={input.value}
          placeholder="请粘贴分类模板"
          type="textarea"
          rows={10}
        ></ElInput>
      </QyDialog>
    )
  })
}

// 移除已选择的分类
function removeSelectedCategory(category) {
  const index = selectedCategories.value.findIndex(
    (c) => c.sellingWareCateCode === category.sellingWareCateCode
  )
  if (index > -1) {
    const removedCategory = selectedCategories.value[index]
    selectedCategories.value.splice(index, 1)

    // 如果移除的分类在合并选择中，也需要移除
    const mergeIndex = selectedForMerge.value.findIndex(
      (c) => c.sellingWareCateCode === removedCategory.sellingWareCateCode
    )
    if (mergeIndex > -1) {
      selectedForMerge.value.splice(mergeIndex, 1)
    }
  }

  emit('update:value', selectedCategories.value)
  emit('change', selectedCategories.value)
}

// 切换分类是否选中用于合并
function toggleCategoryForMerge(category) {
  const index = selectedForMerge.value.findIndex(
    (c) => c.sellingWareCateCode === category.sellingWareCateCode
  )

  if (index > -1) {
    selectedForMerge.value.splice(index, 1)
  } else {
    selectedForMerge.value.push(category)
  }
}

// 清除合并选择
function clearMergeSelection() {
  selectedForMerge.value = []
}

// 合并分类
function mergeCategories() {
  if (selectedForMerge.value.length < 2) {
    ElMessage.warning('请至少选择两个分类进行合并')
    return
  }

  if (!mergeForm.value.cateName.trim()) {
    ElMessage.warning('请输入合并后的分类名称')
    return
  }

  // 计算合并后分类的sellingWareCateCode(使用合并分类的code拼接)
  const mergedCode = `merged_${selectedForMerge.value.map((c) => c.sellingWareCateCode).join('_')}`

  // 合并所有分类的sellingWare并只保留必要字段
  const mergedSellingWare = selectedForMerge.value.reduce((acc, curr) => {
    const simplifiedWares = (curr.sellingWare || []).map((ware) => ({
      sellingWareCateCode: ware.sellingWareCateCode,
      sellingWareCode: ware.sellingWareCode,
      sellingWareName: ware.sellingWareName,
      sortNo: ware.sortNo
    }))
    return [...acc, ...simplifiedWares]
  }, [])

  // 创建新的合并分类
  const mergedCategory = {
    sellingWareCateCode: mergedCode,
    cateName: mergeForm.value.cateName,
    isMerged: true,
    mergedFrom: selectedForMerge.value.map((category) => ({
      sellingWareCateCode: category.sellingWareCateCode,
      cateName: category.cateName
    })),
    sellingWare: mergedSellingWare
  }

  // 从已选择分类中移除被合并的分类
  selectedForMerge.value.forEach((category) => {
    const index = selectedCategories.value.findIndex(
      (c) => c.sellingWareCateCode === category.sellingWareCateCode
    )
    if (index > -1) {
      selectedCategories.value.splice(index, 1)
    }
  })

  // 添加合并后的分类
  selectedCategories.value.push(mergedCategory)

  // 清空合并选择
  selectedForMerge.value = []

  // 关闭对话框
  showMergeDialog.value = false

  // 发出更新事件
  emit('update:value', selectedCategories.value)
  emit('change', selectedCategories.value)

  ElMessage.success('分类合并成功')
}

// 拖拽结束事件处理
function onDragEnd() {
  emit('update:value', selectedCategories.value)
  emit('change', selectedCategories.value)
}

// 显示分类改名对话框
function showRenameDialog(category) {
  categoryToRename.value = category
  renameForm.value.cateName = category.cateName
  renameForm.value.sellingWareCateCode = category.sellingWareCateCode

  // 加载分类下的产品列表
  categoryProducts.value = [...(category.sellingWare || [])].sort((a, b) => {
    // 按sortNo排序，如果sortNo相同，保持原顺序
    return (a.sortNo || 0) - (b.sortNo || 0)
  })

  isShowRenameDialog.value = true
}

// 取消分类改名
function cancelRename() {
  categoryToRename.value = null
  renameForm.value.cateName = ''
  renameForm.value.sellingWareCateCode = ''
  categoryProducts.value = []
  isShowRenameDialog.value = false
}

// 提交分类改名
function renameCategory() {
  if (!renameForm.value.cateName.trim()) {
    ElMessage.warning('分类名称不能为空')
    return
  }

  if (categoryToRename.value) {
    // 更新分类名称
    const index = selectedCategories.value.findIndex(
      (c) =>
        c.sellingWareCateCode === categoryToRename.value.sellingWareCateCode
    )

    if (index > -1) {
      // 更新分类名称
      selectedCategories.value[index].cateName = renameForm.value.cateName

      // 更新产品排序信息
      if (categoryProducts.value.length) {
        // 为每个产品更新sortNo
        categoryProducts.value.forEach((product, idx) => {
          product.sortNo = idx + 1
        })

        // 用排序后的产品列表更新分类中的产品
        selectedCategories.value[index].sellingWare = [
          ...categoryProducts.value
        ]
      }

      ElMessage.success('分类名称及产品排序修改成功')

      // 发出更新事件
      emit('update:value', selectedCategories.value)
      emit('change', selectedCategories.value)
    }
  }

  // 重置并关闭对话框
  cancelRename()
}

// 产品排序相关
const categoryProducts = ref([])
</script>

<style scoped>
.category-tree {
  font-size: 0.9rem;
}

.category-header {
  position: relative;
}

.category-header::before {
  content: '─';
  position: absolute;
  left: -10px;
  color: #cbd5e1;
}

.el-tag {
  cursor: pointer;
}

/* 拖拽时的样式 */
.sortable-ghost {
  opacity: 0.5;
  background: #c8ebfb;
}

.sortable-drag {
  opacity: 0.8;
  background: #daf5ff;
}
</style>

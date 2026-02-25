<template>
  <v-contextmenu ref="contextmenu">
    <v-contextmenu-item
      v-hasPermi="['foundation:all:childNodeEdit']"
      @click="handleMenuClick('append')"
    >
      <div>
        <svg-icon icon-class="envelopePlus" class="mr-1" />
        <span> 增加子分类 </span>
      </div>
    </v-contextmenu-item>
    <v-contextmenu-item
      v-if="props.batchCategoryList?.length"
      v-hasPermi="['foundation:all:childNodeEdit']"
      @click="handleMenuClick('batchAppend')"
    >
      <div>
        <svg-icon icon-class="envelopePlus" class="mr-1" />
        <span> 批量增加子分类 </span>
      </div>
    </v-contextmenu-item>
    <v-contextmenu-item
      v-if="currentNodeData?.[props.code]"
      v-hasPermi="['foundation:all:childNodeEdit']"
      @click="handleMenuClick('remove')"
    >
      <div>
        <svg-icon icon-class="envelopeMinus" class="mr-1" />
        <span> 删除当前分类 </span>
      </div>
    </v-contextmenu-item>
    <v-contextmenu-item
      v-hasPermi="['foundation:all:childNodeEdit']"
      v-if="currentNodeData?.[props.code]"
      @click="draggable = !draggable"
    >
      <div class="flex items-center">
        <span
          class="icon-[material-symbols-light--drag-pan] text-base mr-1.5"
        ></span>
        <span> 移动分类 </span>
      </div>
    </v-contextmenu-item>
    <v-contextmenu-item
      v-if="currentNodeData?.[props.code]"
      v-hasPermi="['foundation:all:childNodeEdit']"
      @click="handleMenuClick('update')"
    >
      <div>
        <svg-icon icon-class="envelopeEdit" class="mr-1" />
        <span> 编辑分类 </span>
      </div>
    </v-contextmenu-item>
  </v-contextmenu>
  <el-scrollbar>
    <div ref="el">
      <div class="px-[12px] h-[82vh]">
        <el-autocomplete
          v-model="categoryQueryStr"
          :fetch-suggestions="querySearch"
          :value-key="props.name"
          class="w-full"
          placeholder="输入关键词搜索"
          @select="categoryFilter"
          @keydown.enter="categoryFilter"
        >
          <template #append>
            <el-button :icon="Search" @click="categoryFilter()" />
          </template>
        </el-autocomplete>
        <div class="mt-1 relative" :key="draggable">
          <el-tree
            ref="categoryRef"
            highlight-current
            :expand-on-click-node="false"
            :data="displayCategories"
            :props="{
              label: props.name,
              children: 'children'
            }"
            :node-key="props.code"
            :draggable="draggable"
            :default-expanded-keys="['']"
            @node-click="handleCategoryChange"
            @node-drag-end="handleDragEnd"
          >
            <template #default="{ node, data }">
              <div :key="draggable">
                <span
                  v-contextmenu:contextmenu
                  class="flex justify-between group w-full"
                  @contextmenu.prevent="(e) => setCurrentNode(e, node, data)"
                >
                  <span class="grow w-full">
                    <div class="flex items-center">
                      <span
                        class="icon-[mdi--drag-vertical] cursor-move"
                        v-if="draggable"
                      ></span>
                      <svg-icon
                        :icon-class="getIconClass(node)"
                        style="margin-right: 4px; color: red"
                      />
                      <span>
                        {{ data[props.name] }}
                        <span v-if="data[props.code]">
                          [{{ data[props.code] }}]
                        </span>
                      </span>
                    </div>
                  </span>
                  <span
                    class="absolute bg-white right-0 px-1 space-x-0.5 opacity-0 group-hover:opacity-100 w-[14px]"
                  >
                    <el-icon
                      ref="iconShowFlag"
                      @click.prevent.stop="
                        (e) => setCurrentNode(e, node, data, true)
                      "
                    >
                      <EditPen class="hover:text-blue-500" />
                    </el-icon>
                  </span>
                </span>
              </div>
            </template>
          </el-tree>
        </div>
      </div>
      <drag
        v-if="props.resize"
        :left="left"
        :right="right"
        @resize="handleResize"
      />
    </div>
  </el-scrollbar>
  <append-category
    v-if="appendCategoryParam.open"
    :create-api="props.createApi"
    :update-api="props.updateApi"
    :get-api="props.getApi"
    :batch-category-api="isBatch ? props.batchCategoryApi : null"
    :batch-category-list="isBatch ? props.batchCategoryList : null"
    :prefix="props.prefix"
    :code="props.code"
    :name="props.name"
    :open="appendCategoryParam.open"
    :parent-cate-code="appendCategoryParam.parentCateCode"
    :cate-params="appendCategoryParam.cateParams"
    @closed="
      () => {
        appendCategoryParam.open = false
        appendCategoryParam.parentCateCode = ''
        appendCategoryParam.cateParams = null
      }
    "
    @success="
      () => {
        appendCategoryParam.open = false
        appendCategoryParam.parentCateCode = ''
        appendCategoryParam.cateParams = null
        getCategories()
      }
    "
  />
</template>
<script setup>
import appendCategory from './appendCategory.vue'
import { Search, EditPen } from '@element-plus/icons-vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { addPropertyToTree, transformArray } from '@/utils/dataProcess'
import { inject, ref, reactive, onMounted, onUnmounted, computed } from 'vue'
import drag from './drag'
import { useMouse, useElementBounding, useStorage } from '@vueuse/core'
import to from 'await-to-js'

// 更新表格数据
const updateTabel = inject('updateTabel')
const updateTabelDate = function () {
  updateTabel(true)
}

// 核心：新增当前节点数据缓存，确保回显
const currentNodeData = ref(null)
const currentTreeNode = ref(null)
const contextmenu = ref(null)
const iconShowFlag = ref(null)
const el = ref(null)
const draggable = ref(false)
const categoryQueryStr = ref('')
const categories = ref([])
const displayCategories = ref([])
const categoryRef = ref(null)

const props = defineProps({
  getApi: {
    type: Function,
    default: () => {}
  },
  searchApi: {
    type: Function,
    default: () => {
      return {}
    }
  },
  deleteApi: {
    type: Function,
    default: () => {}
  },
  createApi: {
    type: Function,
    default: () => {}
  },
  updateApi: {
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
  prefix: {
    type: String,
    default: ''
  },
  code: {
    type: String,
    default: ''
  },
  name: {
    type: String,
    default: 'cateName'
  },
  resize: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['change'])

const appendCategoryParam = reactive({
  open: false,
  parentCateCode: '',
  cateParams: null
})

const { left, right } = useElementBounding(el)
const width = useStorage('category-width', 240)
const isBatch = ref(false)

onMounted(() => {
  setWidth(width.value)
  getCategories()
  window.addEventListener('click', closeContextmenu)
  window.addEventListener('contextmenu', closeContextmenu)
})

onUnmounted(() => {
  window.removeEventListener('click', closeContextmenu)
  window.removeEventListener('contextmenu', closeContextmenu)
  console.log('销毁windows监听')
})

// 核心：设置当前节点并打开菜单，保证父级数据不丢失
const setCurrentNode = (e, node, data, isEdit = false) => {
  if (!data) return
  // 缓存当前节点数据（关键：保证父级回显）
  currentNodeData.value = data
  currentTreeNode.value = node

  // 打开右键菜单
  contextmenu.value?.show({
    top: e.clientY,
    left: e.clientX
  })

  // 编辑按钮点击时额外处理（兼容原有逻辑）
  if (isEdit) {
    currentTreeNode.value = node
  }
}

// 优化菜单隐藏逻辑
const closeContextmenu = (e) => {
  const isContextMenuElement = e.target.closest('.v-contextmenu')
  if (!isContextMenuElement) {
    contextmenu.value?.hide()
    // 隐藏菜单时清空临时缓存（可选）
    // currentNodeData.value = null
  }
}

// 核心：统一处理菜单点击，保证父级数据回显
const handleMenuClick = (action) => {
  if (!currentNodeData.value) {
    ElMessage.warning('请先选择分类节点')
    return
  }

  switch (action) {
    case 'append':
      isBatch.value = false
      categoryHandler(currentNodeData.value, 'append')
      break
    case 'batchAppend':
      isBatch.value = true
      categoryHandler(currentNodeData.value, 'batchAppend')
      break
    case 'update':
      isBatch.value = false
      categoryHandler(currentNodeData.value, 'update')
      break
    case 'remove':
      remove(currentNodeData.value)
      break
  }
}

// 恢复原有categoryHandler逻辑，保证父级回显
function categoryHandler(data, handler) {
  appendCategoryParam.open = true
  appendCategoryParam.parentCateCode = data[props.code] // 父级分类回显核心
  if (handler === 'update') {
    appendCategoryParam.cateParams = data
  }
}

// 恢复删除逻辑
async function remove(data) {
  ElMessageBox.confirm('确定删除选中的分类吗?', '删除分类', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    updateTabelDate()
    const result = await props.deleteApi([data[props.code]])
    ElMessage.success('删除成功')
    getCategories()
  })
}

function getIconClass(node) {
  if (node.isLeaf) return 'fileText'
  return node.expanded ? 'envelopeOpen' : 'envelope'
}

async function getCategories() {
  const res = await props.getApi()
  const ret = nestedCategories(res.data)
  categories.value = [
    {
      [props.name]: '分类',
      [props.code]: '',
      children: ret
    }
  ]
  displayCategories.value = [
    {
      [props.name]: '分类',
      [props.code]: '',
      children: ret
    }
  ]
}

function nestedCategories(data) {
  const ret = []
  const temp = data
  for (const item of data) {
    if (!item.parentCateCode) {
      ret.push(item)
    } else {
      const target = temp.find((i) => i[props.code] === item.parentCateCode)
      if (target) {
        ;(target.children ? target.children : (target.children = [])).push(item)
      }
    }
  }
  return ret
}

function setWidth(categoryWidth) {
  el.value.style.width = categoryWidth + 'px'
  width.value = categoryWidth
}

function handleResize(x) {
  setWidth(x - left.value)
}

async function handleCategoryChange(node) {
  const temparr = []
  function getCateAttrCode(arr) {
    for (let j = 0; j < arr.length; j++) {
      if (arr[j][props.code]) {
        temparr.push(arr[j][props.code])
      }
      if (arr[j].children) {
        getCateAttrCode(arr[j].children)
      }
    }
    return temparr
  }
  const allCode = await getCateAttrCode([node])
  emit('change', allCode)
}

const flatCategories = computed(() => {
  function trans(data, ret = []) {
    for (const item of data) {
      ret.push(item)
      if (item.children) trans(item.children, ret)
    }
    return ret
  }
  return trans(categories.value)
})

const querySearch = (queryString, cb) => {
  const cates = flatCategories.value
  const results = queryString ? cates.filter(createFilter(queryString)) : cates
  cb(results)
}

const createFilter = (queryString) => {
  return (cate) => {
    return (
      cate?.cateName?.indexOf(queryString) === 0 ||
      cate?.limitModelCateName?.indexOf(queryString) === 0
    )
  }
}

async function categoryFilter() {
  if (categoryQueryStr.value === '') {
    getCategories()
  } else {
    const searchRes = await props.searchApi({
      conditions: categoryQueryStr.value
    })
    const temp = searchRes?.data || []
    let res = transformArray(temp, props.code)
    categories.value = [
      {
        [props.name]: '分类',
        [props.code]: '',
        children: res
      }
    ]
    displayCategories.value = [
      {
        [props.name]: '分类',
        [props.code]: '',
        children: res
      }
    ]
  }
}

const handleDragEnd = async (source, target, type) => {
  console.log(source, target, type)
  ElMessageBox.confirm('确定移动分类吗？', '移动分类', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(async () => {
      const initParams = source.data
      initParams.parentCateCode = target.data.parentCateCode
      if (type === 'after') {
        initParams.sortNo = target.data.sortNo + 1
      }
      if (type === 'before') {
        initParams.sortNo = target.data.sortNo - 1
      }
      if (type === 'inner') {
        initParams.parentCateCode =
          target.data[props.code] === '' ? null : target.data[props.code]
      }
      const [err, res] = await to(props.updateApi(initParams))
      if (!err) {
        getCategories()
        ElMessage.success('更新分类成功')
      }
    })
    .catch(() => {
      getCategories()
    })
}
defineExpose({
  categoryRef
})
</script>
<style>
.el-tree-node__label {
  width: 100%;
}
</style>

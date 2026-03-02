<template>
  <v-contextmenu ref="contextmenu">
    <v-contextmenu-item
      v-hasPermi="['foundation:all:childNodeEdit']"
      @click="categoryHandler(treeNode.data, 'append')"
    >
      <div>
        <svg-icon icon-class="envelopePlus" class="mr-1" />
        <span> 增加子分类 </span>
      </div>
    </v-contextmenu-item>
    <v-contextmenu-item
      v-if="treeNode.data[props.code]"
      v-hasPermi="['foundation:all:childNodeEdit']"
      @click="remove(treeNode.data)"
    >
      <div>
        <svg-icon icon-class="envelopeMinus" class="mr-1" />
        <span> 删除当前分类 </span>
      </div>
    </v-contextmenu-item>
    <v-contextmenu-item
      v-hasPermi="['foundation:all:childNodeEdit']"
      v-if="treeNode.data[props.code]"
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
      v-if="treeNode.data[props.code]"
      v-hasPermi="['foundation:all:childNodeEdit']"
      @click="categoryHandler(treeNode.data, 'update')"
    >
      <div>
        <svg-icon icon-class="envelopeEdit" class="mr-1" />
        <span> 编辑分类 </span>
      </div>
    </v-contextmenu-item>
  </v-contextmenu>
  <el-scrollbar>
    <div ref="el" class="h-full relative">
      <div class="px-[12px] h-full">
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
            highlight-current
            :expand-on-click-node="false"
            :data="displayCategories"
            :props="{
              label: props.name,
              children: 'children'
            }"
            :node-key="props.code"
            :draggable="draggable"
            :default-expanded-keys="[null]"
            @node-click="handleCategoryChange"
            @node-drag-end="handleDragEnd"
          >
            <template #default="{ node, data }">
              <div :key="draggable">
                <span
                  v-contextmenu:contextmenu
                  class="flex justify-between group w-full"
                  @contextmenu.prevent="() => (treeNode = node)"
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
                      @click.prevent="
                        (e) => {
                          e.stopPropagation()
                          treeNode = node
                          shownContextmenu(e, treeNode.data)
                        }
                      "
                      ><EditPen class="hover:text-blue-500"
                    /></el-icon>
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
    :prefix="props.prefix"
    :code="props.code"
    :showType="props.showType"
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
import { Search } from '@element-plus/icons-vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { addPropertyToTree, transformArray } from '@/utils/dataProcess'
import { inject, ref, onMounted, onUnmounted, onErrorCaptured } from 'vue'
import drag from './drag'
import { useMouse, useElementBounding, useStorage } from '@vueuse/core'
import to from 'await-to-js'

// 更新表格数据
const updateTabel = inject('updateTabel')
const updateTabelDate = function () {
  updateTabel(true)
}
const contextmenu = ref('')
const iconShowFlag = ref('')
const props = defineProps({
  /**
   * 获取分类api接口
   */
  getApi: {
    type: Function,
    default: () => {}
  },
  /**
   * 搜索分类api接口
   */
  searchApi: {
    type: Function,
    default: () => {
      return {}
    }
  },
  /**
   * 删除分类api接口
   */
  deleteApi: {
    type: Function,
    default: () => {}
  },
  /**
   * 新建分类api接口
   */
  createApi: {
    type: Function,
    default: () => {}
  },
  /**
   * 更新分类api接口
   */
  updateApi: {
    type: Function,
    default: () => {}
  },
  /**
   * 分类的编码
   */
  prefix: {
    type: String,
    default: ''
  },
  /**
   * cateCode字段key
   */
  code: {
    type: String,
    default: ''
  },
  /**
   * cateName字段key
   */
  name: {
    type: String,
    default: 'cateName'
  },
  /**
   * 是否可以更改宽度
   */
  resize: {
    type: Boolean,
    default: true
  },
  showType: {
    type: Boolean,
    default: false
  }
})

const categories = ref([])
const categoryQueryStr = ref('')
const displayCategories = ref([])
const treeNode = ref(null)
const draggable = ref(false)
const el = ref(null)

const emit = defineEmits(['change'])
const { left, right } = useElementBounding(el)
const width = useStorage('category-width', 240)

onMounted(() => {
  setWidth(width.value)
})

const appendCategoryParam = reactive({
  open: false,
  parentCateCode: '',
  cateParams: null
})

const querySearch = (queryString, cb) => {
  const cates = flatCategories.value
  const results = queryString ? cates.filter(createFilter(queryString)) : cates
  cb(results)
}

const createFilter = (queryString) => {
  return (cate) => {
    return (
      (cate?.cateName?.indexOf(queryString) === 0) |
      (cate?.limitModelCateName?.indexOf(queryString) === 0)
    )
  }
}

const shownContextmenu = (el) => {
  contextmenu.value?.show({ top: el.clientY, left: el.clientX })
}
const closeContextmenu = (el) => {
  const arrTex = ['增加子分类', '删除当前分类', '编辑分类', '移动分类']
  if (!arrTex.includes(el.srcElement.innerText?.trim())) {
    contextmenu.value?.hide()
  }
}
onMounted(() => {
  window.addEventListener('click', (el) => closeContextmenu(el), true)
  window.addEventListener('contextmenu', (el) => closeContextmenu(el), true)
})
onUnmounted(() => {
  window.removeEventListener('click', (el) => closeContextmenu(el), true)
  window.removeEventListener('contextmenu', (el) => closeContextmenu(el), true)
  console.log('销毁windows监听')
})
const handleSelect = (item) => {
  categoryQueryStr.value = item.cateName
}

function getIconClass(node) {
  if (node.isLeaf) return 'fileText'
  return node.expanded ? 'envelopeOpen' : 'envelope'
}

function categoryHandler(data, handler) {
  appendCategoryParam.open = true
  appendCategoryParam.parentCateCode = data[props.code]
  if (handler === 'update') {
    appendCategoryParam.cateParams = data
  }
}

async function getCategories() {
  const res = await props.getApi()
  const ret = nestedCategories(res.data)
  categories.value = [
    {
      [props.name]: '分类',
      [props.code]: null,
      children: ret
    }
  ]
  displayCategories.value = [
    {
      [props.name]: '分类',
      [props.code]: null,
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
  const allCode = await getCateAttrCode([node])
  function getCateAttrCode(arr) {
    for (let j = 0; j < arr.length; j++) {
      if (arr[j][props.code]) {
        temparr.push(arr[j][props.code]) // 添加hidden
      }
      if (arr[j].children) {
        getCateAttrCode(arr[j].children)
      }
    }

    return temparr
  }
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

// 分类搜索查询接口
async function categoryFilter() {
  if (categoryQueryStr.value === '') {
    getCategories()
  } else {
    const searchRes = await props.searchApi({
      conditions: categoryQueryStr.value
    })
    const temp = searchRes?.data || []
    // eslint-disable-next-line prefer-const
    let res = transformArray(temp, props.code)
    categories.value = [
      {
        [props.name]: '分类',
        [props.code]: null,
        children: res
      }
    ]
    displayCategories.value = [
      {
        [props.name]: '分类',
        [props.code]: null,
        children: res
      }
    ]
  }
}

async function remove(data) {
  ElMessageBox.confirm('确定删除选中的分类吗?', '删除分类', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    updateTabelDate()
    const result = await props.deleteApi({
      code: data[props.code]
    })
    ElMessage.success('删除成功')
    getCategories()
  })
}

const handleDragEnd = async (source, target, type) => {
  console.log({ source, target, type })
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
        initParams.parentCateCode = target.data[props.code]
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

getCategories()
</script>
<style>
.el-tree-node__label {
  width: 100%;
}
</style>

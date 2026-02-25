<template>
  <v-contextmenu ref="contextmenu">
    <v-contextmenu-item
      @click="categoryHandler(treeNode.data, 'append')"
      V-hasPermi="['quotation:all:childNodeEdit']"
    >
      <div>
        <svg-icon icon-class="envelopePlus" class="mr-1" />
        <span> 新增分类 </span>
      </div>
    </v-contextmenu-item>
    <v-contextmenu-item
      @click="remove(treeNode.data)"
      V-hasPermi="['quotation:all:childNodeEdit']"
    >
      <div>
        <svg-icon icon-class="envelopeMinus" class="mr-1" />
        <span> 删除当前分类 </span>
      </div>
    </v-contextmenu-item>
    <v-contextmenu-item
      @click="categoryHandler(treeNode.data, 'update')"
      V-hasPermi="['quotation:all:childNodeEdit']"
    >
      <div>
        <svg-icon icon-class="envelopeEdit" class="mr-1" />
        <span> 编辑分类 </span>
      </div>
    </v-contextmenu-item>
    <v-contextmenu-item
      @click="categoryHandler(treeNode.data, 'detail')"
      V-hasPermi="['quotation:all:childNodeEdit']"
    >
      <div>
        <svg-icon icon-class="envelopeEdit" class="mr-1" />
        <span> 查看分类 </span>
      </div>
    </v-contextmenu-item>
  </v-contextmenu>
  <div ref="el" class="h-full relative">
    <div class="px-[24px] h-full">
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
      <div class="mt-1 relative">
        <el-tree
          highlight-current
          :expand-on-click-node="false"
          :data="displayCategories"
          :props="{
            label: props.name,
            children: 'children'
          }"
          :node-key="props.code"
          :default-expanded-keys="['']"
          @node-click="handleCategoryChange"
        >
          <template #default="{ node, data }">
            <span
              v-contextmenu:contextmenu
              class="flex justify-between group w-full"
              @contextmenu.prevent="() => (treeNode = node)"
            >
              <span class="grow w-full">
                <div>
                  <svg-icon
                    :icon-class="getIconClass(node)"
                    style="margin-right: 4px; color: red"
                  />
                  <span>
                    {{ data[props.name] }}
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

  <append-category
    v-if="appendCategoryParam.open"
    :create-api="props.createApi"
    :update-api="props.updateApi"
    :get-api="props.getApi"
    :code="props.code"
    :name="props.name"
    :open="appendCategoryParam.open"
    :parent-cate-code="appendCategoryParam.parentCateCode"
    :cate-params="appendCategoryParam.cateParams"
    :detail="appendCategoryParam.detail"
    :disabled="detail"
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
import { Flag, Search } from '@element-plus/icons-vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { addPropertyToTree, transformArray } from '@/utils/dataProcess'
import { inject, ref, onMounted, onUnmounted, onErrorCaptured } from 'vue'
import drag from './drag'
import { useMouse, useElementBounding, useStorage } from '@vueuse/core'
import { KnowledgeAPI } from '@api/index'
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
  flag: {
    type: Boolean,
    default: true
  }
})
const categories = ref([])
const categoryQueryStr = ref('')
const displayCategories = ref([])
const treeNode = ref(null)
const el = ref(null)
const deafultExpand = ref({
  [props.code]: ''
})
const detail = ref(false)
const emit = defineEmits(['change'])
const { left, right } = useElementBounding(el)
const width = useStorage('category-width', 240)

onMounted(() => {
  setWidth(width.value)
})

const appendCategoryParam = reactive({
  open: false,
  parentCateCode: '',
  cateParams: null,
  detail: null
})
const cates = ref([])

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
  if (props.flag) {
    contextmenu.value?.show({ top: el.clientY, left: el.clientX })
  }
}
const closeContextmenu = (el) => {
  const arrTex = [' 新增分类', ' 删除当前分类', ' 编辑分类', ' 查看分类']
  if (!arrTex.includes(el.srcElement.innerText) && props.flag) {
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
})

function getIconClass(node) {
  if (node.isLeaf) return 'fileText'
  return node.expanded ? 'envelopeOpen' : 'envelope'
}

async function categoryHandler(data, handler) {
  const [err, res] = await to(
    KnowledgeAPI.getKnowCateDetails({
      knowledgeCateId: data.knowledgeCateId
    })
  )
  appendCategoryParam.open = true
  if (handler === 'update') {
    detail.value = false
    appendCategoryParam.cateParams = data
    appendCategoryParam.detail = res.data
    cates.value = res.data.knowCateRelList

  } else if (handler === 'detail') {
    detail.value = true
    appendCategoryParam.cateParams = data
    appendCategoryParam.detail = res.data
    cates.value = res.data.knowCateRelList
  } else {
    detail.value = false
    appendCategoryParam.detail = null
    appendCategoryParam.cateParams = null
    cates.value = []
  }
}

async function getCategories() {
  const res = await props.getApi()
  // let res ={
  //   data:[]
  // }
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
  emit('change', node)
  // emit('change', allCode)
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
    // 内部查询分类名称
    displayCategories.value = categories.value[0].children.filter((val) =>
      val[props.name].includes(categoryQueryStr.value)
    )
  }
}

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

getCategories()
</script>
<style>
.el-tree-node__label {
  width: 100%;
}
</style>

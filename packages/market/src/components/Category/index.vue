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
    <div ref="el">
      <div class="px-[12px] h-[82vh]">
        <el-autocomplete
          v-if="props.showSearchBox"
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
            ref="deptTreeRef"
            highlight-current
            :expand-on-click-node="false"
            :data="displayCategories"
            :props="{
              label: props.name,
              children: 'children'
            }"
            :show-checkbox="props.showCheckbox"
            :node-key="props.code"
            :draggable="draggable"
            :default-expanded-keys="['']"
            @check="handleCategoryCheck"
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
    :name="props.name"
    :type="props.type"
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
  showCheckbox: {
    type: Boolean,
    default: true
  },
  // 分类列表的类型
  type: {
    type: String,
    default: null
  },
  state: {
    type: Array,
    default: () => []
  },
  showSearchBox: {
    type: Boolean,
    default: true
  }
})
// 最终选择分类的数据
const iscateSelect = ref([])
const categories = ref([])
const categoryQueryStr = ref('')
const displayCategories = ref([])
const treeNode = ref(null)
const draggable = ref(false)
const el = ref(null)

const deptTreeRef = ref(null)
const emit = defineEmits(['change', 'showIndex'])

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
function nodeClick(data) {
  emit(
    'showIndex',
    data?.children
      ? [
          data.sellingWareCateCode,
          ...data?.children.map((val) => val.sellingWareCateCode)
        ]
      : [data.sellingWareCateCode]
  )
}

// 判断是否全选
watch(
  () => props.state,
  () => {
    if (props?.state) {
      props.state.forEach((val) => {
        // 删除状态
        if (val.isdel) {
          deptTreeRef.value.setChecked(val.code, false)
          const indexCur = iscateSelect.value.findIndex(
            (value) => value.code === val.code
          )
          if (indexCur > -1) {
            iscateSelect.value[indexCur].allSelect = false
          } else {
            // 初次赋值 防止在列表里勾选后 没有侧边分类的存储
            iscateSelect.value.push({
              code: val.code,
              allSelect: false
            })
          }
        } else {
          // 添加状态
          deptTreeRef.value.setChecked(val.code, true)
          const indexCur = iscateSelect.value.findIndex(
            (value) => value.code === val.code
          )
          if (indexCur <= -1) {
            iscateSelect.value.push({ code: val.code, allSelect: true })
          } else {
            iscateSelect.value[indexCur] = {
              code: iscateSelect.value[indexCur].code,
              allSelect: true
            }
          }
        }
      })
    }
  }
)
defineExpose({
  iscateSelect() {
    return iscateSelect.value
  }
})

async function getCategories() {
  // 如果有type 就需要填充type
  const res = props.type ? await props.getApi(props.type) : await props.getApi()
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
  nextTick(() => {
    if (props.selectCate?.length) {
      props.selectCate.forEach((element) => {
        deptTreeRef.value.setChecked(element, true)
      })
    }
  })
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

async function handleCategoryCheck(node) {
  // 返回没有全选的值 保留上次剩余值 筛选全部取消的值
  let temp = iscateSelect.value.filter((item) => !item.allSelect)
  iscateSelect.value = JSON.parse(JSON.stringify(temp))

  // 返回当前所有选中的值
  const allCode = deptTreeRef.value.getCheckedNodes().map((val) => {
    return {
      code: val[props.code],
      allSelect: true
    }
  })

  allCode.forEach((val) => {
    const curIndex = iscateSelect.value.findIndex(
      (item) => item.code === val.code
    )
    if (curIndex > -1) {
      iscateSelect.value[curIndex].allSelect = true
    } else {
      iscateSelect.value.push(val)
    }
  })

  emit('change', iscateSelect.value)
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

async function remove(data) {
  ElMessageBox.confirm('确定删除选中的分类吗?', '删除分类', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    updateTabelDate()
    const result = props.type
      ? await props.deleteApi(props.type, [data[props.code]])
      : await props.deleteApi([data[props.code]])
    ElMessage.success('删除成功')
    getCategories()
  })
}

const handleDragEnd = async (source, target, type) => {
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

      const [err, res] = props.type
        ? await to(props.updateApi(props.type, initParams))
        : await to(props.updateApi(initParams))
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

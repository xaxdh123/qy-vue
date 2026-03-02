<template>
  <div :class="['mt-1']">
    <div>
      <div class="flex justify-between">
        <div class="flex items-center">
          <div
            class="flex items-center cursor-pointer select-none hover:bg-gray-100 py-0.5 px-1 transition-all"
            @click="showChildren = !showChildren"
          >
            <div class="mr-2 flex relative">
              <div
                v-if="props.index !== 1"
                class="absolute top-[7px] left-[-20px] w-[12px] h-[1px] border-gray-300 border-l-0 border-t-0 border-r-0 border-b-[2px] border-solid"
              />
              <div>
                <el-icon v-if="showChildren">
                  <ArrowDownBold />
                </el-icon>
                <el-icon v-else>
                  <ArrowRightBold />
                </el-icon>
              </div>
            </div>
            <div class="text-lg font-bold flex items-center">
              <span class="text-nowrap">
                {{ widget.finishedProductName }}
              </span>
              <el-select
                size="small"
                class="ml-2 !w-32"
                placeholder="修改父组件"
                :model-value="
                  props.parent ? props.parent.finishedProductCode : 'top-widget'
                "
                @change="handleParentChange"
              >
                <el-option
                  v-for="item in [
                    {
                      finishedProductName: '顶级部件',
                      finishedProductCode: 'top-widget'
                    },
                    ...allWidgets
                  ]"
                  :label="item.finishedProductName"
                  :value="item.finishedProductCode"
                  :disabled="
                    item.finishedProductCode ===
                      props.widget.finishedProductCode ||
                    props.widget.children.findIndex(
                      (val) =>
                        val.finishedProductCode === item.finishedProductCode
                    ) > -1 ||
                    widgeOption.findIndex(
                      (val) => val === item.finishedProductCode
                    ) > -1
                  "
                ></el-option>
              </el-select>
            </div>
          </div>
        </div>

        <div v-if="!props.readOnly">
          <el-button size="small" type="success" @click="dialog = true">
            添加子部件
          </el-button>
          <el-button
            size="small"
            type="primary"
            @click="
              () => {
                editDialog = true
                seeTag = false
                editTag = true
              }
            "
          >
            编辑部件
          </el-button>
          <el-popconfirm
            width="220"
            confirm-button-text="确认"
            cancel-button-text="取消"
            icon-color="#626AEF"
            title="确认删除该部件吗"
            @confirm="deleteWidget"
          >
            <template #reference>
              <el-button size="small" type="danger"> 删除部件 </el-button>
            </template>
          </el-popconfirm>
        </div>
        <div v-else>
          <el-button
            size="small"
            type="primary"
            @click="
              () => {
                editDialog = true
                seeTag = true
                editTag = false
              }
            "
          >
            查看子部件详情
          </el-button>
        </div>
      </div>
      <div class="flex">
        <div>
          <div
            class="ml-[11px] w-[1px] h-full border-gray-300 py-10 inline-block border-l-[2px] border-t-0 border-r-0 border-b-0 boder-none border-solid"
          />
        </div>
        <div class="text-sm space-y-2 mt-2 ml-4">
          <div class="flex">
            <span>专有属性: </span>
            <div class="ml-2">
              <span
                v-if="
                  !widget.proprietaryAttrList ||
                  !widget.proprietaryAttrList.length
                "
              >
                <el-tag type="info">无</el-tag>
              </span>
              <div v-else>
                <el-tag
                  v-for="tag in widget.proprietaryAttrList"
                  :key="tag.attrCode"
                  type="success"
                  class="mr-1"
                >
                  {{ tag.attrName }}
                </el-tag>
              </div>
            </div>
          </div>
          <div class="flex">
            <span>材质属性: </span>
            <div class="ml-2">
              <span
                v-if="
                  !widget.materialAttrList || !widget.materialAttrList.length
                "
              >
                <el-tag type="info">无</el-tag>
              </span>
              <div v-else>
                <el-tag
                  v-for="tag in widget.materialAttrList"
                  :key="tag.attrCode"
                  class="mr-1"
                >
                  {{ tag.attrName }}
                </el-tag>
              </div>
            </div>
          </div>
          <div class="flex">
            <span>工艺属性: </span>
            <div class="ml-2">
              <span
                v-if="
                  !(widget.craftAttrList && widget.craftAttrList.length) &&
                  !(widget.craftAttrRelList && widget.craftAttrRelList.length)
                "
              >
                <el-tag type="info">无</el-tag>
              </span>
              <div>
                <el-tag
                  v-for="tag in widget.craftAttrList || widget.craftAttrRelList"
                  :key="tag.attrCode"
                  class="mr-1"
                  type="warning"
                >
                  {{ tag.attrName }}
                </el-tag>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <transition name="fade">
      <div
        v-show="
          props.widget.children && props.widget.children.length && showChildren
        "
        class="flex"
      >
        <div>
          <div
            class="ml-[11px] w-[1px] h-full border-gray-300 py-10 inline-block border-l-[2px] border-t-0 border-r-0 border-b-0 boder-none border-solid"
          />
        </div>
        <div class="ml-4 mt-2 space-y-6 w-full">
          <widgetform
            v-for="w in props.widget.children"
            :key="w.finishedProductCode"
            :index="index + 1"
            :widget="w"
            :parent="props.widget"
            :all-widgets="props.allWidgets"
            :parent-children-list="widget.children"
            :read-only="props.readOnly"
            @parent-change="(val, widget) => emit('parent-change', val, widget)"
          />
        </div>
      </div>
    </transition>
  </div>
  <add-widget
    v-if="dialog"
    :open="dialog"
    @close="
      () => {
        dialog = false
      }
    "
    @add-widget="handleAddWidget"
  />
  <qy-dialog
    v-model="editDialog"
    destroy-on-close
    width="1200px"
    append-to-body
    draggable
    top="20px"
    :title="seeTag ? '部件详情' : '编辑部件'"
    @confirm="handleSubmit"
  >
    <append-widget
      ref="appendWidgetRef"
      embed
      edit
      :see-tag="seeTag"
      :edit-tag="editTag"
      :embed-code="props.widget.finishedProductCode"
    >
    </append-widget>
  </qy-dialog>
</template>

<script setup>
import widgetform from './widget'
import { ProductAPI } from '@/api/system'
import addWidget from '../addWidget'
import appendWidget from '../../widget/edit/index.vue'
import to from 'await-to-js'
import { ElButton, ElMessage } from 'element-plus'
import qyDialog from '@qiyin/components/qyDialog'

const props = defineProps({
  widget: {
    type: Object,
    default: () => {}
  },
  index: {
    type: Number,
    default: 1
  },
  parentChildrenList: {
    type: Array,
    default: null
  },
  readOnly: {
    type: Boolean,
    default: false
  },
  mode: {
    type: String,
    default: 'raw'
  },
  allWidgets: {
    type: Array,
    default: () => []
  },
  parent: {
    type: Object,
    default: null
  }
})
const dialog = ref(false)
const seeTag = ref(false)
const editTag = ref(false)
const editDialog = ref(false)
const showChildren = ref(true)
const submitLoading = ref(false)
const appendWidgetRef = ref(null)
const drag = ref(false)
const el = ref(null)
const widgetList = inject('widgetList')
const widgeOption = ref([])

const emit = defineEmits(['parent-change'])

function sortOption(widgetList) {
  function Option(list) {
    for (const item of list) {
      widgeOption.value.push(item.finishedProductCode)
      Option(item?.children ?? [])
    }
  }
  Option(widgetList)
}

function findOption(data) {
  const widgets = []
  function OptionCur(list) {
    for (const item of list) {
      if (item.finishedProductCode === data) {
        widgets.push(item)
      } else {
        OptionCur(item?.children ?? [])
      }
    }
  }
  OptionCur(widgetList)
  sortOption(widgets)
}
findOption(props.widget.finishedProductCode)

function handleAddWidget(selection) {
  props.widget.children.push(
    ...selection.map((i) => ({
      ...i,
      children: [],
      parentProductCode: props.widget.finishedProductCode
    }))
  )
  dialog.value = false
}

function flatSort(widget, ret = []) {
  widget.forEach((val, index1) => {
    val.sortNo = Number(val.sortNo)
    val.saleFinishedProductAttrValues.forEach((item, index) => {
      item.sortNo = index
    })
  })
  return widget
}

function flatDeleteImg(widget) {
  return widget.map((val, index1) => {
    return {
      ...val,
      saleFinishedProductAttrValues: val.saleFinishedProductAttrValues.filter(
        (i) => !i.attrValueDevelop.includes('$$_CLEAR')
      )
    }
  })
}

async function handleSubmit() {
  let form = appendWidgetRef.value.getForm()
  // 从小到大排序 方便渲染部件
  form.craftAttrRelList = form.craftAttrRelList.sort((a, b) => a.sortNo - b.sortNo)
  form.proprietaryAttrList = form.proprietaryAttrList.sort((a, b) => a.sortNo - b.sortNo)
  form.materialAttrList = form.materialAttrList.sort((a, b) => a.sortNo - b.sortNo)

  form.craftAttrRelList = flatDeleteImg(form.craftAttrRelList)
  const valid = await appendWidgetRef.value.formValid()
  if (!valid) return
  submitLoading.value = true
  const finishedProductCode = `FP-${form.finishedProductCode}`
  const [err, res] = await to(
    ProductAPI.updateProduct({
      ...form,
      proprietaryAttrList: flatSort(form.proprietaryAttrList),
      materialAttrList: flatSort(form.materialAttrList),
      craftAttrRelList: flatSort(form.craftAttrRelList),
      finishedProductCode
    })
  )
  if (!err) {
    editDialog.value = false
    const format = (list) =>
      list.forEach((i) => {
        i.attrName = i.productAttrName
        i.attrCode = i.productAttrCode
      })
    ;['materialAttrList', 'craftAttrRelList', 'proprietaryAttrList'].forEach(
      (list) => format(form[list])
    )
    Object.assign(props.widget, { ...form, finishedProductCode })
    ElMessage.success('编辑成功')
  }
  submitLoading.value = false
}

function deleteWidget() {
  const index = props.parentChildrenList.findIndex(
    (i) => i.finishedProductCode === props.widget.finishedProductCode
  )
  props.parentChildrenList.splice(index, 1)
}

function handleParentChange(val) {
  emit('parent-change', val, props.widget)
}
</script>
<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

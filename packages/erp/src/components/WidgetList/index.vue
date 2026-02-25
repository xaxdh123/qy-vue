<template>
  <div class="mt-1">
    <div>
      <div class="flex justify-between">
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
          <span class="text-lg font-bold">{{
            widget.finishedProductName
          }}</span>
        </div>
        <div>
          <slot :widget="widget" />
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
                  {{ tag.attrName || '-' }}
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
                  {{ tag.attrName || '-' }}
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
                  type="danger"
                >
                  {{ tag.attrName || '-' }}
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
          props.widget.widgetList &&
          props.widget.widgetList.length &&
          showChildren
        "
        class="flex"
      >
        <div>
          <div
            class="ml-[11px] w-[1px] h-full border-gray-300 py-10 inline-block border-l-[2px] border-t-0 border-r-0 border-b-0 boder-none border-solid"
          />
        </div>
        <div class="ml-4 mt-2 space-y-6 w-full">
          <Widget
            v-for="w in props.widget.widgetList"
            :key="w.finishedProductCode"
            :index="index + 1"
            :widget="w"
            :parent-children-list="widget.widgetList"
          >
            <template #default="{ widget: childWidget }">
              <slot :widget="childWidget" />
            </template>
          </Widget>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup name="Widget">
import { ElButton, ElMessage } from 'element-plus'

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
  }
})
const dialog = ref(false)
const editDialog = ref(false)
const showChildren = ref(true)

function deleteWidget() {
  const index = props.parentChildrenList.findIndex(
    (i) => i.finishedProductCode === props.widget.finishedProductCode
  )
  props.parentChildrenList.splice(index, 1)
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

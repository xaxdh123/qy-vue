<template>
  <append-dialog
    append
    open
    width="1200px"
    top="20px"
    title="选择属性"
    :selection=" props.single ? 'single' : 'multi'"
    :selected="defaultSelection"
    :type-selection-props="{
      disabled: !!props.attrKeyType
    }"
    :query-params="{
      type: props.attrKeyType ? props.attrKeyType : ''
    }"
    :category="BasicCategoryAPI.getCategoryList"
    :category-formatter="['cateName', 'cateAttrCode']"
    :type="
      configs.map((i) => ({
        value: i.globalKey,
        label: i.globalValue
      }))
    "
    :query="BasicAPI.getBasicPage"
    :table-props="{
      height: '530',
      rowClassName: tableRowClassName,
      highlightCurrentRow: props.single,
      currentChange: handleCurrentChange
    }"
    tag-name="attrName"
    main-key="attrCode"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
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
        prop="attrIsMulti"
        label="选择"
        width="80"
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
        label="类型"
        width="140"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <div>
            {{ mapping[row.attrKeyType] }}
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="basicAttributeLimitList" label="内容列表">
        <template #default="{ row }">
          <div>
            <el-tag
              v-for="i in row.basicAttributeLimitList"
              :key="i.attrLimitDevelopValue"
              style="margin-right: 6px; margin-bottom: 4px"
            >
              {{ i.attrLimitDisplayValue }}
            </el-tag>
          </div>
        </template>
      </el-table-column>
    </template>
    <template #dialog="{ state, form, getData }">
      <el-dialog
        :model-value="state.dialogOpen"
        width="1400px"
        draggable
        destroy-on-close
        append-to-body
        top="20px"
        @close="state.dialogOpen = false"
      >
        <add-attribute
          ref="addAttributeRef"
          show-submit
          :onlyattr-key-type="form.type"
          @on-submit="
            () => {
              state.dialogOpen = false
              getData()
            }
          "
        />
      </el-dialog>
    </template>
  </append-dialog>
</template>

<script setup name="" lang="ts">
import { BasicCategoryAPI, BasicAPI } from '@api/index'
import { useConfig } from '@/hooks'
import { usePaginationSelect, useCol } from '@qiyin/hooks'
import { getCodePath } from '@/utils'
import appendDialog from '@qiyin/components/Dialog/index.vue'
import { KEY_TYPE_ENUM } from '@/utils/enum'
import addAttribute from '@/views/attribute/component/index.vue'
import { ref } from 'vue'
// interface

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
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  attrKeyType: '',
  title: '来源表单-属性',
  defaultCodes: () => [],
  single: false,
  selectable: () => true
})
const tableRef: any = ref(null)
const addAttributeRef = ref(false)

const { mapping, getConfig, configs } = useConfig(1)
const { selection, defaultSelection, setDefaultSelect } =
  usePaginationSelect({
    tableRef,
    service: BasicAPI.getDetails,
    defaultCodes: props.defaultCodes
  })
setDefaultSelect()
getConfig()

// 不可选工艺样式
const tableRowClassName = ({ row }: any) => {
  if (
    (row.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT ||
      row.attrKeyType === KEY_TYPE_ENUM.FROM_MK) &&
    props.single
  ) {
    return 'success-row'
  }
  if (
    (row.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT ||
      row.attrKeyType === KEY_TYPE_ENUM.FROM_MK) &&
    props.selectable.length
  ) {
    return 'success-row'
  }
  return ''
}

const emit = defineEmits(['close', 'add-attribute'])

function handleCurrentChange(row: any) {
  // 不是必选工艺
  if (!props.single) {
    // 没有不可选的属性
    if (!props.selectable.length) {
      tableRef.value.toggleRowSelection(row, true)
    } else {
      // 有不可选属性
      if (
        row.attrKeyType !== KEY_TYPE_ENUM.FROM_MK &&
        row.attrKeyType !== KEY_TYPE_ENUM.FROM_CRAFT
      ) {
        tableRef.value.toggleRowSelection(row, true)
      }
    }
    return
  }
  if (row) {
    if (
      row.attrKeyType === KEY_TYPE_ENUM.FROM_MK ||
      row.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT
    ) {
      tableRef.value.setCurrentRow(...selection.value, true)
      tableRef.value.setCurrentRow(selection.value, true)
      return selection.value
    } else {
      selection.value = [row]
    }
  }
}

function handleSubmit(state) {
  emit('add-attribute', state.selection)
}
</script>

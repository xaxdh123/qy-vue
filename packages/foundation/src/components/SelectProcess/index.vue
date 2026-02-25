<template>
  <append-dialog
    append
    :open="props.open"
    width="1200px"
    top="20px"
    title="选择工序"
    :selection="props.single ? 'single' : 'multi'"
    :selected="defaultSelection"
    :category="ProcessAPI.getCategory"
    :category-formatter="['processCateName', 'cateProcessCode']"
    :query="ProcessAPI.getList"
    :table-props="{
      height: '530'
    }"
    :type-selection-props="{
      disabled: !!props.attrKeyType
    }"
    :query-params="{
      type: props.attrKeyType ? props.attrKeyType : ''
    }"
    :type="
      configs.map((i) => ({
        value: i.arrangeTypeCode,
        label: i.arrangeTypeName
      }))
    "
    tag-name="craftProcessName"
    main-key="craftProcessCode"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
      <el-table-column prop="craftProcessCode" label="编码">
        <template #default="{ row }">
          <router-link
            :to="getCodePath(row.craftProcessCode, true)"
            target="_blank"
            class="underline text-blue-600"
          >
            {{ row.craftProcessCode }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column prop="craftProcessName" label="名称" />
      <el-table-column prop="craftProcessTypeName" label="类型">
      </el-table-column>
      <el-table-column prop="sortNo" label="排序" />
      <el-table-column prop="curStatus" label="状态">
        <template #default="{ row }">
          <div :class="row.curStatus === 0 ? '' : 'text-red-500'">
            {{ row.curStatus === 0 ? '启用' : '禁用' }}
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
        <add-process
          ref="addAttributeRef"
          show-submit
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
import { ProcessAPI, TemplateAPI } from '@api/index'
import { useConfig } from '@/hooks'
import { getCodePath } from '@/utils'
import appendDialog from '@qiyin/components/Dialog/index.vue'
import { KEY_TYPE_ENUM } from '@/utils/enum'
import addProcess from '@/views/process/process/component/index.vue'
import { ref } from 'vue'
import { usePaginationSelect } from '@qiyin/hooks'

// interface

type PropsType = {
  /**
   * 是否打开
   */
  open: boolean
  /**
   * 判断是不是必选工艺
   */
   single?: boolean
  /**
   * 已选中的
   */
  defaultCodes?: string[]
   /**
   * 限定属性类型
   */
   attrKeyType?: string
}
const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  single: false,
  defaultCodes: () => [],
  attrKeyType: '',
})

const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: ProcessAPI.getProcessDetails,
  defaultCodes: props.defaultCodes
})
setDefaultSelect()
const { mapping, getConfig } = useConfig(8)
const configs = ref([])
getConfig()

async function getType() {
  const res = await TemplateAPI.getAllTypeList()
  configs.value = res.data
}
getType()

const addAttributeRef = ref(false)

const emit = defineEmits(['close', 'add'])

function handleSubmit(state) {
  emit('add', state.selection)
}
</script>

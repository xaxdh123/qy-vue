<template>
  <append-dialog
    append
    open
    width="1200px"
    top="20px"
    title="选择回答"
    :selection="props.single ? 'single' : 'multi'"
    :selected="defaultSelection"
    :response-formatter="resFormat"
    :type-selection-props="{
      disabled: !!props.attrKeyType
    }"
    :query-params="{
      type: props.attrKeyType ? props.attrKeyType : ''
    }"
    :category="KnowledgeAPI.getKnowCateList"
    :category-formatter="['knowledgeCateName', 'knowledgeCateId']"
    :query="KnowledgeAPI.getKnowledgePage"
    :table-props="{
      height: '500',
      highlightCurrentRow: props.single,
      selectable: props.selectable
    }"
    tag-name="askInfo"
    main-key="knowledgeId"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
      <el-table-column
        prop="knowledgeId"
        label="id"
        width="50"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <router-link
            class="text-blue-600 underline"
            :to="{
              name: 'NewsDetail',
              query: { knowledgeId: row.knowledgeId }
            }"
            target="_blank"
          >
            {{ row.knowledgeId }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column
        prop="knowCate.knowledgeCateName"
        label="主分类"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="askInfo"
        label="问题名称"
        width="80"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        prop="answerContent"
        label="答案关键词"
        width="140"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        prop="createTime"
        label="创建时间"
        width="160"
        :formatter="timeFormat"
      />
      <el-table-column prop="answerFile" label="文件" show-overflow-tooltip>
      </el-table-column>
      <el-table-column
        prop="answerFileDesc"
        label="文件描述"
        show-overflow-tooltip
      ></el-table-column>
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
        <news
          ref="newsRef"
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
// import { useConfig } from '@/hooks'
import { KnowledgeAPI } from '@api/index'
import { usePaginationSelect, useCol } from '@qiyin/hooks'
import appendDialog from '@qiyin/components/Dialog/index.vue'
import news from '@/views/newsRepository/news/component/index.vue'
import { ref } from 'vue'
import { timeFormat } from '@qiyin/utils'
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
  selectable: () => true,
  spu: false
})
const tableRef: any = ref(null)
const newsRef = ref(false)

// 防止spu有完全相同的sku导致接口请求提示重复
const spuCaches = ref<Map<any, any>>(new Map())

// const { mapping, getConfig, configs } = useConfig(1)
const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  tableRef,
  service: KnowledgeAPI.getKnowledgeDetails,
  defaultCodes: props.defaultCodes
})

async function init() {
  // getConfig()
  await setDefaultSelect()
}

async function resFormat(res) {
  return res
}

init()

const emit = defineEmits(['close', 'add-answer'])

function handleSubmit(state) {
  emit('add-answer', state.selection)
}
</script>

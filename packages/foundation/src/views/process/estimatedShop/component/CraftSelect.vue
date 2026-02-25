<template>
  <append-dialog
    append
    :open="props.open"
    width="1200px"
    top="20px"
    title="选择工艺"
    selection="multi"
    :selected="defaultSelection"
    :category="CraftAPI.getCategory"
    :category-formatter="['cateName', 'cateCraftCode']"
    :query="CraftAPI.getCraftPage"
    :table-props="{
      height: '500'
    }"
    tag-name="effectCraftName"
    main-key="effectCraftCode"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
      <el-table-column
        prop="effectCraftCode"
        label="编码"
        width="120"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <router-link
            class="text-blue-600 underline"
            :to="getCodePath(row.effectCraftCode, true)"
            target="_blank"
          >
            {{ row.effectCraftCode }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column
        prop="effectCraftName"
        label="名称"
        width="180"
        show-overflow-tooltip
      />
      <el-table-column
        prop="attrValueType"
        label="互斥工艺列表"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <div class="tag-wrapper flex flex-wrap gap-1">
            <el-tag
              v-for="craft in row.effectCraftMutexRels"
              :key="craft.effectCraftCode"
            >
              {{ craft.mutexCraftName }}
            </el-tag>
          </div>
        </template>
      </el-table-column>
    </template>
    <template #dialog="{ state, form, getData }">
      <qy-dialog
        :model-value="state.dialogOpen"
        title="新增工艺"
        width="1400px"
        draggable
        destroy-on-close
        append-to-body
        top="20px"
        :layout="false"
        @cancel="state.dialogOpen = false"
      >
        <add-craft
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
      </qy-dialog>
    </template>
  </append-dialog>
</template>

<script setup name="" lang="ts">
import { CraftAPI } from '@api/index'
import { useConfig } from '@/hooks'
import { getCodePath } from '@/utils'
import appendDialog from '@qiyin/components/Dialog/index.vue'
import { KEY_TYPE_ENUM } from '@/utils/enum'
import addCraft from '@/views/craft/component/index.vue'
import { usePaginationSelect } from '@qiyin/hooks'

import { ref } from 'vue'

type PropsType = {
  /**
   * 是否打开
   */
  open: boolean
  /**
   * 已选中的
   */
  defaultCodes?: string[]
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  defaultCodes: () => []
})
const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: CraftAPI.craftDetails,
  defaultCodes: props.defaultCodes
})
setDefaultSelect()
const addAttributeRef = ref(false)

const emit = defineEmits(['close', 'add-attribute'])

function handleSubmit(state) {
  emit('add-attribute', state.selection)
}
console.log(defaultSelection)
</script>

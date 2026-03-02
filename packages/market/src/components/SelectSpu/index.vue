<template>
  <append-dialog
    ref="appendDialogRef"
    :open="props.open"
    width="1200px"
    top="20px"
    title="选择SPU"
    selection="multi"
    :selected="defaultSelection"
    :query="MaterialAPI.getMaterialList"
    :table-props="{
      height: '530'
    }"
    tag-name="materialSpuName"
    main-key="originMaterialSpuCode"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #bar>
      <div>
        <el-button type="success" @click="expansionfun(true)"> 展开 </el-button>
        <el-button type="success" @click="expansionfun(false)">
          折叠
        </el-button>
      </div>
    </template>
    <template #cols>
      <el-table-column type="expand">
        <template #default="props">
          <el-table
            class="innerTable"
            :data="props.row.productOriginMaterialSkuVoList"
            row-key="originMaterialSkuCode"
            style="width: 95%; margin-left: 3%"
            :row-style="{ height: '10px' }"
            border
          >
            <el-table-column
              label="SKU编码"
              height="10px"
              prop="originMaterialSkuCode"
            />
            <el-table-column label="名称" prop="materialSkuName" />
            <el-table-column label="排序" prop="sortNo" />
            <el-table-column
              prop="curStatus"
              label="状态"
              show-overflow-tooltip
            >
              <template #default="{ row }">
                <div>
                  {{ row.curStatus === 0 ? '启用' : '禁用' }}
                </div>
              </template>
            </el-table-column>
          </el-table>
        </template>
      </el-table-column>
      <el-table-column
        prop="originMaterialSpuCode"
        label="SPU编码"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <router-link
            class="text-blue-600 underline"
            :to="getCodePath(row.originMaterialSpuCode, true)"
          >
            {{ row.originMaterialSpuCode }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column
        prop="materialSpuName"
        label="名称"
        show-overflow-tooltip
      />
      <el-table-column
        prop="materialCateName"
        label="分类名称"
        show-overflow-tooltip
      />
      <el-table-column
        prop="materialSpuUnit"
        label="单位"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <div>
            {{ mapping[row.materialSpuUnit] }}
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="sortNo" label="排序" show-overflow-tooltip />
      <el-table-column prop="curStatus" label="状态" show-overflow-tooltip>
        <template #default="{ row }">
          <div :class="row.curStatus === 0 ? '' : 'text-red-500'">
            {{ row.curStatus === 0 ? '启用' : '禁用' }}
          </div>
        </template>
      </el-table-column>
    </template>
  </append-dialog>
</template>

<script setup name="" lang="ts">
import { MaterialAPI } from '@api/index'
import { useConfig } from '@/hooks'
import { getCodePath } from '@/utils'
import appendDialog from '@qiyin/components/Dialog/index.vue'
import { ref } from 'vue'
import { usePaginationSelect } from '@qiyin/hooks'

// interface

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

const appendDialogRef = ref(null)
const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  defaultCodes: () => []
})

function expansionfun(tag) {
  appendDialogRef.value.getTableData().forEach((item) => {
    appendDialogRef.value.getTableRef().value.toggleRowExpansion(item, tag)
  })
}

const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: MaterialAPI.getMaterialDetails,
  defaultCodes: props.defaultCodes
})
setDefaultSelect()
const { mapping, configs, getConfig } = useConfig(2)
getConfig()

const emit = defineEmits(['close', 'add'])

function handleSubmit(state) {
  emit('add', state.selection)
}
</script>

<template>
  <append-dialog
    append
    :open="props.open"
    width="1200px"
    top="20px"
    title="选择可见范围"
    selection="single"
    :selected="defaultSelection"
    :query="AdminAPI.getUserVisibleWares"
    :table-props="{
      height: '500'
    }"
    searchKey="visibleName"
    tag-name="visibleName"
    main-key="visibleId"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
      <el-table-column prop="visibleId" label="id">
        <template #default="{ row }">
          <router-link
            :to="{
              name: 'ManageDetail',
              query: {
                visibleId: row.visibleId
              }
            }"
            class="underline text-blue-600"
            target="_blank"
          >
            {{ row.visibleId }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column
        key="visibleName"
        label="可见名称"
        align="center"
        prop="visibleName"
      />
      <el-table-column
        key="createUserName"
        label="创建人"
        align="center"
        prop="createUserName"
      />
      <el-table-column
        key="wareNameList"
        label="商品列表"
        align="center"
        prop="wareNameList"
        width="480px"
        showOverflowTooltip
      />
      <el-table-column
        key="visibleDesc"
        label="备注"
        align="center"
        prop="visibleDesc"
        show-overflow-tooltip
      />
      <el-table-column prop="curStatus" label="状态" align="center">
        <template #default="{ row }">
          <div :class="row.curStatus === 0 ? '' : 'text-red-500'">
            {{ row.curStatus === 0 ? '启用' : '禁用' }}
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="isDefault" label="当前使用" align="center">
        <template #default="{ row }">
          <div :class="row.isDefault === 1 ? '' : 'text-red-500'">
            {{ row.isDefault === 1 ? '是' : '否' }}
          </div>
        </template>
      </el-table-column>

      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        width="160"
      >
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
    </template>
    <template #dialog="{ state, form, getData }">
      <el-dialog
        v-model="state.dialogOpen"
        width="1400px"
        draggable
        destroy-on-close
        top="20px"
        append-to-body
      >
        <add-manage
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
import { AdminAPI } from '@api/index'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
import appendDialog from '@qiyin/components/Dialog/index.vue'
import addManage from '@/views/manage/component/index.vue'
import { usePaginationSelect } from '@qiyin/hooks'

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
  service: AdminAPI.getVisibleWaresDetails,
  defaultCodes: props.defaultCodes
})
setDefaultSelect()

const emit = defineEmits(['close', 'add'])

function handleSubmit(state) {
  emit('add', state.selection)
}
</script>

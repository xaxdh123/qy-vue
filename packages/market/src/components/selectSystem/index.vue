<template>
  <append-dialog
    :open="props.open"
    width="1200px"
    top="20px"
    title="选择关联渠道商"
    selection="single"
    :selected="defaultSelection"
    :query="AdminAPI.selectUserByRoleKey"
    :table-props="{
      height: '500'
    }"
    searchKey="code"
    tag-name="nickName"
    main-key="userId"
    :response-formatter="formatRes"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
      <el-table-column
        key="userId"
        label="id"
        align="center"
        prop="userId"
      />
      <el-table-column
        key="nickName"
        label="可见名称"
        align="center"
        prop="nickName"
      />
      <el-table-column
        key="phonenumber"
        label="手机号"
        align="center"
        prop="phonenumber"
      />
      
      <el-table-column prop="status" label="状态">
        <template #default="{ row }">
          <div :class="row.status === 0 ? '' : 'text-red-500'">
            {{ row.status === 0 ? '启用' : '禁用' }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        key="visibleDesc"
        label="备注"
        align="center"
        prop="visibleDesc"
      />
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
    <!-- <template #dialog="{ state, form, getData }">
      <el-dialog
        v-model="state.dialogOpen"
        width="1400px"
        draggable
        destroy-on-close
        top="20px"
        append-to-body
      >
        <add-workshop
          show-submit
          @on-submit="
            () => {
              state.dialogOpen = false
              getData()
            }
          "
        />
      </el-dialog>
    </template> -->
  </append-dialog>
</template>

<script setup name="" lang="ts">
import { AdminAPI } from '@api/index'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
import appendDialog from '@qiyin/components/Dialog/index.vue'
import addWorkshop from '@/views/manage/component/index.vue'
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
  service: AdminAPI.getUserById,
  defaultCodes: props.defaultCodes
})
setDefaultSelect()

const emit = defineEmits(['close', 'add'])

function handleSubmit(state) {
  emit('add', state.selection)
}

function formatRes(res) {
  return {
    data: {
      records: res.rows,
      total: res.total
    }
  }
}
</script>

<template>
  <append-dialog
    append
    :open="props.open"
    width="1200px"
    top="20px"
    title="选择车间"
    selection="multi"
    :selected="defaultSelection"
    :query="WorkshopAPI.getWorkshopPage"
    :table-props="{
      height: '530'
    }"
    tag-name="factoryWorkshopName"
    main-key="factoryWorkshopCode"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
      <el-table-column prop="factoryWorkshopCode" label="编码">
        <template #default="{ row }">
          <router-link
            :to="{
              name: ROUTE_NAME_ENUM.WORKSHOP_DETAIL_ROUTE,
              query: {
                factoryWorkshopCode: row.factoryWorkshopCode
              }
            }"
            class="underline text-blue-600"
            target="_blank"
          >
            {{ row.factoryWorkshopCode }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column prop="factoryWorkshopName" label="名称" />
      <el-table-column prop="workshopAdminName" label="主管" />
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
    </template>
  </append-dialog>
</template>

<script setup name="" lang="ts">
import { WorkshopAPI } from '@api/index'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
import appendDialog from '@qiyin/components/Dialog/index.vue'
import addWorkshop from '@/views/process/workshop/component/index.vue'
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

const { selection, defaultSelection, setDefaultSelect } =
  usePaginationSelect({
    service: WorkshopAPI.getWorkshopDetails,
    defaultCodes: props.defaultCodes
  })
  setDefaultSelect()

const emit = defineEmits(['close', 'add'])

function handleSubmit(state) {
  emit('add', state.selection)
}
</script>

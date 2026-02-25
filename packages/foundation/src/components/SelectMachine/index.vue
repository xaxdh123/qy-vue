<template>
  <append-dialog
    append
    :open="props.open"
    width="1200px"
    top="20px"
    title="选择机器"
    selection="multi"
    :selected="defaultSelection"
    :query="MachineAPI.getMachinePage"
    :table-props="{
      height: '530'
    }"
    :type="
      configs.map((i) => ({
        value: i.globalKey,
        label: i.globalValue
      }))
    "
    :query-params="{
      type: props.defaultType
    }"
    tag-name="workshopMachineName"
    main-key="workshopMachineId"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
      <el-table-column prop="workshopMachineNo" label="编码">
        <template #default="{ row }">
          <router-link
            :to="{
              name: ROUTE_NAME_ENUM.MACHINE_DETAIL_ROUTE,
              query: {
                workshopMachineId: row.workshopMachineId
              }
            }"
            class="underline text-blue-600"
            target="_blank"
          >
            {{ row.workshopMachineNo }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column prop="workshopMachineName" label="名称" />
      <el-table-column prop="workshopMachineType" label="类型">
        <template #default="{ row }">
          <div>
            {{ mapping[row.workshopMachineType] }}
          </div>
        </template>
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
        v-model="state.dialogOpen"
        width="1400px"
        draggable
        destroy-on-close
        top="20px"
        append-to-body
      >
        <add-machine
          ref="addMachineRef"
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
import { MachineAPI } from '@api/index'
import { useConfig } from '@/hooks'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
import { getCodePath } from '@/utils'
import appendDialog from '@qiyin/components/Dialog/index.vue'
import { KEY_TYPE_ENUM } from '@/utils/enum'
import addMachine from '@/views/process/machine/component/index.vue'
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
  /**
   * 默认选中的类型
   */
  defaultType?: string
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  defaultCodes: () => []
})
const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: MachineAPI.getMachineDetails,
  defaultCodes: props.defaultCodes
})
setDefaultSelect()
const { mapping, configs, getConfig } = useConfig(10)
getConfig()
const addAttributeRef = ref(false)

const emit = defineEmits(['close', 'add'])

function handleSubmit(state) {
  emit('add', state.selection)
}
</script>

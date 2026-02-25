<template>
  <append-dialog
    append
    :open="props.open"
    width="1200px"
    top="20px"
    title="选择地址"
    :selection="props.single ? 'single' : 'multi'"
    :query="AddressAPI.getAddressList"
    :response-formatter="formatRes"
    :table-props="{
      height: '530'
    }"
    tag-name="factoryAddressName"
    main-key="factoryAddressId"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
      <el-table-column prop="factoryAddressId" label="编码">
        <template #default="{ row }">
          <span
            @click="getrouter(row)"
            class="text-blue-600 underline cursor-pointer"
          >
            {{ row.factoryAddressId }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="factoryAddressName" label="名称" />
      <el-table-column prop="administrator" label="负责人"> </el-table-column>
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
        <add-address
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
import { AddressAPI } from '@api/index'
import appendDialog from '@qiyin/components/Dialog/index.vue'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import addAddress from '@/views/process/address/component/index.vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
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
  single?: boolean
}
const router = useRouter()
const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  defaultCodes: () => [],
  single: false
})
function getrouter(row) {
  router.push({
    name: ROUTE_NAME_ENUM.FACTORY_ADDRESS_DETAIL_ROUTE,
    query: { factoryAddressId: row.factoryAddressId }
  })
}

const addAttributeRef = ref(false)

const emit = defineEmits(['close', 'add'])

function handleSubmit(state) {
  console.log(state);
  
  emit('add', state.selection)
}

function formatRes(res) {
  return {
    data: {
      records: res.data,
      total: res.data.length
    }
  }
}
</script>

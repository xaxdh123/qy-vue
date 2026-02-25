<template>
  <div class="flex">
    <div class="text-sm min-w-[60px]">互斥工序</div>
    <div
      class="border border-solid p-2 border-gray-300 rounded grow ml-5 min-h-[200px]"
    >
      <el-tag
        v-for="i in items"
        :key="i.processMutexCode"
        :closable="!isDetail"
        class="mr-2 mb-1"
        @close="handleDeleteValue(i)"
      >
        {{ i.craftProcessName }}
      </el-tag>
      <el-button
        v-if="!isDetail"
        type="success"
        size="small"
        @click="open = true"
      >
        添加
      </el-button>
    </div>
  </div>
  <select-process
    v-if="open"
    :open="open"
    :default-codes="items.map((i) => i.processMutexCode)"
    @add="handleAdd"
    @close="open = false"
  />
</template>
<script setup>
import { ProcessAPI } from '@/api/system'
import selectProcess from '@/components/SelectProcess/index.vue'
import { useRoute } from 'vue-router'
const route = useRoute()

const emit = defineEmits(['change'])
const props = defineProps({
  detail: {
    type: Object,
    default: null
  },
  detailSetup: {
    type: Object,
    default: null
  }
})
function emitData() {
  emit('change', items.value)
}
const open = ref(false)
const items = ref(
  props.detailSetup
    ? props.detailSetup.tableList.mutexCodeList
      ? props.detailSetup.tableList.mutexCodeList
      : []
    : props.detail
    ? props.detail.processMutexRelList
    : []
)



const { isEdit, isDetail } = inject('pageState')

function handleAdd(value) {
  open.value = false
  items.value = value.map((i) => ({
    ...i,
    processMutexCode: i.craftProcessCode
  }))
  emitData()
}

function handleDeleteValue({ processMutexCode }) {
  items.value = items.value.filter(
    (i) => i.processMutexCode !== processMutexCode
  )
  emitData()
}

if (isEdit.value || isDetail.value || route.query?.craftProcessCode) {
  watch(
    () => props.detail.craftProcessCode,
    () => {
      items.value = props.detailSetup
        ? props.detailSetup.tableList.mutexCodeList
          ? props.detailSetup.tableList.mutexCodeList
          : []
        : props.detail
        ? props.detail.processMutexRelList
        : []
      emitData()
    }
  )
}

if(!isDetail.value && !isEdit.value){
  emitData()
}
</script>

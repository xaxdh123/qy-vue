<template>
  <div>
    <el-form-item
      label="互斥工艺"
      prop="effectCraftMutexRels"
    >
      <div class="content-wrapper">
        <span v-if="form.effectCraftMutexRels.length">
          <el-tag
            v-for="craft in form.effectCraftMutexRels"
            :key="craft.mutexCraftCode"
            :closable="!isReadOnly"
            style="margin-right: 4px;"
            @close="handleCloseMutexCraft(craft)"
          >
            {{ craft.mutexCraftName }}
          </el-tag>
        </span>
        <span
          v-else
          style="margin-right: 4px;"
        >
          <el-tag type="info">无互斥工艺</el-tag>
        </span>
        <el-button
          v-if="!isReadOnly"
          size="small"
          type="primary"
          @click="addmutexCraft"
        >
          添加
        </el-button>
      </div>
    </el-form-item>
  </div>
  <mutex-craft
    v-if="dialogOpen.mutexCraft"
    :open="dialogOpen.mutexCraft"
    :default-codes="form.effectCraftMutexRels.map(val=> val.mutexCraftCode)"
    @close="(dialogOpen.mutexCraft = false)"
    @add-attribute="handleAddmutexCrafts"
  />
</template>
<script setup>
import mutexCraft from '@/components/FormCraft'
import { ElButton } from 'element-plus'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
const props = defineProps({
  detail: {
    type: Object,
    default: null
  }
})
const route = useRoute()
const dialogOpen = reactive({
  mutexCraft: false,
  requiredAttribute: false
})

const emit = defineEmits(['change'])
const form = props.detail ? props.detail : []
function emitData () {
  emit('change', form)
}

const isReadOnly = computed(() => route.name === ROUTE_NAME_ENUM.CRAFT_DETAIL_ROUTE)
function addmutexCraft () {
  dialogOpen.mutexCraft = true
}

function handleAddmutexCrafts (value) {
  form.effectCraftMutexRels = value.map(val => ({
    mutexCraftCode: val.effectCraftCode,
    mutexCraftName: val.effectCraftName
  }))
  dialogOpen.mutexCraft = false
  emitData()
}

function handleCloseMutexCraft (craft) {
  form.effectCraftMutexRels = form.effectCraftMutexRels.filter(i => i.mutexCraftCode !== craft.mutexCraftCode)
  emitData()
}
emitData()
</script>
<style lang="scss" scoped>
.multi-default {
 border: 1px solid #cccccc;
 padding: 4px 12px;
 border-radius: 4px;
 width: 100%;
 min-height: 32px;
 > * {
  margin-right: 6px;
 }
}
.append-header {
  display: flex;
  align-items: center;
  h2 {
    margin-left: 6px;
  }
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;

}
.table-btn {
  width: 100%;
  text-align: right;
  margin-bottom: 6px;
}
</style>

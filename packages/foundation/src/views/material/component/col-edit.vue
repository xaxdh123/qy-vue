<template>
  <el-popover
    placement="top-start"
    title="编辑列"
    :width="250"
    trigger="click"
    content="this is content, this is content, this is content"
    @before-enter="show = true"
  >
    <template #reference>
      <el-button> 列编辑 </el-button>
    </template>
    <template #default>
      <div class="space-y-1">
        <div
          v-for="attr in attrs"
          :key="attr.attrCode"
          class="flex justify-between items-center px-2 border border-solid rounded border-gray-200"
        >
          <div class="whitespace-nowrap truncate mr-2">
            <span>{{ attr.attrName }}</span>
          </div>
          <div>
            <el-switch v-model="attr.status" />
          </div>
        </div>
      </div>
      <div class="mt-2 text-right">
        <el-button type="primary" size="small" @click="confirm">
          确认</el-button
        >
      </div>
    </template>
  </el-popover>
</template>

<script setup>
import { cloneDeep } from 'lodash-es'
import { ref, watchEffect } from 'vue'
import to from 'await-to-js'
import { ElMessageBox } from 'element-plus'

const props = defineProps({
  attrs: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['confirm'])

const attrs = ref([])
const show = ref(false)

watchEffect(() => {
  if (show.value) {
    attrs.value = props.attrs.map((attr) => ({
      attrName: attr.attrName,
      attrCode: attr.attrCode,
      status: attr.status
    }))
    console.log(attrs.value);
  }
    
})

async function confirm() {
  const [err, res] = await to(
    ElMessageBox.confirm('是否重新生成编码和名称？', '提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
  )
  emit('confirm', cloneDeep(attrs.value), !err)
  show.value = false
}
</script>

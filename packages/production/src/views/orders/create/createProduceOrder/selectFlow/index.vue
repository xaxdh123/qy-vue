<template>
  <el-dialog
    :model-value="props.open"
    width="1200px"
    title="选择加工流程"
    destroy-on-close
    draggable
    @closed="handleClosed"
  >
    <div>
      <el-tabs v-model="activeName" type="card" class="" stretch>
        <el-tab-pane label="任务单工序组列表" name="flow">
          <flow :type="type" @select="handleSelect" />
        </el-tab-pane>
        <el-tab-pane label="工序列表" name="process">
          <process :type="type" @select="handleSelect" />
        </el-tab-pane>
      </el-tabs>
    </div>
  </el-dialog>
</template>
<script setup lang="ts">
import flow from './flow.vue'
import process from './process.vue'
import { ElTabPane, ElTabs } from 'element-plus'
import { ref, reactive } from 'vue'

type PropsType = {
  open: boolean,
  type: string
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  type: ''
})

const emit = defineEmits(['close', 'add'])
const activeName = ref('flow')

function handleSelect(tasks) {
  emit('add', tasks)
}

function handleClosed() {
  emit('close')
}
</script>

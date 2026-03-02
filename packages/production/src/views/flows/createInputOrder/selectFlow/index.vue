<template>
  <qy-dialog
    v-bind="attrs"
    :model-value="props.open"
    width="1200px"
    title="选择加工流程"
    destroy-on-close
    draggable
    :layout="false"
    @cancel="handleClosed"
  >
    <div>
      <el-tabs v-model="activeName" type="card" class="" stretch>
        <el-tab-pane
          :disabled="showTab !== 'flow'"
          label="任务单工序组列表"
          name="flow"
        >
          <flow :single="single" :type="type" @select="handleSelect" />
        </el-tab-pane>
        <el-tab-pane
          :disabled="showTab !== 'process'"
          label="工序列表"
          name="process"
        >
          <process
            :raw-data="rawData"
            :single="single"
            :type="type"
            @select="handleSelect"
          />
        </el-tab-pane>
      </el-tabs>
    </div>
  </qy-dialog>
</template>
<script setup lang="jsx">
import flow from './flow.vue'
import process from './process.vue'
import { ElTabPane, ElTabs } from 'element-plus'
import { ref, reactive } from 'vue'
import qyDialog from '@qiyin/components/qyDialog'

const props = defineProps({
  open: false,
  type: '',
  showTab: null,
  single: false,
  rawData: false
})

const attrs = useAttrs()

const emit = defineEmits(['close', 'add'])
const activeName = ref(props.showTab === 'flow' ? 'flow' : 'process')

function handleSelect(tasks) {
  emit('add', tasks)
}

function handleClosed() {
  emit('close')
}
</script>

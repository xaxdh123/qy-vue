<template>
  <qy-dialog
    :model-value="props.open"
    title="设置外发单"
    width="90vw"
    align-center
    destroy-on-close
    draggable
    :layout="false"
    @opened="init"
    @closed="handleClosed"
  >
    <div>
      <el-tabs type="border-card" stretch v-model="tab">
        <!-- <el-tab-pane
          lazy
          label="编辑外发单"
          name="edit"
          :disabled="!props.merchantOrder"
        >
          <edit
            :typesettings="props.typesettings"
            :merchant-task="props.merchantOrder"
            :merchant-order="props.merchantOrder"
            :task="props.task"
            @confirm="(form) => emit('confirm', form)"
            @cancel="emit('close')"
          />
        </el-tab-pane> -->
        <el-tab-pane lazy label="新增外发单" name="append">
          <append
            :typesettings="props.typesettings"
            :task="props.task"
            :materials="props.materials"
            @confirm="(form) => emit('confirm', form)"
            @cancel="emit('close')"
          />
        </el-tab-pane>
        <!-- <el-tab-pane lazy label="选择已有外发单" name="select">
          <select-order
            @confirm="(form) => emit('confirm', form)"
            @cancel="emit('close')"
          />
        </el-tab-pane> -->
      </el-tabs>
    </div>
  </qy-dialog>
</template>
<script setup lang="tsx">
import append from './append/index.vue'
import selectOrder from './select/index.vue'
import edit from './edit/index.vue'
import { ref, watch } from 'vue'

type PropsType = {
  open: boolean
  typesettings: Record<string, any> | null
  task: Record<string, any> | null
  materials: any
  merchantOrder: string
}
const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  typesettings: null,
  task: null,
  merchantOrder: '',
  materials: []
})

const tab = ref('append')

// watch(
//   () => props.open,
//   () => {
//     tab.value = props.merchantOrder ? 'edit' : 'append'
//   }
// )

const emit = defineEmits(['close', 'confirm'])
function handleClosed() {
  emit('close')
}

async function init() {}
</script>

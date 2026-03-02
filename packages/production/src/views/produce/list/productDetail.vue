<template>
  <qy-dialog
    :model-value="props.open"
    title="货品详情"
    top="20px"
    draggable
    width="60vw"
    append-to-body
    @opened="init"
    @cancel="emit('close')"
    @confirm="emit('close')"
  >
    <div v-if="loading">
      <el-skeleton :rows="15"></el-skeleton>
    </div>
    <div v-else>
      <div class="flex justify-end mb-2">
        <el-button @click="setExpand(true)">展开</el-button>
        <el-button @click="setExpand(false)">折叠</el-button>
      </div>
      <widgets ref="widgetRef" :widgets="products" />
    </div>
  </qy-dialog>
</template>

<script setup lang="tsx">
import { ref, withDefaults } from 'vue'
import { ElDialog, ElSkeleton, ElMessage } from 'element-plus'
import widgets from '@/components/qiyin/dadan/widgets/widgets.vue'
import { MainAPI } from '@api/index'
import to from 'await-to-js'
import qyDialog from '@qiyin/components/qyDialog'

type PropTypes = {
  open?: boolean
  flowProductId?: string | number | null
}

const widgetRef = ref<any>(null)
const loading = ref(true)
const products = ref<any[]>([])
const emit = defineEmits(['close'])
const props = withDefaults(defineProps<PropTypes>(), {
  open: true,
  flowProductId: 0
})

async function init() {
  loading.value = true
  const [err, res] = await to(
    MainAPI.getProductAttr([props.flowProductId as number])
  )
  if (err) {
    ElMessage.error('获取货品详情错误')
    return
  }
  products.value = res?.data
  loading.value = false
}

function setExpand(status: boolean) {
  widgetRef.value?.setExpand(status)
}
</script>

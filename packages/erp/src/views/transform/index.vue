<template>
  <div v-loading="initLoading" class="loading-container">
    <div
      class="flex z-[666] bg-white justify-center font-bold text-[14px]"
    >
      <div
        @click="activeTabFun('one')"
        class="w-[100px] rounded h-[20px] cursor-pointer flex items-center justify-center"
        :class="activeTab == 'one' ? 'bg-blue-200' : ''"
      >
        礼盒录单
      </div>
      <div
        @click="activeTabFun('two')"
        class="w-[100px] rounded h-[20px] cursor-pointer flex items-center justify-center"
        :class="activeTab == 'two' ? 'bg-blue-200' : ''"
      >
        平张录单
      </div>
    </div>
    <div id="createId" v-show="activeTab === 'one'">
      <CreateOrder
        :hasData="hasData"
        ref="craeteOrderRef"
        :activeTab="activeTab"
        @close="
          (data) => {
            emit('close', data)
          }
        "
      />
    </div>
    <Transform
      :hasData="hasData"
      ref="transformRef"
      v-show="activeTab === 'two'"
      @close="
        (data) => {
          emit('close', data)
        }
      "
    />
  </div>
</template>

<script setup name="Transform" lang="jsx">
import { emitter } from './mitt'
import { nextTick, onMounted, defineProps, defineEmits } from 'vue'
import { useWindowSize } from '@vueuse/core'
import Transform from './index2.vue'
import useStateStore from '@/store/modules/state'
import CreateOrder from '@/views/createOrderComponent/index.vue'
import { useRoute } from 'vue-router'
import { FlowAPI } from '@api/index'
import to from 'await-to-js'
const activeTab = ref('one')
const useState = useStateStore()
const { width: windowWidth } = useWindowSize()
const craeteOrderRef = ref(null)
const transformRef = ref(null)
const hasData = ref(false)
const initLoading = ref(false)
const route = useRoute()
const emit = defineEmits(['close'])
const props = defineProps({
  afterSold: {
    type: Object,
    default: {}
  }
})
function activeTabFun(type) {
  let oldTab = activeTab.value
  activeTab.value = type
  useState.tabObject = {
    oldTab,
    newTab: type
  }
}
watch(
  () => route.query.afterSold,
  (val) => {
    // 响应式处理backDdata数据变动
    // 可根据需要向子组件/表单等分发、重置逻辑
    console.log('backDdata发生变化:', val)
    initLoading.value = true
    setTimeout(async () => {
      if (route.query.afterSold) {
        if (route.query.flag === 'two') {
          activeTabFun('two')
        }
        const [err, res] = await to(
          FlowAPI.getDetailsByNo({ no: route.query.afterSold })
        )
        if (!err) {
          if (res.data.totalPay) {
            route.query.totalPay = res.data.totalPay / 100
          }
          emitter.emit('afterSold', res.data)
        
        }
      }
      initLoading.value=false
    }, 500)
  },
  { immediate: true }
)

onMounted(() => {
 
  nextTick(() => {
    if(route.query.activeTab){
  
    return
  }
    if (windowWidth.value <= 600) {
      activeTab.value = 'two'
    } else {
      activeTab.value = 'one'
    }
  })
})
watch(
  () => route.query.activeTab,
  async (val) => {
    if(route.query.activeTab){
      activeTab.value =route.query.activeTab
    }
    // 可按需追加响应式布局或逻辑处理
  
  },{
    immediate: true
  }

)
watch(
  () => windowWidth.value,
  async (val) => {
    
    // 可按需追加响应式布局或逻辑处理
    if (val < 600 && activeTab.value == 'one') {
      await craeteOrderRef.value?.saveLocalData()
      activeTab.value = 'two'
      nextTick(async () => {
        await transformRef.value?.showLocalData()
      })
    }
    if (val > 600 && activeTab.value == 'two') {
      await transformRef.value?.saveLocalData()
      activeTab.value = 'one'
      nextTick(async () => {
        await craeteOrderRef.value?.showLocalData()
      })
    }
  }
)

emitter.on('changeHasData', (status) => {
  hasData.value = status
})
</script>
<style scoped lang="scss">
:deep(.el-loading-mask .el-loading-spinner)  {
  top: 10% !important;
  margin-top: 0;
}
</style>

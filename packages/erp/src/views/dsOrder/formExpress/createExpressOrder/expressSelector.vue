<template>
  <div>
    <el-skeleton v-if="loading" animated :rows="4" />
    <div v-else>
      <div v-if="hasExpress" class="flex w-full gap-x-4">
        <div
          v-for="platformKey in Object.keys(expressList)"
          :key="platformKey"
          class=" w-6/12"
        >
          <div>
            <div class="flex items-center">
              <span class="text-base font-bold text-gray-800 mr-2">
                {{ getPlatformName(platformKey) }}
              </span>
              <el-tag size="small" type="info">{{
                expressList[platformKey].length
              }}</el-tag>

              <!-- <router-link to="" class="ml-4">
                <el-button link type="primary">跳转配置</el-button>
              </router-link> -->

              <el-popover placement="bottom" :width="240" trigger="click">
                <template #reference>
                  <el-button link type="primary" class="ml-2">
                    <el-icon class="mr-1"><Sort /></el-icon>自定义排序
                  </el-button>
                </template>

                <div class="sort-container">
                  <div class="text-xs text-gray-400 mb-2 italic">
                    按住拖拽调整显示顺序
                  </div>
                  <draggable
                    v-model="expressList[platformKey]"
                    item-key="code"
                    :animation="200"
                    handle=".drag-handle"
                    ghost-class=""
                    @end="handleDragEnd(platformKey)"
                  >
                    <template #item="{ element: express }">
                      <div
                        class="flex items-center p-2 mb-1 bg-gray-50 rounded border border-gray-100 hover:bg-blue-50 transition-colors"
                      >
                        <el-icon
                          class="drag-handle cursor-move mr-2 text-gray-400"
                          ><Rank
                        /></el-icon>
                        <span class="text-xs truncate flex-1">{{
                          express.name || express.logisticsName
                        }}</span>
                        <div
                          class="w-1.5 h-1.5 rounded-full"
                          :class="getExpressStatus(express).style"
                        ></div>
                      </div>
                    </template>
                  </draggable>
                </div>
              </el-popover>
            </div>

            <el-scrollbar class="overflow-auto pb-2" always>
              <div
                class="grid grid-rows-1 grid-flow-col justify-start gap-2 max-h-[160px] mb-2"
              >
                <el-card
                  v-for="express in expressList[platformKey]"
                  :key="express.code"
                  :shadow="
                    getExpressStatus(express).disabled ? 'never' : 'hover'
                  "
                  class="transition-all w-[160px] border border-transparent [&_.el-card\_\_body]:!px-3 [&_.el-card\_\_body]:!py-2"
                  :class="[
                    currentSelectExpress?.code === express.code
                      ? '!border-blue-500 shadow-md bg-blue-50'
                      : '',
                    getExpressStatus(express).disabled
                      ? 'opacity-75 cursor-not-allowed'
                      : 'hover:border-blue-300 cursor-pointer'
                  ]"
                  @click="handleSelect(express)"
                >
                  <div class="flex flex-col">
                    <div
                      class="text-sm font-semibold text-gray-800 flex items-center"
                    >
                      <component :is="getExpressStatus(express).tip" />
                      <span class="text-xs truncate">{{
                        express.name || express.logisticsName
                      }}</span>
                    </div>
                    <div class="text-[10px] text-gray-500 mt-2 truncate">
                      {{ express.authInfo?.branchName || '未配置网点' }}
                    </div>
                  </div>
                </el-card>
              </div>
            </el-scrollbar>
          </div>
        </div>
      </div>
      <el-empty v-else description="暂无可用物流" />
    </div>
  </div>
</template>
<script setup lang="jsx">
import { computed, onMounted, ref } from 'vue'
import { DeliveryAPI } from '@/api/__generated__'
import { ElMessage } from 'element-plus'
import to from 'await-to-js'
import { useCreateInstance } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import { vSelectAll } from '@qiyin/directives/select-all'
import clsx from 'clsx'
import { useStorage } from '@vueuse/core' // 引入 VueUse
import draggable from 'vuedraggable' // 引入 vuedraggable

const emit = defineEmits(['select'])
const createInstance = useCreateInstance()

const expressList = ref({
  pdd: [],
  tb: []
})
const currentSelectExpress = ref()
const loading = ref(false)
const expressEntries = computed(() => Object.entries(expressList.value))
const hasExpress = computed(() =>
  expressEntries.value.some(([, list]) => (list || []).length)
)

onMounted(() => {
  getExpress()
})

const savedSortOrder = useStorage('qy-express-sort-order', {
  pdd: [],
  tb: []
})

function handleDragEnd(platformKey) {
  savedSortOrder.value[platformKey] = expressList.value[platformKey].map(
    (item) => item.code
  )
  ElMessage.success({ message: '布局顺序已保存', duration: 800 })
}

// 3. 修改获取数据的逻辑，进行排序填充
async function getExpress() {
  loading.value = true
  const shopConfigs = [
    { key: 'pdd', code: 'PDD-YTWH' },
    { key: 'tb', code: 'TB-ZYNQJD' }
  ]

  const results = await Promise.all(
    shopConfigs.map(async (config) => {
      const [err, res] = await to(
        DeliveryAPI.getS3LogisticsList({ posCode: config.code })
      )
      const data = res?.data?.content || []

      // 根据 localStorage 中的顺序进行排序
      const order = savedSortOrder.value[config.key] || []
      if (order.length > 0) {
        data.sort((a, b) => {
          const indexA = order.indexOf(a.code)
          const indexB = order.indexOf(b.code)
          // 如果新出的物流不在 order 中，排到最后
          if (indexA === -1 && indexB === -1) return 0
          if (indexA === -1) return 1
          if (indexB === -1) return -1
          return indexA - indexB
        })
      }
      return { key: config.key, data }
    })
  )

  results.forEach(({ key, data }) => {
    expressList.value[key] = data
  })

  loading.value = false
}

function getExpressStatus(express) {
  const commonStyle = `cursor-pointer animate-pulse text-xs border border-solid  mr-1 px-0.5 py-0.5 rounded`
  if (express.status === 'INVALID') {
    return {
      disabled: true,
      style: 'bg-red-500',
      tip: (
        <span class="text-xs border border-solid border-red-500 text-red-500 mr-1 px-0.5 py-0.5 rounded">
          失效
        </span>
      )
    }
  }

  if (!express.bindTemplate) {
    return {
      disabled: true,
      style: 'bg-yellow-400',
      tip: (
        <span
          onClick={() => {
            billTemplate(express)
          }}
          class={clsx(
            'transition-all border-yellow-600 text-yellow-600 hover:bg-yellow-600 hover:text-white',
            commonStyle
          )}
        >
          无模板
        </span>
      )
    }
  }

  return {
    disabled: false,
    style: 'bg-blue-500',
    tip: (
      <span
        onClick={() => {
          billTemplate(express)
        }}
        class={clsx(
          'transition-all border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white',
          commonStyle
        )}
      >
        配置
      </span>
    )
  }
}
function billTemplate(express) {
  const url = ref(express.templateUrl ?? '')
  createInstance((destroy) => {
    return (
      <qyDialog
        width="500px"
        title="修改模板地址"
        onConfirm={async () => {
          const [err, res] = await to(
            DeliveryAPI.saveOrUpdateWaybillTemplate({
              logisticsCode: express.code,
              templateUrl: url.value
            })
          )
          if (!err) {
            ElMessage.success('修改成功')
            getExpress()
            destroy()
          } else {
            ElMessage.error('修改失败')
          }
          express.bindTemplate = true
          express.bindTemplateUrl = url.value
        }}
        onCancel={destroy}
      >
        <ElInput v-model={url.value} clearable></ElInput>
      </qyDialog>
    )
  })
}

// async function getExpress() {
//   loading.value = true
//   const [pddExpress, tbExpress] = await Promise.all(
//     ['PDD-YTWH', 'TB-ZYNQJD'].map(async (shopCode) => {
//       const [err, res] = await to(
//         DeliveryAPI.getS3LogisticsList({
//           posCode: shopCode
//         })
//       )
//       if (err) {
//         ElMessage.error('获取物流列表失败')
//         return []
//       }
//       return res?.data?.content || []
//     })
//   )

//   expressList.value = {
//     pdd: pddExpress,
//     tb: tbExpress
//   }
//   loading.value = false
// }

function getPlatformName(key) {
  const map = {
    pdd: '拼多多（亚太）',
    tb: '默认（卓越鸟）'
  }
  return map[key] || key
}

function handleSelect(express) {
  const status = getExpressStatus(express)
  if (status.disabled) return
  currentSelectExpress.value = express
  emit('select', express)
}
</script>

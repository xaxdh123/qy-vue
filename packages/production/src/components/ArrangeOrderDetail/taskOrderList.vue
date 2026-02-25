<template>
  <div>
    <h2
      class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0"
    >
      任务单列表
    </h2>

    <div class="grid grid-cols-4 gap-2 sm:grid-cols-1 w-full">
      <div
        v-for="item in props.taskOrderVoList"
        :key="item.taskOrderNo"
        :data-orderno="item.taskOrderNo"
        class="card bg-white w-full flex-col rounded-md pt-4"
        :style="{ boxShadow: '0px 0px 12px rgba(0, 0, 0, 0.12)' }"
      >
        <div v-if="item.expend" class="px-4 relative" id="card-wrapper">
          <div class="absolute right-4 top-0 flex flex-col space-y-1">
            <el-button
              class="w-[72px] !ml-0 !rounded-none"
              @click="
                () => {
                  router.push({
                    name: 'TaskOrderDetail',
                    query: {
                      order: item.taskOrderNo
                    }
                  })
                  open = false
                }
              "
              >详情</el-button
            >
            <el-button
              plain
              v-if="
                ['TASK_WAIT', 'TASK_ING', 'TASK_PART', 'TASK_NOT'].includes(
                  item.orderExtra.statusCode
                )
              "
              :type="
                item.orderExtra.statusCode === 'TASK_WAIT' ||
                item.orderExtra.statusCode === 'TASK_NOT'
                  ? 'success'
                  : 'primary'
              "
              :loading="item.loading"
              class="w-[72px] h-[72px] !p-0 !ml-0 !rounded-none"
              @click="taskStart(item)"
              >{{
                item.orderExtra.statusCode === 'TASK_WAIT' ||
                item.orderExtra.statusCode === 'TASK_NOT'
                  ? '开始'
                  : '报工'
              }}</el-button
            >
          </div>
          <div class="grid grid-cols-2 h-[180px] overflow-hidden">
            <div class="workshopTask-item">
              <div class="workshopTask-label">单号</div>
              <div class="workshopTask-value">
                {{ item.taskOrderNo }}
              </div>
            </div>
            <div class="workshopTask-item">
              <div class="workshopTask-label">预入</div>
              <div class="workshopTask-value">
                {{ item.orderExtra.taskOrderPlanInputCount }}
              </div>
            </div>
            <div class="workshopTask-item">
              <div class="workshopTask-label">工序</div>
              <div class="workshopTask-value">
                {{ item.processName }}
              </div>
            </div>
            <div class="workshopTask-item">
              <div class="workshopTask-label">实入</div>
              <div class="workshopTask-value">
                {{ item.orderExtra.taskOrderRealInputCount }}
              </div>
            </div>
            <div class="workshopTask-item">
              <div class="workshopTask-label">车间</div>
              <div class="workshopTask-value">
                {{ item.workshopName }}
              </div>
            </div>
            <div class="workshopTask-item">
              <div class="workshopTask-label">预出</div>
              <div class="workshopTask-value">
                {{ item.orderExtra.taskOrderPlanOutputCount }}
              </div>
            </div>
            <div class="workshopTask-item">
              <div class="workshopTask-label">机器</div>
              <div class="workshopTask-value">
                {{ item.machineName }}
              </div>
            </div>
            <div class="workshopTask-item">
              <div class="workshopTask-label">实出</div>
              <div class="workshopTask-value">
                {{ item.orderExtra.taskOrderRealOutputCount }}
              </div>
            </div>
            <div class="workshopTask-item col-span-2">
              <div class="workshopTask-label">工艺</div>
              <div class="workshopTask-value">
                <div v-if="item.craftAttrList?.length">
                  <span v-for="i in item.craftAttrList">
                    <span>{{ i.craftVo?.craftAttrName ?? '-' }}</span>
                    <span v-if="i.craftVo?.craftAttrRemark">
                      备注: {{ i.craftVo?.craftAttrRemark ?? '-' }}
                    </span>
                    <span v-for="attr in i.craftVo?.erpAttrsList ?? []">
                      {{ attr.flowProductAttrName }}:
                      {{ getAttrValue(attr) }}</span
                    >
                  </span>
                </div>
                <div v-else>无</div>
              </div>
            </div>
            <div class="workshopTask-item col-span-2 sm:!mb-0.5">
              <div class="workshopTask-label">产品</div>
              <div class="workshopTask-value h-[40px] overflow-hidden">
                <div v-if="item.craftAttrList?.length">
                  <div v-for="i in item.craftAttrList">
                    <div v-if="i.prod">
                      <router-link
                        class="text-blue-500 underline mx-1"
                        @click="open = false"
                        :to="{
                          name: 'OrderDetail',
                          query: {
                            flowProduceNo: i.prod.produceFlowNo
                          }
                        }"
                        >{{ i.prod.produceFlowNo }}</router-link
                      >
                      <span>{{ i.prod.flowProductName }}</span>

                      <span v-for="attr in i.prod.erpAttrsList">
                        {{ attr.flowProductAttrName }}:
                        {{ getAttrValue(attr, mapping2) }}</span
                      >
                    </div>
                  </div>
                </div>
                <div v-else>无</div>
              </div>
            </div>
          </div>
        </div>

        <div class="px-1 py-1 transition-all relative">
          <div
            class="flex justify-between items-center w-full h-[36px] pl-[40px]"
          >
            <div
              :class="[
                item.orderExtra.taskWorkDoFirst
                  ? mapping2[item.orderExtra.taskWorkDoFirst]?.[0]
                  : 'bg-slate-400'
              ]"
              class="text-white rounded-tr rounded-bl text-xl font-bold absolute left-0 bottom-0 w-[36px] h-[36px] flex items-center justify-center"
            >
              {{ item.orderExtra.taskWorkDoFirst ?? '-' }}
            </div>
            <div
              class="w-[24px] h-[24px] cursor-pointer flex justify-center rounded items-center bg-gray-200"
              @click="() => (item.expend = !item.expend)"
            >
              <el-icon v-if="item.expend"><ArrowUpBold /></el-icon>

              <el-icon v-else><ArrowDownBold /></el-icon>
            </div>
            <div class="flex flex-col items-center">
              <div
                class="text-xs sm:text-2xs sm:block sm:ml-0 text-red-500 font-bold"
              >
                交期:
                {{
                  item.orderExtra.taskOrderPlanStartTime
                    ? dayjs(
                        new Date(item.orderExtra.taskOrderPlanStartTime)
                      ).format('YYYY-MM-DD HH:mm:ss')
                    : '-'
                }}
              </div>
              <div class="text-sm sm:text-xs font-semibold">
                {{ item.processName }}
              </div>
            </div>
            <div
              class="text-sm sm:text-xs whitespace-nowrap text-white rounded-full px-3 mr-2 ml-8 mb-2 py-0.5 flex items-center"
              :class="
                item.orderExtra.statusCode === 'TASK_WAIT'
                  ? 'bg-green-400/90'
                  : 'bg-blue-400/90'
              "
            >
              <el-icon class="mr-1"><Select /></el-icon>
              {{ item.orderExtra.statusName }}
            </div>
          </div>
          <div
            class="absolute bottom-0 left-0 rounded-b-md h-[4px] w-full"
            :class="mapping2[item.orderExtra.taskWorkDoFirst]?.[0]"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="jsx">
import { ArrangeAPI, TaskAPI } from '@/api/__generated__'
import { useCreateInstance } from '@qiyin/hooks'
import { getAttrValue } from '@qiyin/utils'
import to from 'await-to-js'
import { useRoute, useRouter } from 'vue-router'
import qyDialog from '@qiyin/components/qyDialog'
import dayjs from 'dayjs'
import { useConfig } from '@/hooks'
import { useBreakpoints } from '@vueuse/core'
import { ElMessage } from 'element-plus'
import Tasking from '@/components/WorkshopTask/tasking'

const props = defineProps(['taskOrderVoList'])
const router = useRouter()
const route = useRoute()
const createInstance = useCreateInstance()

const emit = defineEmits(['refresh-task'])
const breakpoints = useBreakpoints({
  tablet: 640,
  laptop: 1024,
  desktop: 1280
})
const isTablet = breakpoints.isGreater('tablet')
const arrangeDetail = ref({})
const mapping2 = {
  1: ['bg-red-400', 'from-red-200'],
  2: ['bg-orange-400', 'from-orange-200'],
  3: ['bg-blue-400', 'from-blue-200'],
  4: ['bg-green-400', 'from-green-200'],
  5: ['bg-green-400', 'from-green-200'],
  6: ['bg-green-400', 'from-green-200']
}

init()
function init() {
  props.taskOrderVoList.forEach((v) => {
    v.expend =
      ['TASK_WAIT', 'TASK_ING', 'TASK_PART', 'TASK_NOT'].includes(
        v.orderExtra.statusCode
      ) || isTablet
  })
}

async function taskStart(item) {
  item.loading = true
  if (
    item.orderExtra.statusCode === 'TASK_WAIT' ||
    item.orderExtra.statusCode === 'TASK_NOT'
  ) {
    const [err, res] = await to(
      TaskAPI.firstStart({
        taskOrderNo: item.taskOrderNo
      })
    )
    if (!err) {
      ElMessage.success('任务成功开始')
      const [err, res] = await to(
        ArrangeAPI.getDetails({
          normalArrangeNo: route.query.normalArrangeNo
        })
      )
      if (!err) {
        emit(
          'refresh-task',
          res.data.arrangeOrderNormalVoList[0].taskOrderVoList
        )
      }
    }
  } else {
    const { destroy } = createInstance(
      <qyDialog
        title={`任务报工-${item.taskOrderNo}`}
        width={720}
        showFullscreen
        model-value={true}
        layout={false}
        onCancel={() => destroy()}
      >
        <Tasking
          taskOrderNo={item.taskOrderNo}
          onSuccess={async () => {
            destroy()
            const [err, res] = await to(
              ArrangeAPI.getDetails({
                normalArrangeNo: route.query.normalArrangeNo
              })
            )
            if (!err) {
              emit(
                'refresh-task',
                res.data.arrangeOrderNormalVoList[0].taskOrderVoList
              )
            }
          }}
        />
      </qyDialog>
    )
  }
  item.loading = false
}
</script>
<style lang="scss">
.workshopTask-item {
  @apply flex text-sm mb-2 items-start;

  .workshopTask-label {
    @apply font-bold text-gray-600 whitespace-nowrap;
  }

  .workshopTask-value {
    @apply ml-1;
  }
}
</style>
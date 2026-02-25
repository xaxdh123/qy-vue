<template>
  <qy-dialog
    title="待报工任务"
    fullscreen
    show-fullscreen
    width="80vw"
    v-model="open"
    @cancel="emit('close')"
  >
    <div v-if="!props.allTask">
      <el-form
        class="flex space-x-2 sm:flex-wrap sm:space-x-0"
        size="small"
        v-bind="getFormProps()"
      >
        <form-items />

        <div class="sm:w-full">
          <el-button type="primary" @click="handleFilter" class="mr-2"
            >查询
          </el-button>
          <el-button @click="resetQuery" class="mr-6">重置</el-button>
        </div>
        <div class="relative -top-1 flex items-center gap-2">
          <el-switch
            size="default"
            :disabled="!hasPermission"
            v-model="lock"
            active-text="锁定"
            inactive-text="解锁"
          >
          </el-switch>
          <el-button
            type="primary"
            size="small"
            :loading="downloadLoading"
            @click="handleBatchDownloadAndStart"
          >
            下载文件并开始任务
          </el-button>
            <el-input 
             class="w-[200px] !h-[28px] ml-2"
             size="small"
             ref="inputRef"
             @input="changeHandle"
             v-model="inputData"
             placeholder="请在选中此处时进行扫码"
             v-if="!props.allTask"
             @keydown.enter="changeHandle"
             >
            </el-input>
        </div>
      </el-form>
    </div>
    <div class="w-full">
      <div
        v-if="props.allTask"
        class="mb-4 flex items-center absolute left-[54%] sm:left-[58%]"
      >
        <el-switch
          v-model="showWithDeadline"
          active-text="已排产"
          inactive-text="未排产"
          @change="handleDeadlineFilter"
          class="ml-4"
        />
      </div>
      <div
        v-loading="loading"
        v-if="Object.values(filteredGroup).length"
        class="w-full"
      >
        <div
          class="w-full overflow-y-scroll whitespace-nowrap h-[78vh] scroll-container px-2 pb-4"
          v-if="props.allTask"
        >
          <div
            v-if="!loading"
            :key="arrIndex"
            v-for="([machineName, list], arrIndex) in Object.entries(
              filteredGroup
            )"
            class=""
          >
            <div class="text-center font-bold text-2xl mb-2 mt-2">
              {{ machineName }}
            </div>
            <div
              v-if="!props.allTask"
              :key="arrIndex"
              class="grid grid-cols-3 sm:grid-cols-1 gap-x-6 gap-y-2"
            >
              <div
                v-for="(item, index) in list"
                :key="item.taskOrderNo"
                :data-orderno="item.taskOrderNo"
                class="card bg-white flex w-full flex-col rounded-md relative mt-2 whitespace-normal"
                :style="{
                  top: 0,
                  boxShadow: '0px 0px 12px rgba(0, 0, 0, 0.12)'
                }"
              >
                <div class="px-3 flex">
                  <div class="h-[140px] w-full overflow-hidden space-y-2 mt-2">
                    <div class="workshopTask-item">
                      <div class="workshopTask-label">工序</div>
                      <div class="workshopTask-value">
                        {{ item.processName }} [{{ item.workshopName }}]
                      </div>
                    </div>
                    <div class="workshopTask-item">
                      <div class="workshopTask-label">大版</div>
                      <div
                        class="workshopTask-value"
                        v-if="item.typesettingNewVo"
                        style="display: flex; align-items: start; gap: 8px"
                      >
                        <el-image
                          v-if="item.typesettingNewVo.timg"
                          :src="item.typesettingNewVo.timg"
                          class="w-16 h-16 object-cover cursor-pointer flex-shrink-0"
                          :preview-src-list="[item.typesettingNewVo.timg]"
                          :initial-index="0"
                          fit="cover"
                          preview-teleported
                        />
                        <div class="flex-1 min-w-0">
                          <router-link
                            class="text-blue-500 underline block"
                            @click="open = false"
                            :to="{
                              name: 'TypesettingDetail',
                              query: {
                                typesetNo: item.typesettingNewVo.typesetNo
                              }
                            }"
                            >{{ item.typesettingNewVo.typesetNo }}</router-link
                          >
                          <span
                            class="w-[100%] text-gray-600 hover:text-blue-500 hover:underline block cursor-pointer"
                            v-if="
                              item.typesettingNewVo.typesettingNewFileList[0]
                                ?.fileSrcPath
                            "
                            @click="
                              handleFileDownload(
                                item.typesettingNewVo.typesettingNewFileList[0]
                                  .fileSrcPath
                              )
                            "
                          >
                            {{
                              item.typesettingNewVo.typesettingNewFileList[0]
                                .fileSrcPath
                            }}<span class="text-xs text-blue-500 ml-1"
                              >[点击下载]</span
                            >
                          </span>
                          <span v-else>-</span>
                        </div>
                      </div>
                    </div>
                    <div class="workshopTask-item">
                      <div class="workshopTask-label">前后任务</div>
                      <div class="workshopTask-value">
                        <div>
                          前-><span v-if="item.prevTask">{{
                            `${item.prevTask.processName} [${item.prevTask.workshopName}]
                      产出:${item.prevTask.orderExtra.taskOrderRealOutputCount}
                      /${item.prevTask.orderExtra.taskOrderPlanOutputCount}`
                          }}</span>
                          <span v-else> 无</span>
                        </div>
                        <div>
                          后-><span v-if="item.nextTask">{{
                            `${item.nextTask.processName} [${item.nextTask.workshopName}]
                      产出:${item.nextTask.orderExtra.taskOrderRealOutputCount}
                      /${item.nextTask.orderExtra.taskOrderPlanOutputCount}`
                          }}</span>
                          <span v-else> 无</span>
                        </div>
                      </div>
                    </div>
                    <div class="workshopTask-item">
                      <div class="workshopTask-label">实入/预入</div>
                      <div class="workshopTask-value">
                        {{ item.orderExtra.taskOrderRealInputCount }}/{{
                          item.orderExtra.taskOrderPlanInputCount
                        }}
                      </div>
                      <div class="workshopTask-label">实出/预出</div>
                      <div class="workshopTask-value">
                        {{ item.orderExtra.taskOrderRealOutputCount }}/{{
                          item.orderExtra.taskOrderPlanOutputCount
                        }}
                      </div>
                    </div>
                  </div>
                  <div class="flex flex-col space-y-1">
                    <el-button
                      class="w-[80px] mt-2 !rounded-none"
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
                      :type="
                        item.orderExtra.statusCode === 'TASK_WAIT' ||
                        item.orderExtra.statusCode === 'TASK_NOT'
                          ? 'success'
                          : 'primary'
                      "
                      :loading="item.loading"
                      class="w-[80px] h-full !p-0 !ml-0 !rounded-none"
                      @click="taskStart(item)"
                      >{{
                        item.orderExtra.statusCode === 'TASK_WAIT' ||
                        item.orderExtra.statusCode === 'TASK_NOT'
                          ? '开始'
                          : '报工'
                      }}</el-button
                    >
                  </div>
                </div>

                <div
                  :style="{
                    height: GAP + 'px'
                  }"
                  class="cursor-pointer px-3 pb-2 hover:bg-gray-100"
                  @click="
                    () => {
                      if (props.allTask) return
                      const isSame =
                        item.orderExtra.taskWorkDoFirst ===
                        list[0].orderExtra.taskWorkDoFirst
                      if (lock && !isSame) return
                      cardSort(item, list, machineName)
                    }
                  "
                >
                  <div class="workshopTask-item col-span-2 mt-2">
                    <div class="workshopTask-label">工艺</div>
                    <div class="workshopTask-value">
                      <div v-if="item.craftAttrList?.length">
                        <span v-for="i in item.craftAttrList">
                          <span>{{ i.craftVo.craftAttrName ?? '-' }}</span>
                          <span v-if="i.craftVo.craftAttrRemark">
                            备注: {{ i.craftVo.craftAttrRemark ?? '-' }}
                          </span>
                          <span v-for="attr in i.craftVo.erpAttrsList ?? []">
                            {{ attr.flowProductAttrName }}:
                            {{ getAttrValue(attr, mapping2) }}</span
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
                      <div v-else>无</div>
                    </div>
                  </div>
                  <div class="flex justify-between items-end w-full">
                    <div
                      :class="[
                        item.orderExtra.taskWorkDoFirst
                          ? mapping[item.orderExtra.taskWorkDoFirst]?.[0]
                          : 'bg-slate-400'
                      ]"
                      class="text-white rounded-tr rounded-bl text-xl font-bold absolute left-0 bottom-0 w-[40px] h-[40px] flex items-center justify-center"
                    >
                      {{ item.orderExtra.taskWorkDoFirst ?? '-' }}
                    </div>
                    <div class="absolute flex left-12 bottom-1">
                      <div class="flex items-end">
                        <span class="">
                          <span class="text-base">#</span>
                          <span class="text-xl sm:text-xs">
                            {{ item.index }}.
                          </span>
                          <span class="text-sm sm:text-xs font-bold">{{
                            item.taskOrderNo
                          }}</span>
                          <span class="ml-2 text-sm sm:text-xs sm:block sm:ml-0"
                            >交期
                            {{
                              item.orderExtra.taskOrderPlanStartTime
                                ? dayjs(
                                    new Date(
                                      item.orderExtra.taskOrderPlanStartTime
                                    )
                                  ).format('YYYY-MM-DD HH:mm:ss')
                                : '-'
                            }}</span
                          >
                        </span>
                      </div>
                    </div>
                    <div
                      class="absolute right-2 bottom-2 px-3 py-1 text-sm sm:text-xs whitespace-nowrap text-white rounded-full flex items-center"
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
                    :class="mapping[item.orderExtra.taskWorkDoFirst]?.[0]"
                  ></div>
                </div>
              </div>
              <p v-if="queryArray[arrIndex]?.loading">loading...</p>
              <p v-if="queryArray[arrIndex]?.noMore">No more</p>
            </div>
          </div>
        </div>
        <div
          class="w-full overflow-x-scroll whitespace-nowrap h-[78vh] scroll-container"
          v-else
        >
          <div
            v-if="!loading"
            :key="arrIndex"
            v-for="([machineName, list], arrIndex) in Object.entries(
              filteredGroup
            )"
            class="h-[75vh] w-[33%] inline-block"
          >
            <div class="text-center font-bold text-2xl mb-2 mt-2">
              {{ machineName }}
            </div>
            <div
              style="
                height: calc(100% - 40px);
                overflow-y: scroll;
                padding: 0 8px;
              "
              :key="arrIndex"
              class="scroll-container"
      v-infinite-scroll="() => loadMore(arrIndex)"
      infinite-scroll-distance="10"
            infinite-scroll-delay="1000"
            :infinite-scroll-disabled="queryArray[arrIndex]?.disabled"
            :infinite-scroll-immediate="false"
            >
              <div
                v-for="(item, index) in list"
                :key="item.taskOrderNo"
                :data-orderno="item.taskOrderNo"
                class="card bg-white flex w-full flex-col rounded-md relative mt-2 whitespace-normal"
                :style="{
                  top: 0,
                  boxShadow: '0px 0px 12px rgba(0, 0, 0, 0.12)'
                }"
              >
                <div class="px-3 flex">
                  <div class="h-[140px] w-full overflow-hidden space-y-2 mt-2">
                    <div class="workshopTask-item">
                      <div class="workshopTask-label">工序</div>
                      <div class="workshopTask-value">
                        {{ item.processName }} [{{ item.workshopName }}]
                      </div>
                    </div>
                    <div class="workshopTask-item">
                      <div class="workshopTask-label">大版</div>
                      <div
                        class="workshopTask-value"
                        v-if="item.typesettingNewVo"
                        style="display: flex; align-items: start; gap: 8px"
                      >
                        <el-image
                          v-if="item.typesettingNewVo.timg"
                          :src="item.typesettingNewVo.timg"
                          class="w-16 h-16 object-cover cursor-pointer flex-shrink-0"
                          :preview-src-list="[item.typesettingNewVo.timg]"
                          :initial-index="0"
                          fit="cover"
                          preview-teleported
                        />
                        <div class="flex-1 min-w-0">
                          <router-link
                            class="text-blue-500 underline block"
                            @click="open = false"
                            :to="{
                              name: 'TypesettingDetail',
                              query: {
                                typesetNo: item.typesettingNewVo.typesetNo
                              }
                            }"
                            >{{ item.typesettingNewVo.typesetNo }}</router-link
                          >
                          <span
                            class="w-[100%] text-gray-600 hover:text-blue-500 hover:underline block cursor-pointer"
                            v-if="
                              item.typesettingNewVo.typesettingNewFileList[0]
                                ?.fileSrcPath
                            "
                            @click="
                              handleFileDownload(
                                item.typesettingNewVo.typesettingNewFileList[0]
                                  .fileSrcPath
                              )
                            "
                          >
                            {{
                              item.typesettingNewVo.typesettingNewFileList[0]
                                .fileSrcPath
                            }}<span class="text-xs text-blue-500 ml-1"
                              >[点击下载]</span
                            >
                          </span>
                          <span v-else>-</span>
                        </div>
                      </div>
                    </div>
                    <div class="workshopTask-item">
                      <div class="workshopTask-label">前后任务</div>
                      <div class="workshopTask-value">
                        <div>
                          前-><span v-if="item.prevTask">{{
                            `${item.prevTask.processName} [${item.prevTask.workshopName}]
                      产出:${item.prevTask.orderExtra.taskOrderRealOutputCount}
                      /${item.prevTask.orderExtra.taskOrderPlanOutputCount}`
                          }}</span>
                          <span v-else> 无</span>
                        </div>
                        <div>
                          后-><span v-if="item.nextTask">{{
                            `${item.nextTask.processName} [${item.nextTask.workshopName}]
                      产出:${item.nextTask.orderExtra.taskOrderRealOutputCount}
                      /${item.nextTask.orderExtra.taskOrderPlanOutputCount}`
                          }}</span>
                          <span v-else> 无</span>
                        </div>
                      </div>
                    </div>
                    <div class="workshopTask-item">
                      <div class="workshopTask-label">实入/预入</div>
                      <div class="workshopTask-value">
                        {{ item.orderExtra.taskOrderRealInputCount }}/{{
                          item.orderExtra.taskOrderPlanInputCount
                        }}
                      </div>
                      <div class="workshopTask-label">实出/预出</div>
                      <div class="workshopTask-value">
                        {{ item.orderExtra.taskOrderRealOutputCount }}/{{
                          item.orderExtra.taskOrderPlanOutputCount
                        }}
                      </div>
                    </div>
                  </div>
                  <div class="flex flex-col space-y-1">
                    <el-button
                      class="w-[80px] mt-2 !rounded-none"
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
                      :type="
                        item.orderExtra.statusCode === 'TASK_WAIT' ||
                        item.orderExtra.statusCode === 'TASK_NOT'
                          ? 'success'
                          : 'primary'
                      "
                      :loading="item.loading"
                      class="w-[80px] h-full !p-0 !ml-0 !rounded-none"
                      @click="taskStart(item)"
                      >{{
                        item.orderExtra.statusCode === 'TASK_WAIT' ||
                        item.orderExtra.statusCode === 'TASK_NOT'
                          ? '开始'
                          : '报工'
                      }}</el-button
                    >
                  </div>
                </div>

                <div
                  :style="{
                    height: GAP + 'px'
                  }"
                  class="cursor-pointer px-3 pb-2 hover:bg-gray-100"
                  @click="
                    () => {
                      if (props.allTask) return
                      const isSame =
                        item.orderExtra.taskWorkDoFirst ===
                        list[0].orderExtra.taskWorkDoFirst
                      if (lock && !isSame) return
                      cardSort(item, list, machineName)
                    }
                  "
                >
                  <div class="workshopTask-item col-span-2 mt-2">
                    <div class="workshopTask-label">工艺</div>
                    <div class="workshopTask-value">
                      <div v-if="item.craftAttrList?.length">
                        <span v-for="i in item.craftAttrList">
                          <span>{{ i.craftVo.craftAttrName ?? '-' }}</span>
                          <span v-if="i.craftVo.craftAttrRemark">
                            备注: {{ i.craftVo.craftAttrRemark ?? '-' }}
                          </span>
                          <span v-for="attr in i.craftVo.erpAttrsList ?? []">
                            {{ attr.flowProductAttrName }}:
                            {{ getAttrValue(attr, mapping2) }}</span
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
                      <div v-else>无</div>
                    </div>
                  </div>
                  <div class="flex justify-between items-end w-full">
                    <div
                      :class="[
                        item.orderExtra.taskWorkDoFirst
                          ? mapping[item.orderExtra.taskWorkDoFirst]?.[0]
                          : 'bg-slate-400'
                      ]"
                      class="text-white rounded-tr rounded-bl text-xl font-bold absolute left-0 bottom-0 w-[40px] h-[40px] flex items-center justify-center"
                    >
                      {{ item.orderExtra.taskWorkDoFirst ?? '-' }}
                    </div>
                    <div class="absolute flex left-12 bottom-1">
                      <div class="flex items-end">
                        <span class="">
                          <span class="text-base">#</span>
                          <span class="text-xl sm:text-xs">
                            {{ item.index }}.
                          </span>
                          <span class="text-sm sm:text-xs font-bold">{{
                            item.taskOrderNo
                          }}</span>
                          <span class="ml-2 text-sm sm:text-xs sm:block sm:ml-0"
                            >交期
                            {{
                              item.orderExtra.taskOrderPlanStartTime
                                ? dayjs(
                                    new Date(
                                      item.orderExtra.taskOrderPlanStartTime
                                    )
                                  ).format('YYYY-MM-DD HH:mm:ss')
                                : '-'
                            }}</span
                          >
                        </span>
                      </div>
                    </div>
                    <div
                      class="absolute right-2 bottom-2 px-3 py-1 text-sm sm:text-xs whitespace-nowrap text-white rounded-full flex items-center"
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
                    :class="mapping[item.orderExtra.taskWorkDoFirst]?.[0]"
                  ></div>
                </div>
              </div>
              <p v-if="queryArray[arrIndex]?.loading" class="text-center text-[20px]">加载中</p>
              <p v-if="queryArray[arrIndex]?.noMore">No more</p>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="h-[50vh] flex items-center justify-center">
        <el-empty></el-empty>
      </div>
    </div>
    <template #footer="{ layouts }">
      <el-button
        class="w-full"
        type="info"
        @click="notFoundTask"
        v-if="!props.allTask"
        :loading="loading"
        >未找到任务</el-button
      >
      <component :is="layouts.CancelButton" />
      <component :is="layouts.ConfirmButton" />
    </template>
  </qy-dialog>
</template>
<script setup lang="jsx" name="WorkshopTask">
import { RequestAPI, TaskAPI } from '@/api/__generated__'
import { useConfig } from '@/hooks'
import {
  useCol,
  useCreateInstance,
  useFormItem,
  usePermission
} from '@qiyin/hooks'
import { getAttrValue } from '@qiyin/utils'
import { useBreakpoints } from '@vueuse/core'
import to from 'await-to-js'
import clsx from 'clsx'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import { groupBy, debounce } from 'lodash-es'
import { computed, nextTick, reactive, watch } from 'vue'
import { useRouter } from 'vue-router'
import qyDialog from '@qiyin/components/qyDialog'
import Tasking from './tasking/index.vue'
import WorkshopTask from './index.vue'
import useFileStore from '@/store/modules/file'
const queryArray = ref([])
const inputRef = ref(null)
const inputData = ref(null)
const loadMore = async (index) => {
  if (props.allTask) return
  queryArray.value[index].loading = true
  queryArray.value[index].disabled = true
  await getMoreData(index)
}
const props = defineProps({
  tasks: {
    type: Array,
    default: () => []
  },
  allTask: {
    type: Boolean,
    default: false
  }
})
const open = defineModel({ default: false })
const { mapping: mapping2, getConfig } = useConfig(2)
const createInstance = useCreateInstance()
const emit = defineEmits(['close'])
const { hasPermission } = usePermission(['task:user:lock'])
const loading = ref(false)

const GAP = 120

const lock = ref(hasPermission ? false : true)
const group = ref({
  所有任务: props.tasks
})
const router = useRouter()
const machineList = ref([])
const machines = computed(() => {
  return (
    Object.keys(machineList.value)?.map((i) => ({
      label: i,
      value: machineList.value?.[i][0]?.machineCode
    })) ?? []
  )
})
const workshops = ref([])
const applyFilter = ref(false)

const breakpoints = useBreakpoints({
  tablet: 640,
  laptop: 1024,
  desktop: 1280
})
const query = reactive({
  page: 1,
  pageSize: 5
})

const { formItems, reset, getFormProps, modelForm } = useFormItem(
  computed(() => {
    return [
      {
        label: '车间',
        key: 'workshopCode',
        type: 'select',
        options: workshops.value.map((i) => ({
          label: i.factoryWorkshopName,
          value: i.factoryWorkshopCode
        })),
        props: {
          onChange() {
            modelForm.machineCode = ''
            handleQuery(true)
          }
        }
      },
      {
        label: '机器',
        key: 'machineCode',
        type: 'select',
        props: {
          clearable: true,
          onChange() {
            handleQuery()
          }
        },
        options: machines.value
      },
      {
        label: '状态',
        key: 'statusCode',
        type: 'select',
        value: [],
        props: {
          clearable: true,
          multiple: true,
          onChange() {
            handleQuery()
          }
        },
        options: [
          {
            label: '等待物料',
            value: '22'
          },
          {
            label: '待开始',
            value: '23'
          },
          {
            label: '生产中',
            value: '24'
          },
          {
            label: '部分产出',
            value: '25'
          }
        ]
      },
      {
        label: '时间',
        key: 'taskOrderPlanStartTime',
        type: 'date',
        props: {
          onChange() {
            handleQuery()
          }
        }
      }
    ]
  })
)

const mapping = {
  1: ['bg-red-400', 'from-red-200'],
  2: ['bg-orange-400', 'from-orange-200'],
  3: ['bg-blue-400', 'from-blue-200'],
  4: ['bg-green-400', 'from-green-200'],
  5: ['bg-green-400', 'from-green-200'],
  6: ['bg-green-400', 'from-green-200']
}

const fileStore = useFileStore()

const showWithDeadline = ref(true)
const filteredGroup = computed(() => {
  if (!props.allTask) return group.value

  return Object.fromEntries(
    Object.entries(group.value).map(([key, tasks]) => {
      const filteredTasks = tasks.filter((task) => {
        const hasDeadline = !!task.orderExtra?.taskOrderPlanStartTime
        return showWithDeadline.value ? hasDeadline : !hasDeadline
      })
      return [key, filteredTasks]
    })
  )
})

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

async function taskStart(item) {
  item.loading = true
  if (item.orderExtra.statusCode === 'TASK_WAIT') {
    const [err, res] = await to(
      TaskAPI.firstStart({
        taskOrderNo: item.taskOrderNo
      })
    )
    if (!err) {
      ElMessage.success('任务成功开始')
      handleQuery()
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
          onSuccess={() => {
            destroy()
            handleQuery()
          }}
        />
      </qyDialog>
    )
  }
  item.loading = false
}

async function cardSort(item, list, machineName) {
  return
  const duration = 200
  const wrapperEl = document.querySelector(`.card-group-${machineName}`)

  // 清除所有已有的动画
  list.forEach((item) => {
    // const card = wrapperEl.querySelector(
    //   `.card[data-orderno=${item.taskOrderNo}]`
    // )
    // if (card) {
    //   const animations = card.getAnimations()
    //   animations.forEach((animation) => animation.cancel())
    //   card.style.transform = 'none'
    // }
  })

  let firstCard = wrapperEl.querySelector(`.card:nth-child(1)`)

  if (!item) return sortCard()

  const currentCard = wrapperEl.querySelector(
    `.card[data-orderno=${item.taskOrderNo}]`
  )

  while (true) {
    if (currentCard === firstCard) break
    list.push(...list.splice(0, 1))
    await nextTick()
    sortCard()
    await sleep(duration)
    firstCard = wrapperEl.querySelector(`.card:nth-child(1)`)
  }

  function sortCard() {
    list.forEach((item, index) => {
      const targetCard = wrapperEl.querySelector(
        `.card[data-orderno=${item.taskOrderNo}]`
      )
      if (targetCard) {
        // 使用 Web Animations API 的 commitStyles 方法
        const animation = targetCard.animate(
          [
            {
              transform: `translate(0, ${index * GAP}px) scale(${
                1 - index / GAP
              }, ${1 - index / GAP})`
            }
          ],
          {
            duration,
            fill: 'forwards'
          }
        )
        animation.onfinish = () => {
          animation.commitStyles()
          animation.cancel()
        }
      }
    })
  }
}

async function notFoundTask() {
  loading.value = true
  const [err, res] = await to(
    TaskAPI.getOtherTaskByWorkshop({
      ...modelForm
    })
  )

  if (!err) {
    createInstance((destroy) => {
      return <WorkshopTask modelValue={true} tasks={res.data} allTask />
    })
    open.value = false
  }
  loading.value = false
}
const changeHandle = debounce( async () => {
  if(!inputData.value) return
  inputData.value = inputData.value.substring(inputData.value.lastIndexOf('/') + 1);
  if(inputData.value.lastIndexOf('/') != -1) return
  let [err, res] = await to(
    TaskAPI.getTaskOrderNo({
      orderNo: inputData.value
    })
  )
  if(!err) {
    const { destroy } = createInstance(
      <qyDialog
        title={`任务报工-${res.data}`}
        width={720}
        showFullscreen
        model-value={true}
        layout={false}
        onCancel={() => destroy()}
      >
        <Tasking
          taskOrderNo={res.data}
          onSuccess={() => {
            destroy()
            handleQuery()
          }}
        />
      </qyDialog>
    )
  }
}, 800)

async function handleFileDownload(filePath) {
  try {
    const url = await fileStore.readFile(
      {
        Region: 'ap-nanjing',
        Bucket: 'typeset-1324665643',
        Key: filePath
      },
      true
    )
    window.open(url)
  } catch (error) {
    ElMessage.error('文件下载失败')
  }
}
async function getMoreData(index) {
  queryArray.value[index].page++
  let err, res
  ;[err, res] = await to(
    TaskAPI.getTaskByUseWorkshopV2({
      ...(applyFilter.value
        ? {
            ...modelForm,
            page: queryArray.value[index].page,
            pageSize: queryArray.value[index].pageSize,
            machineCode: queryArray.value[index].machineCode,
            workshopCode: modelForm.workshopCode
          }
        : {
            ...query,
            machineCode: queryArray.value[index].machineCode,
            page: queryArray.value[index].page,
            workshopCode: modelForm.workshopCode,
            pageSize: queryArray.value[index].pageSize
          })
    })
  )
  if (!err) {
    //  将数据 拼接 进去
    let dataList = res.data.records
    group.value = Object.fromEntries(
      Object.entries(group.value).map((item, gIndex) => {
        if (gIndex == index) item[1] = [...item[1], ...dataList]
        return item
      })
    )
    if(!dataList.length) {
      queryArray.value[index].page--
    }
  } else {
    queryArray.value[index].page--
  }
  queryArray.value[index].loading = false
  queryArray.value[index].disabled = false
}
// 添加下载loading状态
const downloadLoading = ref(false)

// 批量下载文件并开始任务
async function handleBatchDownloadAndStart() {
  try {
    downloadLoading.value = true

    // 获取所有待开始的任务
    const allTasks = Object.values(group.value).flat()
    const waitingTasks = allTasks.filter(
      (task) =>
        task.orderExtra.statusCode === 'TASK_WAIT' ||
        task.orderExtra.statusCode === 'TASK_NOT'
    )

    // 下载文件
    const filePromises = waitingTasks
      .filter(
        (task) =>
          task.typesettingNewVo?.typesettingNewFileList?.[0]?.fileSrcPath
      )
      .map(async (task) => {
        const filePath =
          task.typesettingNewVo.typesettingNewFileList[0].fileSrcPath
        try {
          const url = await fileStore.readFile(
            {
              Region: 'ap-nanjing',
              Bucket: 'typeset-1324665643',
              Key: filePath
            },
            true
          )
          window.open(url)
        } catch (error) {
          ElMessage.warning(`文件 ${filePath} 下载失败`)
          throw error
        }
      })

    await Promise.all(filePromises)

    // 开始所有等待状态的任务
    const startPromises = waitingTasks.map(async (task) => {
      try {
        await TaskAPI.firstStart({
          taskOrderNo: task.taskOrderNo
        })
      } catch (error) {
        ElMessage.warning(`任务 ${task.taskOrderNo} 启动失败`)
        throw error
      }
    })

    await Promise.all(startPromises)

    ElMessage.success('所有文件下载完成且任务已启动')
    handleQuery()
  } catch (error) {
    ElMessage.error('操作失败，请重试')
  } finally {
    downloadLoading.value = false
  }
}

init()
async function handleQuery(isFirst) {
  loading.value = true
  let err, res
  ;[err, res] = await to(
    TaskAPI.getTaskByUseWorkshopV2({
      ...(applyFilter.value
        ? {
            ...modelForm,
            ...query
          }
        : {
            ...query
          })
    })
  )
  if (!err) {
    group.value = Object.fromEntries(
      Object.entries(groupBy(res.data.records, (i) => i.machineName)).map(
        ([machineName, list]) => {
          list.forEach((i, index) => (i.index = index + 1))
          return [machineName, list]
        }
      )
    )
    if (breakpoints.smaller('tablet').value) {
      modelForm.machineName = Object.keys(group.value)?.[0] ?? null
      group.value = Object.fromEntries(
        Object.entries(groupBy(res.data.records, (i) => i?.machineName))
          .filter((i) => i[0] === modelForm.machineName)
          .map(([machineName, list]) => {
            list.forEach((i, index) => {
              i.index = index + 1
            })
            return [machineName, list]
          })
      )
    }
    if (isFirst) {
      machineList.value = group.value
    }
    queryArray.value = Object.entries(group.value).map(
      ([machineName, list]) => {
        return {
          machineCode: list[0].machineCode,
          page: query.page,
          pageSize: query.pageSize,
          loading: false,
          disabled: false,
          noMore: false
        }
      }
    )
    // 进行动画
    // setTimeout(() => {
    //   Object.entries(group.value).forEach(([machineName, list]) => {
    //     cardSort(null, list, machineName)
    //   })
    // })
  }
  loading.value = false
}
async function init() {
  await getConfig()
  if (props.allTask) return
  const [err, res] = await to(RequestAPI.getUseWorkshop())
  if (!err) {
    workshops.value = res.data
    modelForm.workshopCode = res.data[0]?.factoryWorkshopCode ?? null
    handleFilter()
  }
  inputRef.value.focus()
}

function handleFilter() {
  applyFilter.value = true
  handleQuery(true)
}

function resetQuery() {
  inputData.value = ''
  reset()
  applyFilter.value = false
  init()
}

function handleDeadlineFilter() {
  // 切换时重新过滤数据，无需额外处理因为使用了计算属性
}
</script>
<style lang="scss" scoped>
.workshopTask-item {
  @apply flex text-sm items-start;

  .workshopTask-label {
    @apply font-bold text-gray-600 whitespace-nowrap;
  }

  .workshopTask-value {
    @apply ml-1;
  }
}
.scroll-container {
  /* 滚动条样式 */
  &::-webkit-scrollbar {
    width: 8px;
    height: 10px;
    background: rgb(231, 238, 255);
  }

  &::-webkit-scrollbar-track {
    background: rgb(231, 238, 255);
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #888;
    border-radius: 4px;
    &:hover {
      // background:rgb(231, 238, 255);
      cursor: pointer;
    }
    background: rgba(121, 187, 255, 0.3);
  }
}
.card-container-scroll {
  /* 滚动条样式 */
  &::-webkit-scrollbar {
    width: 8px;
    height: 6px;
    background: rgb(231, 238, 255);
  }

  &::-webkit-scrollbar-track {
    background: rgb(231, 238, 255);
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #888;
    border-radius: 4px;
    &:hover {
      // background:rgb(231, 238, 255);
      cursor: pointer;
    }
    background: rgba(121, 187, 255, 0.3);
  }
}
</style>

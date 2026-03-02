<!--
 * 快递打印组件
 * 支持菜鸟、拼多多等多平台打印
 * @copyright (c)2019
 * @author AndyLau <373804860@qq.com>
 * @package com.diansan.omni-channel
 * @version V1.0.1
 * @date 2019/6/25
 * -->
<template>
  <div
    class="print-container bg-white rounded-lg shadow-sm border border-gray-200 p-0"
  >
    <!-- 操作按钮区域 -->
    <div class="bg-gray-50 rounded-lg p-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-2">
          <svg
            class="w-5 h-5 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M13 10V3L4 14h7v7l9-11h-7z"
            ></path>
          </svg>
          <span class="text-sm font-medium text-gray-700">打印操作</span>
        </div>
        <div class="flex space-x-3 ml-4">
          <el-button
            @click="getPrinters"
            :loading="isLoadingPrinters"
            class="flex items-center space-x-2"
          >
            <svg
              class="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
              ></path>
            </svg>
            <span>获取打印机</span>
          </el-button>
          <el-button
            type="primary"
            @click="print"
            :loading="createBtnLoading"
            class="flex items-center space-x-2"
          >
            <svg
              class="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
              ></path>
            </svg>
            <span>开始打印</span>
          </el-button>
        </div>
      </div>
    </div>

    <!-- 状态显示区域 -->
    <div v-if="statusMessage" class="mt-4">
      <div
        :class="[
          'p-3 rounded-lg text-sm',
          statusType === 'success'
            ? 'bg-green-50 text-green-700 border border-green-200'
            : statusType === 'error'
            ? 'bg-red-50 text-red-700 border border-red-200'
            : 'bg-blue-50 text-blue-700 border border-blue-200'
        ]"
      >
        <div class="flex items-center">
          <svg
            v-if="statusType === 'success'"
            class="w-4 h-4 mr-2"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fill-rule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clip-rule="evenodd"
            ></path>
          </svg>
          <svg
            v-else-if="statusType === 'error'"
            class="w-4 h-4 mr-2"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fill-rule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clip-rule="evenodd"
            ></path>
          </svg>
          <svg
            v-else
            class="w-4 h-4 mr-2"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fill-rule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
              clip-rule="evenodd"
            ></path>
          </svg>
          {{ statusMessage }}
        </div>
      </div>
    </div>
  </div>
  <qy-dialog
    :z-index="4000"
    v-model="createProgressDialog"
    v-if="createProgressDialog"
    title="打单进度"
    width="500px"
    :layout="false"
    @close="resetProgress"
  >
    <el-progress
      :text-inside="true"
      :stroke-width="26"
      :percentage="createProgress"
    ></el-progress>
    <div class="text-center text-base mt-4">
      {{ createProgressInfo }}
    </div>
    <div class="mt-4">
      <el-alert
        class="mb-1"
        v-for="error in createError"
        type="error"
        :closable="false"
      >
        {{ error }}
      </el-alert>
    </div>
  </qy-dialog>
</template>
<script setup lang="jsx">
import WebSocketCls from '@qiyin/lib/websocket'
import testData from './testData'
import { uniqueId } from 'lodash-es'
import { useWebSocket } from '@vueuse/core'
import { CainiaoPrint, PinduoduoPrint } from './module'
import { useCreateInstance } from '@qiyin/hooks'
import to from 'await-to-js'
import { DeliveryAPI } from '@/api/__generated__'
import { ElMessage } from 'element-plus'

const props = defineProps({
  selection: Array
})

defineExpose({
  print
})

const createInstance = useCreateInstance()

// 响应式状态
const isLoadingPrinters = ref(false)
const statusMessage = ref('')
const statusType = ref('info') // 'success', 'error', 'info'

const createProgressDialog = ref(false)
const createProgressInfo = ref('大单中')
const createProgress = ref(0)
const createError = ref([])
const createBtnLoading = ref(false)

// 获取打印机列表
async function checkPrinter(printPlugin) {
  if (printPlugin.printer) return
  try {
    await printPlugin.getPrinters()
  } catch (error) {
    console.error('获取打印机列表失败:', error)
  }
}

// 执行打印
async function print() {
  if (createBtnLoading.value) return
  const cainiaoPrinter = new CainiaoPrint()
  const pddPrinter = new PinduoduoPrint()
  if (!cainiaoPrinter.printer) return checkPrinter(cainiaoPrinter)
  if (!pddPrinter.printer) return getPrinters(pddPrinter)

  createProgressDialog.value = true
  const orders = props.selection
  let p = 0
  const next = () => (createProgress.value = ((++p / orders.length) * 100).toFixed(2))
  for (const order of orders) {
    const printPlugin = order.platForm === 'TB' ? cainiaoPrinter : pddPrinter
    const [err1, res1] = await to(
      DeliveryAPI.getWaybillPrintData([order.trackingNo])
    )
    if (err1) {
      createBtnLoading.value = false
      createError.value.push(`${order.refOid}获取打印数据失败`)
      next()
      continue
    }

    const [err2, res2] = await to(
      printPlugin.print(res1.data, order.templateUrl)
    )
    if (err2) {
      createBtnLoading.value = false
      createError.value.push(`${order.refOid}打印失败: ${err2.message}`)
      next()
      continue
    }
    next()
  }
}

function resetProgress() {
  createProgressDialog.value = false
  createError.value = []
  createProgressInfo.value = ''
  createProgress.value = 0
}
</script>

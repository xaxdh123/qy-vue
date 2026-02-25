<template>
  <div>
    <div
      class="border border-solid border-gray-100 rounded pt-2 pb-4 px-4 m-2 bg-gray-50 shadow"
    >
      <div class="mb-4 flex justify-center">
        <span class="text-sm font-bold text-gray-800 px-4 py-1 rounded-sm"
          >排单号：{{ arrangeOrder.normalArrangeNo }}</span
        >
        <router-link
          class="text-sm text-blue-500 mt-1 underline"
          :to="{
            name: 'TaskOrderAppend',
            query: {
              arrangeOrder: arrangeOrder.normalArrangeNo
            }
          }"
          >创建任务单</router-link
        >
      </div>
      <Form
        class="mt-2"
        ref="formRef"
        :order-normal-view="arrangeOrder"
        :widgets="arrangeOrder.prodList"
        :types="props.types"
        @set-form="(val) => (form = val)"
      ></Form>
      <TaskOrder
        ref="taskOrderRef"
        :widgets="arrangeOrder.prodList"
        :tasks="arrangeOrder.taskOrderVoList"
        :form="form"
        :types="props.types"
        :source-need-count="form.normalArrangePlanOutputCount"
        :task-order="form.orderNo"
        :process-type="form.type"
        :machine-type="form.machineType"
        :typesettings="typesets"
      />
    </div>
  </div>
</template>
<script setup lang="jsx">
import { groupBy, sum } from 'lodash-es'
import { useRoute } from 'vue-router'
import Form from './form'
import TaskOrder from './task'

const props = defineProps({
  arrangeOrder: {
    type: Object,
    default: () => ({})
  },
  types: {
    type: Array,
    default: () => []
  }
})
defineExpose({
  getParams() {
    return {
      form: form.value,
      tasks: taskOrderRef.value.getState().tasks
    }
  },
  getSelectionRows() {
    return taskOrderRef.value.getSelectionRows()
  }
})

const arrangeOrders = ref([])
const typesets = ref([])
const form = ref({})
const materials = ref([])
const taskOrderRef = ref()
const formRef = ref()
</script>

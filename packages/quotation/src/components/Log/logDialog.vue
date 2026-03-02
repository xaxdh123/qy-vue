<template>
  <div>
    <!-- 操作日志详细 -->
    <el-dialog
      v-model="props.open"
      title="操作日志详细"
      width="1690px"
      destroy-on-close
      draggable
      append-to-body
      @closed="handleClosed"
      z-index="2000"
    >
      <el-form :model="form" label-width="100px">
        <el-row>
          <el-col :span="8">
            <el-form-item label="操作模块：">
              {{ form.mainTableName }}
            </el-form-item>
            <el-form-item label="操作人信息：">
              {{ form.operName }}
            </el-form-item>
            <el-form-item label="其他表信息：">
              {{ form.otherTableName }}
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="请求地址：">
              {{ form.requestUrl }}
            </el-form-item>
            <el-form-item label="操作类型：">
              {{ form.operateAction }}
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="操作时间：">
              {{ parseTime(form.operateTime) }}
            </el-form-item>
            <el-form-item label="主表信息：">
              {{ form.mainTableName }}
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="logList.length">
            <table height="100%" border="1" cellspacing="0" style="width: 100%">
              <tr>
                <th>日志编号</th>
                <th>时间</th>
                <th>操作类型</th>
                <th :colspan="maxColSpan">修改之前</th>
                <th :colspan="maxColSpan">修改之后</th>
              </tr>
              <tbody class="text-xs text-center">
                <tr v-for="(value, key) in list" :id="key">
                  <td>
                    {{ value['binLogId'] }}
                  </td>
                  <td>
                    {{ parseTime(value['createTime']) }}
                  </td>
                  <td>
                    {{ value['sqlAction'] }}
                  </td>
                  <td
                    v-for="(item, index) in getLog(
                      value.binLogId
                    ).afterList.split(',')"
                    :colspan="getColSpan(value.binLogId, index)"
                    class="text-green-600"
                  >
                    <div>
                      <div class="lin2 text-green-600" style="height: 20px">
                        {{ ++index }}
                      </div>
                      <div
                        style="height: 20px; margin-top: 5px"
                        :class="
                          getData(value.binLogId, index, 'before') !==
                          getData(value.binLogId, index, 'after')
                            ? 'text-danger'
                            : 'text-success'
                        "
                      >
                        {{ getData(value.binLogId, index, 'before') }}
                      </div>
                    </div>
                  </td>
                  <td
                    v-for="(item, index) in getLog(
                      value.binLogId
                    ).afterList.split(',')"
                    :colspan="getColSpan(value.binLogId, index)"
                  >
                    <div class="align-middle">
                      <div
                        class="lin2 text-green-600 align-middle"
                        style="height: 20px"
                      >
                        {{ ++index }}
                      </div>
                      <div
                        style="height: 20px; margin-top: 5px"
                        :class="
                          getData(value.binLogId, index, 'before') !==
                          getData(value.binLogId, index, 'after')
                            ? 'text-danger'
                            : 'text-success'
                        "
                      >
                        {{ getData(value.binLogId, index, 'after') }}
                      </div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleClosed"> 关 闭 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script setup>
import GetRoutersAPI from '@/api/__generated__/GetRouters'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  detail: {
    type: Object,
    default: null
  }
})
const logList = ref([])
const form = props.detail ? ref(props.detail) : ref({})

/** 详细按钮操作 */
async function init() {
  open.value = true
  const res = await GetRoutersAPI.getBingLogDetails(form.value)
  logList.value = res
}

const list = computed(() => {
  const ret = []
  for (const item of logList.value) {
    for (const log of item.zbinLogRecordList) {
      ret.push({
        ...item,
        log
      })
    }
  }
  return ret
})

const maxColSpan = computed(() => {
  return Math.max(...list.value.map((log) => log.afterList.split(',').length))
})

function getLog(id) {
  return list.value.find((i) => i.binLogId === id)
}

function getData(id, index, status) {
  const log = getLog(id)
  if (!log) return ''
  if (status === 'before') {
    if (!log.log.beforeData) return ''
    return log.log.beforeData.split(',')[index] || ' '
  } else {
    if (!log.log.afterData) return ''
    return log.log.afterData.split(',')[index] || ''
  }
}

function createArray(length, totalSum) {
  const average = Math.floor(totalSum / length)
  const remainder = totalSum % length

  const result = Array(length).fill(average)

  for (let i = 0; i < remainder; i++) {
    result[i]++
  }

  result.reverse()

  return result
}

function getColSpan(id, index) {
  if (!maxColSpan.value) return 0
  const log = getLog(id)
  const colSpanList = createArray(
    log.afterList.split(',').length,
    maxColSpan.value
  )

  return colSpanList[index]
}

const emit = defineEmits(['close'])

function handleClosed() {
  emit('close')
}

init()
</script>
<style>
.lin2 {
  border-bottom: 2px black solid;
}
</style>

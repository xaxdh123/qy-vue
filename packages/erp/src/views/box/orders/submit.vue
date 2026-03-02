<template>
  <qy-dialog
    :model-value="props.open"
    width="1200px"
    title="提交生产"
    @opened="init"
    :layout="[]"
    @cancel="emit('close')"
    @confirm="submit"
  >
    <div>
      <el-alert show-icon class="text-center"
        >确认提交以下订单到生产系统？</el-alert
      >
      <div>
        <div class="my-4">
          <qy-table
            :data="orders"
            border
            tooltip-effect="dark"
            row-key="flowProduceNo"
          >
            <el-table-column label="生产大单号" prop="flowProduceNo">
              <template #default="{ row }">
                <router-link
                  :to="{
                    name: ROUTE_NAME_ENUM.PRODUCE_ORDER_EDIT,
                    query: { produceFlowId: row.produceFlowId }
                  }"
                  target="_blank"
                  class="text-primary underline"
                >
                  {{ row.flowProduceNo }}
                </router-link>
              </template>
            </el-table-column>
            <el-table-column label="类型" prop="flowMarkList">
              <template #default="{ row }">
                <!-- {{flagsFixed.find(i=>i.globalKey == row.flowMarkList)?.globalValue??"-"
                }} -->
                {{ row.type }}
              </template>
            </el-table-column>
            <el-table-column label="状态" prop="status" width="300">
              <template #default="{ row }">
                <div>
                  <el-tag
                    :type="
                      row.status === -1
                        ? 'info'
                        : row.status === 0
                          ? 'danger'
                          : 'success'
                    "
                  >
                    {{
                      row.status === -1
                        ? '待开始'
                        : row.status === 0
                          ? `失败 ${row.err_msg}`
                          : '成功'
                    }}
                  </el-tag>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="点三跟单人" prop="thirdUserNick">
              <template #default="{ row }">
                {{
                  row.thirdUserNick !== '' ? (row.Name ? row.Name : '无') : '无'
                }}
              </template>
            </el-table-column>
            <el-table-column label="实际跟单人" prop="thirdUserName">
              <template #default="{ row }">
                <!-- {{ row.thirdUserName }} -->
                <SelectStaffInput
                  @add="
                    (data) => {
                      curIndex = row.flowProduceNo
                      handleAdd([data])
                    }
                  "
                  isAutoOption
                  placeholder="请选择实际跟单人"
                  :defaultValue="row.user"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" prop="flowProduceNo" width="200px">
              <template #default="{ row, $index }">
                <el-button
                  type="primary"
                  size="small"
                  @click="
                    () => {
                      curIndex = row.flowProduceNo
                      dialogOpen = true
                    }
                  "
                >
                  选择用户
                </el-button>
                <el-button
                  v-if="$index !== 0 && orders[$index - 1].user"
                  type="success"
                  size="small"
                  @click="lastSame($index - 1, $index)"
                >
                  同上
                </el-button>
                <el-button
                  v-if="row.status === 0"
                  :loading="row?.btnLoadingAgain"
                  type="danger"
                  size="small"
                  @click="submitAgain(row)"
                >
                  再次提交
                </el-button>
              </template>
            </el-table-column>
          </qy-table>
        </div>
        <div class="border border-solid border-gray-300 p-2 min-h-[150px]">
          <el-tag
            @close="() => handleTagClose(flag)"
            closable
            class="mr-2"
            v-for="flag in selectFlags"
            :key="flag.globalKey"
          >
            {{ flag.globalValue }}</el-tag
          >
          <el-button v-if="!addFlag" @click="addTag" size="small"
            >添加标记</el-button
          >
          <el-select
            v-show="addFlag"
            ref="selectRef"
            size="small"
            popper-append-to-body="false"
            popper-class="tagClass"
            @change="handleChange"
            @blur="
              () => {
                selectRef.blur()
                dropdown = false
              }
            "
            :automatic-dropdown="dropdown"
          >
            <el-option
              v-for="flag in flags"
              :key="flag.MARK_T"
              :label="flag.globalValue"
              :value="flag.globalKey"
              :disabled="selectFlags.includes(flag)"
            ></el-option>
          </el-select>
        </div>
      </div>
      <select-staff
        v-if="dialogOpen"
        :open="dialogOpen"
        single
        @close="dialogOpen = false"
        @add="
          (data) => {
            handleAdd(data)
          }
        "
      />
    </div>
    <template #footer>
      <div class="w-full text-right">
        <el-button
          @click="
            () => {
              emit('close')
            }
          "
        >
          取消
        </el-button>
        <el-button
          v-if="submitLoading"
          :loading="btnLoading"
          type="primary"
          @click="submit"
        >
          提交
        </el-button>
      </div>
    </template>
  </qy-dialog>
</template>
<script setup lang="jsx">
import { ref, watch, reactive } from 'vue'
import { FlowAPI, GlobalAPI } from '@api/index'
import to from 'await-to-js'
import { useFormItem } from '@/hooks'
// import selectStaff from '@/components/SelectStaff/index'
import selectStaff from '@qiyin/components/SelectStaff'
import { ElInput, ElMessage } from 'element-plus'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import qyDialog from '@qiyin/components/qyDialog'
import SelectStaffInput from '@/components/SelectStaff/input'

const emit = defineEmits(['close', 'success'])
const props = defineProps({
  orders: Array,
  open: Boolean
})

const orders = ref(
  props.orders.map((i) => ({
    ...i,
    status: -1
  }))
)

const submitLoading = ref(true)
const selectRef = ref(null)

const curIndex = ref()
const dialogOpen = ref(false)

const dropdown = ref(true)
const addFlag = ref(false)
const flags = ref([])

const flagsFixed = ref([])
const selectFlags = ref([])

const btnLoading = ref(false)

function handleChange(val) {
  // 先隐藏下拉列表 再关闭选择框
  selectRef.value.blur()
  setTimeout(() => {
    addFlag.value = false
    dropdown.value = false
    selectFlags.value.push(flags.value.find((i) => i.globalKey === val))
  }, 150)
}

// 添加标记
function addTag() {
  addFlag.value = true
  // 首次点击添加
  dropdown.value = true
  selectRef.value.focus()
}

function lastSame(last, index) {
  orders.value[index].user = orders.value[last].user
}

function getLabel(val, index) {
  return flagsFixed.value[index]?.find((i) => i.globalKey === val)?.globalValue ?? '-'
}

async function init() {
  const res = await GlobalAPI.getConfig({ num: 12 })
  flags.value = res.data

  const res2 = await GlobalAPI.getConfig({ num: 4 })
  // flagsFixed.value = res2.data
  flagsFixed.value.push(res2.data)
  const res3 = await GlobalAPI.getConfig({ num: 29 })
  flagsFixed.value.push(res3.data)

  const data = await FlowAPI.getUserIdByWwName(
    orders.value.map((val) => val.thirdUserNick)
  )
  // 缓存跟单员名称
  orders.value.map(async (val, index) => {
    orders.value[index].Name = val.thirdUserNick
    orders.value[index].type = val.flowMarkList
      ? val.flowMarkList
          .split(',')
          .map((val, index) => {
            return getLabel(val, index)
          })
          .join(',')
      : '-'
  })

  for (const item in data.data) {
    if (data.data[item]) {
      const curIndex = orders.value.findIndex(
        (val) => val.thirdUserNick === item
      )
      if (curIndex > -1) {
        orders.value[curIndex].thirdUserNick = data.data[item].id
        orders.value[curIndex].thirdUserName = data.data[item].name
      }
    }
  }
}

function handleAdd([data]) {
  orders.value.forEach((item) => {
    if (item.flowProduceNo === curIndex.value) {
      item.user = data
    }
  })

  dialogOpen.value = false
}
function handleTagClose(flag) {
  selectFlags.value = selectFlags.value.filter((i) => i !== flag)
}

async function submit() {
  let tag = false
  btnLoading.value = true
  let isTag = false
  console.log(orders.value)
  for (const order of orders.value.filter((order) => order.status === -1)) {
    if (!order.user) isTag = true
  }
  if (isTag) {
    btnLoading.value = false
    return ElMessage.warning('请选择系统用户')
  }

  for (const order of orders.value.filter((order) => order.status === -1)) {
    const [err, res] = await to(
      FlowAPI.pushProduceFlow({
        flowProduceNo: order.flowProduceNo,
        mark: selectFlags.value.length
          ? selectFlags.value.map((i) => i.globalKey).join(',')
          : '',
          //  mark: selectFlags.value.length
          // ? order.flowMarkList +
          //   ',' +
          //   selectFlags.value.map((i) => i.globalKey).join(',')
          // : order.flowMarkList,
          // selectFlags.value.map((i) => i.globalKey).join(',')

        // flowMarkList: order.flowMarkList,
        produceFlowId: order.produceFlowId,
        produceUserNick: order.user.userId,
        thirdUserName: order.user.userName,
        thirdUserNick: order.Name
      })
    )

    if (!err) {
      order.status = 1
    } else {
      order.status = 0
      order.err_msg = err
      tag = true
    }
  }
  btnLoading.value = false
  submitLoading.value = false
  if (!tag) {
    ElMessage.success('提交成功')
  }
}

async function submitAgain(row) {
  let tag = false
  row.btnLoadingAgain = true
  if (!row.user) {
    row.btnLoadingAgain = false
    return ElMessage.warning('请选择系统用户')
  }
  for (const order of orders.value) {
    if (order.flowProduceNo === row.flowProduceNo) {
      const [err, res] = await to(
        FlowAPI.pushProduceFlow({
          flowProduceNo: order.flowProduceNo,
          mark: selectFlags.value.length
            ? 
              selectFlags.value.map((i) => i.globalKey).join(',')
            : '',

          // flowMarkList: order.flowMarkList,
          // flowMarkList: order.flowMarkList,
          produceFlowId: order.produceFlowId,
          produceUserNick: order.user.userId,
          thirdUserName: order.user.userName,
          thirdUserNick: order.Name
        })
      )
      if (!err) {
        order.status = 1
      } else {
        order.status = 0
        tag = true
      }
      row.btnLoadingAgain = false
      if (!tag) {
        ElMessage.success('提交成功')
      }
    }
  }
}
</script>

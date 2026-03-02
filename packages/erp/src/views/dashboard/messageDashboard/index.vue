<template>
  <div class="app-container home p-0">
    <div v-if="getShopLoading">
      <div v-if="!boardList.length">
        <el-empty description="暂无数据" />
      </div>
      <div v-else class="h-full">
        <div class="w-full mb-2 flex justify-between">
          <el-button type="primary" @click="goto(0)">
            上一个({{
              curIndex
                ? boardList[curIndex - 1].boardName
                : boardList[boardList?.length - 1].boardName
            }})</el-button
          >

          <div class="text-3xl cursor-pointer text-black p-2">
            {{ boardList[curIndex].boardName }}
            <el-button
              v-if="!boardList[curIndex].isNormal"
              :loading-icon="Eleme"
              @click="refesh"
              :loading="refreshLoading"
            >
              <span
                class="text-blue-500 icon-[lucide--list-restart] w-6 h-6"
              ></span>
            </el-button>
          </div>
          <el-button
            :disabled="curIndex === boardList.length"
            type="primary"
            class="float-right"
            @click="goto(1)"
            >下一个({{
              curIndex === boardList?.length - 1
                ? boardList[0].boardName
                : boardList[curIndex + 1].boardName
            }})</el-button
          >
        </div>

        <div v-loading="!getShopLoading">
          <div
            class="p-2 mr-2 hover:bg-gray-100 transition-all w-full grow border border-gray-300 border-solid rounded-md min-h-[760px]"
          >
            <div class="flex justify-between px-4 pt-2 w-full  rounded-md">
              <div class="flex justify-self-center item-center">
                <router-link
                  class=" underline cursor-pointer text-blue-600 hover:text-blue-500 h-[32px]   "
                  :to="{
                    name: 'WhiteDetail',
                    query: {
                      boardId: boardList[curIndex].boardId
                    }
                  }"
                >
                  {{ boardList[curIndex].boardName }}[点击查询历史]
                </router-link>
                <el-select
                  class="w-[120px] ml-2"
                  placeholder="请选择品类"
                  clearable
                  @change="
                    (val) => {
                      changeCate(val)
                    }
                  "
                >
                  <el-option label="拼版" value="拼版" />
                  <el-option label="打样" value="打样" />
                </el-select>
              </div>

              <div class="flex">
                <el-button
                  plain
                  @click="showBackToggle(showFlag)"
                  class="mr-2"
                  type="danger"
                >
                  <span>
                    {{
                      showFlag
                        ? `展示驳回数据(${backLen})`
                        : `隐藏驳回数据(${backLen})`
                    }}
                  </span>
                </el-button>
                <el-form-item class="w-full">
                  <el-input
                    v-model="queryForm.fileName"
                    placeholder="请输入文件名"
                    class="w-[200px]"
                    @keydown.enter="getUnCompl()"
                  />
                </el-form-item>
                <el-form-item>
                  <el-select
                    class="w-[200px] ml-2"
                    placeholder="请选择状态"
                    v-model="queryForm.state"
                    clearable
                    @change="getUnCompl()"
                  >
                    <el-option
                      v-for="item in boardList[curIndex].stateNameList"
                      :key="item.id"
                      :label="item.name"
                      :value="item.id"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item>
                  <el-select
                    class="w-[200px] ml-2"
                    v-model="queryForm.createUser"
                    clearable
                    placeholder="请选择创建人"
                    @change="getUnCompl()"
                  >
                    <el-option
                      v-for="item in nameList"
                      :key="item.id"
                      :label="item.name"
                      :value="item.id"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item>
                  <el-select
                    v-model="queryForm.typesetCutCount"
                    class="w-[120px] ml-2"
                    placeholder="请选择开数"
                    clearable
                    @change="getUnCompl()"
                  >
                    <el-option label="2开" value="2开" />
                    <el-option label="4开" value="4开" />
                    <el-option label="6开" value="6开" />
                  </el-select>
                </el-form-item>
                <el-button
                  plain
                  @click="creatFile(boardList[curIndex].boardId)"
                  class="ml-2"
                  icon="Plus"
                >
                  <span> 创建 </span>
                </el-button>

                <el-button plain class="ml-2" type="primary" @click="dealBatch">
                  {{ mode === 'submit' ? '确认' : '批量处理' }}
                </el-button>
                <el-button
                  :loading="submitLoading"
                  @click="handleResetMode"
                  type="primary"
                  plain
                  v-if="mode !== 'default'"
                  >取消
                </el-button>
              </div>
            </div>
            <div>
              <div class="truncate h-[480px]">
                <tableData
                  height="450px"
                  :data="notCanBoardShow"
                  :boardData="boardList[curIndex]"
                  :allData="boardList"
                  :isBatch="isBatch"
                  @changeTalbe="getList()"
                  @changeBatch="(data) => (selection = data)"
                />
              </div>

              <div class="flex justify-between p-4 w-full grow rounded-md">
                <div class="text-md font-bold text-black">今日已完成</div>
              </div>
              <tableData
                height="150px"
                :data="canBoard"
                :boardData="boardList[curIndex]"
                :allData="boardList"
                :isOperation="false"
                @changeTalbe="getList()"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup name="Message" lang="jsx">
import { useRouter } from 'vue-router'
import { BoardAPI } from '@api/index'
import to from 'await-to-js'
import {
  dayjs,
  ElMessage,
  ElMessageBox,
  ElSelect,
  ElOption
} from 'element-plus'
import {
  useCol,
  useHeight,
  useCreateInstance,
  useOperateMode
} from '@qiyin/hooks'
import selectTask from './component/selectTask.vue'
import daban from './component/daban.vue'
import { getCurrentInstance } from 'vue'
import { GlobalAPI } from '@api/index'
import { ref, unref } from 'vue'
import clsx from 'clsx'
import tableData from './component/tableData.vue'

const isBatch = ref(false)
const router = useRouter()
const createInstance = useCreateInstance()
const dialogOpen = ref(false)
const isEidt = ref(false)
const isData = ref()
const boardList = ref([])
const notCanBoard = ref([])
const canBoard = ref([])
const notCanBoardShow = ref([])
const showFlag = ref(true)
const refreshLoading = ref(false)
const selection = ref([])

const getShopLoading = ref(false)
const dataList = ref([])
const copyValue = ref()
const curIndex = ref(0)
const popoverRef = ref()
const showMessage = ref()
const query = reactive({
  page: 1,
  pageSize: 20
})
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  boardName: '',
  fileName: '',
  state: '',
  typesetCutCount: '',
  createUser: ''
})
const boardId = ref()
const backLen = ref(0)
const nameList = ref([])

const { mode, setMode, resetMode } = useOperateMode(['submit', 'delete'])
function creatFile(data) {
  isEidt.value = false
  isData.value = {}
  boardId.value = data

  const { destroy } = createInstance(
    <selectTask
      open
      title="新增留言白板"
      isEidt={isEidt.value}
      isData={isData.value}
      boardId={boardId.value}
      onClose={() => destroy()}
      onAdd={() => {
        getList()
        destroy()
      }}
    />
  )
}

async function goto(data) {
  if (data) {
    // 下一个
    if (curIndex.value === boardList.value.length - 1) {
      curIndex.value = 0
    } else {
      curIndex.value += 1
    }
  } else {
    // 上一个
    if (curIndex.value === 0) {
      curIndex.value = boardList.value.length - 1
    } else {
      curIndex.value -= 1
    }
  }

  // 取消批量删除
  handleResetMode()

  // 未完成和已完成的数据
  queryForm.state = ''
  queryForm.fileName = ''
  queryForm.createUser = ''
  queryForm.typesetCutCount = ''
  await getCanCompl()
  await getUnCompl()
  await getNameList()
}

async function dealBatch() {
  if (mode.value === 'default') {
    setMode('submit', () => {
      notCanBoardShow.value = notCanBoard.value.filter(
        (val) => val.state === 'GC-BOD-CREATE'
      )
      isBatch.value = true
    })
    showFlag.value = true
  } else {
    if (!selection.value.length) return ElMessage.success('请选择数据')
    await submit('处理留言白板', selection.value)
  }
}
async function changeCate(val) {
  getUnCompl(val)
}

function handleResetMode() {
  resetMode(async () => {
    notCanBoardShow.value = notCanBoard.value.filter(
      (val) => val.state !== 'GC-BOD-BACK'
    )
    backLen.value = notCanBoard.value.filter(
      (val) => val.state === 'GC-BOD-BACK'
    )?.length
    isBatch.value = false
  })
}

async function submit(tip, lists) {
  ElMessageBox.prompt(
    `确定提交${lists.map((val) => val.fileName).join(',')}?`,
    tip,
    {
      confirmButtonText: '确认',
      inputPlaceholder: '请输入备注',
      type: 'warning',
      cancelButtonText: '取消'
    }
  )
    .then(async ({ value }) => {
      const selection = lists.map((item) => {
        return new Promise((resolve) => {
          BoardAPI.finishBoardRecord({
            recordId: item.recordId,
            remark: value
          }).then((res) => resolve(res.data))
        })
      })
      const res = Promise.all(selection)
      ElMessage.success('提交成功')
      if (boardList.value[curIndex.value].nextBoardId) {
        // if (boardList.value.nextBoardId) {
        copyBoarder(
          lists,
          boardList.value[curIndex.value].nextBoardId,
          boardList.value[curIndex.value].nextBoardName
        )
      } else {
        // 刷新页面
        getList()
      }
    })
    .catch(async (val) => {})
}

function copyBoarder(data, id, name) {
  ElMessageBox({
    title: '移动白板',
    message: `确认将该记录移动到${name}看板中吗？`,
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '复制中...'

        const selection = data.map((item) => {
          return new Promise((resolve) => {
            BoardAPI.createBoardRecord({
              fileName: item.fileName,
              remark: item.remark,
              remarkImage: item.remarkImage,
              boardId: id,
              createUser: item.createUser
            }).then((res) => resolve(res.data))
          })
        })
        const res = Promise.all(selection)
        instance.confirmButtonLoading = false
        ElMessage.success('复制成功')
        getList()
        done()
      } else {
        done()
        getList()
      }
    }
  })
}

async function refesh() {
  refreshLoading.value = true
  ElMessage.success('正在后台拉取...稍后自行手动刷新')
  let [err, res] = await to(BoardAPI.getDsTypesetting())
  refreshLoading.value = false
}

async function getNameList() {
  nameList.value = []
  const [err, res] = await to(
    BoardAPI.getBoardRecordUser({
      id: boardList.value[curIndex.value].boardId
    })
  )
  if (!err) {
    for (const item in res.data) {
      nameList.value.push({
        id: item,
        name: res.data[item]
      })
    }
  }
}

function showBackToggle(tag) {
  if (tag) {
    notCanBoardShow.value = notCanBoard.value
    showFlag.value = false
  } else {
    notCanBoardShow.value = notCanBoard.value.filter(
      (val) => val.state !== 'GC-BOD-BACK'
    )
    showFlag.value = true
  }
}

async function getCanCompl() {
  const canData = await BoardAPI.getTodayCompletedBoardRecord({
    boardId: boardList.value[curIndex.value].boardId,
    page: 1,
    pageSize: 20
  })
  canBoard.value = canData.data
  canBoard.value.forEach((val) => {
    val.background = ''
  })
}

async function getUnCompl(val) {
  showFlag.value = true
  const notCanData = await BoardAPI.getUnCompletedRecord({
    boardId: boardList.value[curIndex.value].boardId,
    ...queryForm,
    fileName: val ? val : queryForm.fileName
  })
  notCanBoard.value = notCanData.data
  notCanBoard.value.forEach((val) => {
    val.background = ''
  })
  notCanBoardShow.value = notCanBoard.value.filter(
    (val) => val.state !== 'GC-BOD-BACK'
  )
  backLen.value = notCanBoard.value.filter(
    (val) => val.state === 'GC-BOD-BACK'
  )?.length
}

async function getList() {
  getShopLoading.value = false
  resetMode()
  isBatch.value = false
  const [err, res] = await to(BoardAPI.getBoardByUser(query))

  if (!err) {
    boardList.value = res.data

    // 请求当前记录单数据
    if (boardList.value.length) {
      await getCanCompl()
      await getUnCompl()
      await getNameList()
    }
  }
  getShopLoading.value = true
}

async function init() {
  const [err, res] = await to(GlobalAPI.getConfig({ num: 24 }))
  if (!err) {
    dataList.value = res.data
  }
}

init()
getList()

setInterval(() => {
  getList()
}, 120000)
</script>

<style scoped lang="scss">
.home {
  .col-item {
    margin-bottom: 20px;
  }

  .text-big {
    font-family:
      Avenir,
      Helvetica Neue,
      Arial,
      Helvetica,
      sans-serif;
    font-size: 24px;
    font-weight: 900;
  }

  ul {
    padding: 0;
    margin: 0;
  }

  font-family: 'open sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-size: 13px;
  color: #676a6c;
  overflow-x: hidden;

  ul {
    list-style-type: none;
  }

  h3 {
    font-size: 22px;
    color: #2c73eb;
  }

  p {
    margin-top: 10px;
  }
}
</style>

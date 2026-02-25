<template>
  <div class="common-layout app-container home p-0 typeset-dashboard">
    <div
      class="w-full text-center space-x-1 text-3xl font-bold mb-2 text-black"
    >
      <span> Everything </span>
    </div>
    <div class="flex justify-center">
      <div class="flex justify-center mb-2">
        <div class="flex w-[330px] items-center">
          <div class="mr-2">按</div>
          <el-select v-model="sort" @change="getList" class="!w-[100px]">
            <el-option
              v-for="item in [
                { value: 'name', label: '名称' },
                { value: 'path', label: '路径' },
                { value: 'date_modified', label: '日期' },
                { value: 'size', label: '大小' }
              ]"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
          <el-select
            v-model="ascending"
            class="!w-[90px] ml-2"
            @change="getList"
          >
            <el-option
              v-for="item in [
                { value: '0', label: '降序' },
                { value: '1', label: '升序' }
              ]"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
          <div class="w-[50px] ml-2">排序</div>
        </div>
        <el-form>
          <div class="flex items-center">
            <div class="w-[500px]">
              <el-autocomplete
                v-model="autoComplete"
                :fetch-suggestions="querySearch"
                clearable
                class="inline-input w-50"
                placeholder="文件名称"
                @select="handleSelect"
                @keydown.prevent.enter="enterQuery()"
              />
            </div>
            <el-button
             :disabled="!selection.length"
             class="ml-2" 
             type="warning" 
             @click="downloadsFun">批量下载</el-button>
          </div>
        </el-form>
      </div>
    </div>
    <div>
      <div class="text-sm font-bold pl-4 mb-2 text-wrap">
        索引:{{ record.length ? record.map((val) => val).join('\\') : '/' }}
      </div>
      <div
        v-if="record.length"
        class="text-blue-600 underline pl-4 mb-2 cursor-pointer"
        @click="back"
      >
        返回上一级
      </div>
    </div>

    <div class="flex w-full h-[72vh]">
      <div class="h-full relative">
        <div ref="el" class="mr-2">
          <qy-table
            ref="tableRef"
            v-compute.target
            v-loading="isLoading"
            :data="table2"
            border
            height="640"
            highlight-current-row
            row-key="Copy"
            tooltip-effect="dark"
            header-cell-class-name="headerClass"
            cell-class-name="rowClass"
            @row-click="rowClick"
            @selection-change="handleSelectionChange"
          >
            <cols />
            <template #empty>
              <el-empty description="搜索文件" />
            </template>
          </qy-table>
          <div v-if="pageT > 0" class="flex">
            <el-pagination
              class="flex justify-center mt-1 items-center w-full"
              background
              :page-size="page"
              :limitr-count="limit"
              layout="prev,slot, next,total"
              :total="pageT"
              :page-count="Math.ceil(pageT / 20)"
              v-model:current-page.async="Curpage"
              next-text="下一页"
              prev-text="上一页"
              @change="
                (data) => {
                  Curpage = data
                }
              "
              @prev-click="
                (data) => {
                  clearForm()
                  getList()
                }
              "
              @next-click="
                (data) => {
                  clearForm()
                  getList()
                }
              "
            >
              <div key="1" class="mx-2 text-base">第 {{ Curpage }} 页</div>
            </el-pagination>
          </div>
        </div>
        <drag
          class="w-[4px]"
          :left="left"
          :right="right"
          @resize="handleResize"
        />
      </div>

      <div class="w-full h-[100%] ml-4 flex justify-center">
        <div
          class="w-full flex justify-between h-full flex-col items-center"
          v-if="file?.path?.length && design"
        >
          <div class="max-w-[480px] h-full relative flex overflow-hidden">
            <!-- <el-image
              :src="file?.picUrl"
              class="min-w-[100px]"
              id="img"
              fit="contain"
            ></el-image> -->
            <Image
              :key="file?.picUrl"
              @click="open(file?.picUrl)"
              class="w-full cursor-pointer"
              :src="file?.picUrl"
              :size="300"
              :width="300"
              :compressor="{
                w: 300,
                h: 300
              }"
            ></Image>
          </div>
          <div class="flex justify-center">
            <el-form label-width="80" class="w-full text-left">
              <el-form-item label="设计单:" class="!mb-0">
                <div class="w-[260px] truncate text-wrap">
                  {{ file?.code }}
                </div>
              </el-form-item>
              <el-form-item label="订单编号:" class="!mb-0">
                <div class="w-[260px] truncate text-wrap">
                  {{ file?.orderCode }}
                </div>
              </el-form-item>
              <el-form-item label="业务员:" class="!mb-0 w-full">
                <div class="w-[260px] truncate text-wrap">
                  {{ file.createByName }}
                </div>
              </el-form-item>
              <el-form-item label="设计师:" class="!mb-0 w-full">
                <div class="w-[260px] truncate text-wrap">
                  {{ file.workerName }}
                </div>
              </el-form-item>
              <el-form-item label="店铺:" class="!mb-0">
                <div class="w-[260px] truncate text-wrap">
                  {{ file?.posName }}
                </div>
              </el-form-item>
              <el-form-item label="创建时间:" class="!mb-0">
                <div class="w-[260px] truncate text-wrap">
                  {{ dayjs(file.createTime).format('YYYY-MM-DD HH:mm:ss') }}
                </div>
              </el-form-item>
              <el-button
                class="w-[220px] mx-auto mt-10"
                @click="downloadFile"
                type="success"
                :loading="loadingFile"
                >下载</el-button
              >
              <el-button
                class="w-[20px] mx-auto mt-10"
                @click="deleteFile"
                v-hasPermi="['erp:fileSystem:delete']"
                type="danger"
                :loading="loadingdeleteFile"
                >删除</el-button
              >
            </el-form>
          </div>
        </div>
        <div v-else-if="!design" class="w-full flex flex-col justify-between">
          <el-empty class="w-full" description="没有设计图" />
          <div class="w-full flex justify-center ">
            <el-button
              class="w-[220px]"
              @click="downloadFile"
              type="success"
              :loading="loadingFile"
              >下载</el-button
            >
            <el-button
              @click="deleteFile"
              v-hasPermi="['erp:fileSystem:delete']"
              type="danger"
              :loading="loadingdeleteFile"
              >删除</el-button
            >
          </div>
        </div>

        <el-empty v-else class="w-full" description="选择要预览的文件" />
      </div>
    </div>
  </div>
</template>

<script setup name="FileSystem" lang="jsx">
import { useRouter, useRoute } from 'vue-router'
import { BoardAPI, DianSanAPI, DesignAPI, RequestAPI } from '@api/index'
import { useConfig } from '@/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import { saveAs } from 'file-saver'
import drag from './drag'
import { useMouse, useElementBounding, useStorage } from '@vueuse/core'
import downloadStatus from './downloadStatus.vue'


import to from 'await-to-js'
import {
  ElMessageBox,
  ElMessage,
  ElButton,
  dayjs,
  ElInput,
  ElSelect,
  ElOption,
  ElAutocomplete,
  ElAlert,
  ElFormItem,
  ElIcon
} from 'element-plus'
import {
  useCol,
  useFormItem,
  useHeight,
  useAfterSubmit,
  useCreateInstance
} from '@qiyin/hooks'
import { getSystem, timeFormat } from '@qiyin/utils'
import { getCurrentInstance, onMounted, reactive } from 'vue'
import Exrel from '@/plugins/download'
import { PermissionApiAPI } from '@qiyin/api/__generated__/index'
import { Document, Folder } from '@element-plus/icons-vue'
import Image from '@qiyin/components/Image/index.vue'
import { download } from '@/utils/request'

const autoComplete = ref()
const selection = ref([])
const el = ref(null)
const design = ref(true)

const uploadStatusRef = ref(null)

const width = useStorage('file-width', 1250)

onMounted(() => {
  setWidth(width.value)
})

const file = reactive({
  size: '',
  type: '',
  designedTime: '',
  path: ''
})
const { mapping, configs, getConfig } = useConfig(25)
useAfterSubmit(getList)
const isLoading = ref(false)
const { wrapper, vCompute } = useHeight({
  defaultHeight: '10px'
})

const { left, right } = useElementBounding(el)
const sort = ref('date_modified')
const ascending = ref('0')

const userAll = ref([])

const createInstance = useCreateInstance()
const loadingFile = ref(false)
const loadingdeleteFile = ref(false)

const record = ref([])

const limit = ref(20)
const page = ref(1)
const pageT = ref(999)
const Curpage = ref(1)

const table2 = ref([])

const { cols } = useCol(
  [
    {
      type: 'selection',
      width: 40
    },
    {
      label: '文件名',
      prop: 'Copy',
      copy: true,
      sortable: true,
      render(h, { row }) {
        const color = row.type === 'file' ? 'text-gray-600 ' : 'text-blue-600 '
        return (
          <div class={'flex flex-col '}>
            <div class={color}>
              <ElIcon>
                {row.type === 'file' && <Document />}
                {row.type !== 'file' && <Folder />}
              </ElIcon>

              <span class="text-sm">{row.name}</span>
            </div>

            <div class={color + '   text-xs underline'}>{row.path}</div>
          </div>
        )
      }
    },
    {
      label: '后缀',
      prop: 'type',
      width: 80,
      render(h, { row }) {
        return row.name.lastIndexOf('.') > -1
          ? row.name.slice(row.name.lastIndexOf('.'))
          : ''
      }
    },
    {
      label: '类型',
      prop: 'type',
      width: 80,
      render(h, { row }) {
        return row.type === 'file' ? '文件' : '目录'
      }
    },
    {
      label: '大小',
      prop: 'size',
      sortable: true,
      sortMethod: sortMethod,
      width: 100,
      formatter(r, c, v) {
        if (!v) return ''
        const cur = v / 1024 / 1024
        if (cur > 1) return cur.toFixed(2) + 'MB'

        return (v / 1024).toFixed(2) + 'KB'
      }
    },
    {
      label: '修改日期',
      prop: 'date_modified',
      sortable: true,
      width: 160,
      render(h, { row }) {
        let epoch_start = dayjs('1601-1-1 00:00:00:000')
        let epoch_end = dayjs('1970-1-1 00:00:00:000')
        const time =
          Math.floor(row.date_modified / 10000) -
          epoch_end.diff(epoch_start, 'millisecond')
        if (time) {
          return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
        }
      }
    }
  ],
  {
    formatter(row, col, value) {
      return value === 'null' ? '' : value
    },
    showOverflowTooltip: true,
    id: 'erpDesignTable'
  }
)
function handleSelectionChange(val) {
  selection.value = val
}
function open(url) {
  window.open(url)
}
function downloadFile(row) {
  loadingFile.value = true
  Exrel.nameSave(
    'request/download',
    // encodeURIComponent
    { params: { path: `${file.path}\\${file.name}` } },
    file.name,
    'get'
  )
  loadingFile.value = false
}
function downloadsFun() {
  const { destroy } = createInstance(
    <qyDialog
      width={'80vw'}
      modelValue={true}
      show-fullscreen={false}
      title='下载详情'
      onCancel={() => {
        if(uploadStatusRef.value.getStatus()) {
          ElMessage.warning('请等待下载完成')
          return
        }
        destroy()
      }}
      onConfirm={() => {
        if(uploadStatusRef.value.getStatus()) {
          ElMessage.warning('请等待下载完成')
          return
        }
        destroy()
      }}
    >
      <downloadStatus ref={uploadStatusRef} list={selection.value} />
    </qyDialog>
  )
}
async function deleteFile(row) {
  loadingdeleteFile.value = true
  const [err, res] = await to(
    RequestAPI.move({ path: `${file.path}\\${file.name}` })
  )
  if (!err) {
    ElMessage.success('删除成功')
    for (const key in file) {
      file[key] = ''
    }
    getList()
  }
  loadingdeleteFile.value = false
}

function setWidth(categoryWidth) {
  el.value.style.width = categoryWidth + 'px'
  width.value = categoryWidth
}

function handleResize(x) {
  setWidth(x - left.value)
}

function querySearch(data, cb) {
  const results = data
    ? userAll.value.filter(createFilter(data))
    : userAll.value
  cb(results)
}

const createFilter = (queryString) => {
  return (userAll) => {
    return userAll.value.indexOf(queryString) === 0
  }
}

const handleSelect = (item) => {
  autoComplete.value = item.value
  record.value = []
  clearForm()

  Curpage.value = 1
  getList()
}

function back() {
  const list = JSON.parse(JSON.stringify(record.value))
  let all = list.map((val) => val).join('\\')
  let data = all.split('\\')
  data.pop()
  record.value = data
  Curpage.value = 1

  getList()
}

function sortMethod(a, b) {
  return a.size - b.size
}

function clearForm() {
  for (const key in file) {
    file[key] = ''
  }
  design.value = true
}

async function rowClick(val) {
  /**
   * file.path 是否选中浏览
   * file.picUrl 文件图 有空值
   * file.picUrl 通过res.records渲染 res.records有空值
   * res.records为空 没有设计 design为false
   *
   */
  if (val.type === 'folder') {
    if (!record.value.length) {
      record.value.push(val.path)
    }
    record.value.push(val.name)

    autoComplete.value = ''
    Curpage.value = 1

    clearForm()
    getList()
    return
  }

  design.value = true
  for (const key in val) {
    file[key] = val[key]
  }

  const sj = 'SJ' + val.name.split('SJ')[1]?.slice(0, 10)
  // if (sj === 'SJundefined') {
  //   design.value = false
  // }
  const [err, res] = await to(
    RequestAPI.getDesignPage({
      pageNo: 1,
      pageSize: 20,
      code: sj
    })
  )
  if (res.records.length) {
    Object.assign(file, res.records[0])
    if (file.picUrl != '') {
      file.picUrl = 'http://ys.diansan.com/app-web/file/download/' + file.picUrl
    } else {
      file.picUrl = ''
    }
  } else {
    // 没有文件设计
    ;(file.size = ''),
      (file.type = ''),
      (file.designedTime = ''),
      // file.path= ''

      (file.picUrl = '')
    design.value = false
  }
}

function enterQuery() {
  record.value = []
  if (autoComplete.value !== ' ') {
    userAll.value.unshift({
      value: autoComplete.value,
      label: autoComplete.value
    })
    if (userAll.value.length >= 10) {
      userAll.value.pop()
    }
  }

  clearForm()
  Curpage.value = 1
  records()
  getList()
}

async function getList() {
  isLoading.value = true
  selection.value = []
  console.log(
    record.value.length
      ? record.value.map((val) => val).join('\\')
      : autoComplete.value
  )
  const [err, res] = await to(
    RequestAPI.search({
      page: Curpage.value,
      pageSize: limit.value,
      sort: sort.value,
      ascending: ascending.value,
      search: encodeURIComponent(
        (record.value.length
          ? record.value.map((val) => val).join('\\')
          : autoComplete.value
        )?.trim()
      )
      // search:'P:\\熙文\\熙文接单临时暂用9.30\\已做文件\\2023\\2月\\2.17\\有潮\\10x7挂\\崔二22222222颜色分类一面微信一面支付宝（双面）【请提供二维码】;尺寸10x7cm 1个'
    })
  )
  if (!err) {
    pageT.value = res.data.totalResults
    table2.value = res.data.results.map((val) => ({
      ...val,
      Copy: val.type === 'file' ? val.path + '\\' + val.name : val.path
    }))
  }
  isLoading.value = false
}

// 3/ALL/24/1112/jxreh10hk0.jpg
// http://ys.diansan.com/app-web/file/download/3/ALL/24/1112/jyRXq4THH6.jpg?small=true&style=image/resize,h_200,w_200

async function deleteData(data) {
  const res = await BoardAPI.delErpHurryBoard({
    boardId: data.boardId
  })
  if (res.code === 200) {
    ElMessage.success('删除成功')
    getList()
  }
}

function records() {
  localStorage.setItem('queryRecord', JSON.stringify(userAll.value))
}

async function init() {
  // const res = await PermissionApiAPI.getConfig({})

  await getConfig()

  const setup = localStorage.getItem('queryRecord')
  userAll.value = JSON.parse(setup) ? JSON.parse(setup) : []

  // selectionOptions.value = configs.value
}

init()

// getList()
</script>

<style scoped lang="scss">
:deep(.el-table .headerClass) {
  font-size: small;
  font-weight: 800;
  line-height: 0px !important;
  padding: 0px !important;
  color: #000;
  height: 23px !important;
  background-color: #676a6c;
}

:deep(.el-table .rowClass) {
  line-height: 0px !important;
  padding: 0px !important;
}
:deep(.text-left .el-form-item__content) {
  width: 220px !important;
}
</style>

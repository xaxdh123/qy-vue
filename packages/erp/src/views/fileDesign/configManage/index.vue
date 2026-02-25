<template>
  <div>
    <div>
      <div class="text-gray-700 font-bold text-lg">WebDav</div>
      <div v-compute class="mb-2 text-right">
        <el-button
          type="primary"
          :loading="syncLoading"
          @click="appendConfigFile"
        >
          新增
        </el-button>
        <!-- <el-button type="danger" :loading="deleteLoading" @click="deleteList()">
          批量删除
        </el-button> -->
      </div>
      <wrapper>
        <qy-table
          ref="tableRef"
          v-compute.target
          v-loading="loading"
          row-key="systemOrderId"
          :data="tableData"
          height="100%"
          border
        >
          <cols />
          <el-table-column label="密码" prop="orderComplete">
            ******
          </el-table-column>
          <el-table-column label="操作" fixed="right">
            <template #default="{ row }">
              <div class="mt-2">
                <el-button
                  type="primary"
                  size="small"
                  link
                  :loading="row.syncLoading"
                  @click="detailConfigFile(row)"
                >
                  详情
                </el-button>
                <el-button
                  type="success"
                  size="small"
                  link
                  :loading="row.syncLoading"
                  @click="editConfigFile(row)"
                >
                  修改
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  link
                  @click="delErpProduceFileConfig([row])"
                >
                  删除
                </el-button>
                <!-- <el-button
                  type="danger"
                  size="small"
                  link
                  @click="delErpProduceFileConfig([row])"
                >
                  日志
                </el-button> -->
              </div>
            </template>
          </el-table-column>
        </qy-table>
      </wrapper>
      <div v-compute>
        <div class="m-2" v-for="(item, index) in queryModel" :key="index">
          <span class="text-gray-700 font-bold text-lg">{{ item.label }}:</span>
          <span>
            <el-tag
              v-for="tag in item[item['key']]"
              :key="tag.fileTagId"
              closable
              @close="handleClose(tag.fileTagId)"
              style="margin-right: 6px"
            >
              {{ tag.fileTagName }}
            </el-tag>
            <el-input
              v-if="inputVisible[item['key']]"
              ref="InputRef"
              autofocus
              autocomplete
              v-model="inputValue[item['key']]"
              style="margin-left: 0.25rem; width: 5rem !important"
              size="small"
              @keyup.enter="handleInputConfirm(item['label'], item['key'])"
              @blur="handleInputConfirm(item['label'], item['key'])"
            />
            <el-button
              v-else
              class="button-new-tag ml-1"
              size="small"
              type="success"
              @click="showInput(item['label'], item['key'])"
            >
              添加
            </el-button>
          </span>
        </div>
      </div>
    </div>
    <dialog-append
      v-if="open"
      :open="open"
      :detail="detail"
      :title="title"
      @close="open = false"
      @send="handleQuery"
      :isEdit="isEdit"
      :isDetail="isDetail"
    />
  </div>
</template>

<script setup>
import { h } from 'vue'
import { FileAPI } from '@api/index'
import dayjs from 'dayjs'
import { timeFormat, amountFormat } from '@/utils/qiyin/table'
import { useFormItem, useCol, useHeight } from '@qiyin/hooks'
import { useRequest } from 'vue-request'
import to from 'await-to-js'
import dialogAppend from './dialog.vue'
import { ElMessage } from 'element-plus'
import Pagination from '@qiyin/components/Pagination'

const isEdit = ref(false)
const inputVisible = reactive({
  color: false,
  label: false,
  industry: false,
  time: false,
  shape: false
})
const InputRef = ref(null)
const inputValue = ref({
  color: '',
  tally: '',
  industry: '',
  time: '',
  shape: ''
})
const isDetail = ref(false)
const detail = ref()
const syncLoading = ref(false)
const deleteLoading = ref(false)
const tableRef = ref(null)
const open = ref(false)
const title = ref('')

const queryModel = ref([
  {
    label: '颜色',
    key: 'color',
    color: []
  },
  {
    label: '标签',
    key: 'tally',
    tally: []
  },
  {
    label: '行业',
    key: 'industry',
    industry: []
  },
  {
    label: '时间',
    key: 'time',
    time: []
  },
  {
    label: '形状',
    key: 'shape',
    shape: []
  }
])

const { run, loading } = useRequest(FileAPI.getErpProduceFileConfig)

const { wrapper, vCompute } = useHeight({
  defaultHeight: '210px'
})

const { cols } = useCol([
  { type: 'selection', width: 38, reserveSelection: true },
  { prop: 'fileConfigId', fixed: true, label: 'ID' },
  { prop: 'fileConfigName', fixed: true, label: '名称' },
  { prop: 'webdavPath', label: '地址' },
  { prop: 'webdavUrl', label: '路径' },
  { prop: 'webdavUsername', label: '账号' }
])

const query = reactive({
  page: 1,
  pageSize: 20,
  category: []
})
const tableData = ref([])
const total = ref(0)

function showInput(data, code) {
  inputVisible[code] = true
}

async function handleQuery(pagination) {
  query.page = pagination?.page || query.page
  const res = await run({
    ...query
  })
  tableData.value = res.data
  total.value = res.data.total
}

async function handleTagAll() {
  const selection = ['颜色', '标签', '行业', '时间', '形状'].map((val) => {
    return new Promise((resolve) => {
      FileAPI.getErpProduceFileTag({
        page: 1,
        pageSize: 20,
        type: val
      }).then((res) => resolve(res.data))
    })
  })

  const res = await Promise.all(selection)
  res.forEach((item, index) => {
    queryModel.value[index][queryModel.value[index]['key']] = item
  })
}

async function handleInputConfirm(data, code) {
  const body = {
    fileTagName: inputValue.value[code],
    fileTagType: data
  }
  if (inputValue.value[code] !== '') {
    const res = await FileAPI.saveErpProduceFileTag(body)
    handleTagAll()
  }
  inputVisible[code] = false
  inputValue.value[code] = ''
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的文件服务配置数据吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await AddressAPI.deleteAddress(
      selection.value.map((i) => i.factoryAddressId)
    )
    if (res.code === 200) {
      ElMessage.success('批量删除成功')
      queryForm.page = 1
      getAddress()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}
function appendConfigFile() {
  detail.value = {}
  title.value = '新增配置文件'
  isEdit.value = false
  isDetail.value = false
  open.value = true
}
function editConfigFile(row) {
  title.value = '修改配置文件'
  detail.value = JSON.parse(JSON.stringify(row))
  isEdit.value = true
  isDetail.value = false
  open.value = true
}
function detailConfigFile(row) {
  title.value = '配置文件详情'
  detail.value = JSON.parse(JSON.stringify(row))
  isEdit.value = false
  isDetail.value = true
  open.value = true
}

async function handleClose(tags) {
  const res = await FileAPI.delErpProduceFileTag([tags])
  handleTagAll()
}

function handleAddAttribute() {}

async function delErpProduceFileConfig(row) {
  deleteLoading.value = true
  const [err, res] = await to(
    FileAPI.delErpProduceFileConfig(row.map((val) => val.fileConfigId))
  )
  if (!err) {
    handleQuery()
  }
  deleteLoading.value = false
}
handleTagAll()
handleQuery()
</script>

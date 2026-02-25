<template>
  <div>
    <div>
      <div class="flex items-end mb-6">
        <div class="orders-title">设计信息</div>
      </div>
      <div class="ml-10">
        <el-button
          class="float-right mr-[40px] mb-4"
          type="success"
          @click="createDialog = true"
        >
          新建
        </el-button>
        <el-button
          type="primary"
          class="float-right mr20"
          :loading="loading"
          @click="getDesign"
        >
          从点三抓取
        </el-button>
      </div>
      <div>
        <qy-table :data="tableData" border>
          <cols />
          <!-- <el-table-column
            label="设计图"
            prop="designImage"
            tooltip-effect="dark"
            width="100"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <el-popover
                placement="left"
                :width="500"
                style="height: 200px"
                trigger="click"
              >
                <template #reference>
                  <el-image
                    :src="row.designImage"
                    class="h-14 cursor-pointer"
                  />
                </template>
                <el-image :src="row.designImage" class="h-full w-full" />
              </el-popover>
            </template>
          </el-table-column> -->
          <el-table-column
            label="设计时间"
            prop="designCode"
            tooltip-effect="dark"
            show-overflow-tooltip
            width="200"
          >
            <template #default="{ row }">
              <div>
                {{ YYYYMMDD(row.designedTime) }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
            label="操作"
            prop="designCode"
            width="200"
            tooltip-effect="dark"
          >
            <template #default="{ row }">
              <div>
                <el-button
                  type="primary"
                  link
                  @click="modifyChecked(row)"
                  v-if="!row.customerChecked"
                >
                  客户定稿
                </el-button>
                <el-button type="success" link @click="modify(row)">
                  修改
                </el-button>
                <el-button link type="danger" @click="deleteRow(row)">
                  删除
                </el-button>
              </div>
            </template>
          </el-table-column>
        </qy-table>
      </div>
    </div>
    <el-dialog v-model="dialog" title="选择数据">
      <div class="mb-2" v-if="isTrue">
        <span v-if="!currentSelect.length" class="text-red-500"
          >请先选择数据</span
        >
        <span v-else class="text-blue-500"
          >当前选择:
          <span v-for="iitem in currentSelect" class="mr-1">{{
            iitem.designCode
          }}</span></span
        >
      </div>

      <qy-table
        v-if="isTrue"
        ref="tableRef"
        :data="dataSelect"
        row-key="designCode"
        border
        @row-click="getCurrent"
        @selection-change="getSelection"
      >
        <cols />
      </qy-table>
      <div class="text-center">
        <el-button type="primary" class="w-72 mt-4" @click="setTableData">
          确认
        </el-button>
      </div>
    </el-dialog>
    <el-dialog
      v-if="createDialog"
      v-model="createDialog"
      title="新建数据"
      width="600px"
    >
      <el-form
        label-width="100px"
        ref="formRef"
        :model="modelForm"
        v-bind="getFormProps()"
      >
        <form-item
          v-for="i in form.filter((item) => item.key !== 'flowDesignId')"
          :key="i.key"
          :prop="i.key"
        />
        <el-form-item>
          <el-button type="primary" class="w-24" @click="setNewData">
            确认
          </el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
    <el-dialog
      v-if="modifyDialog"
      v-model="modifyDialog"
      title="修改设计单"
      width="600px"
    >
      <el-form
        label-width="100px"
        ref="formRef"
        v-bind="getFormProps()"
        :model="modifyFormItem.modelForm"
      >
        <mfi />
        <el-form-item>
          <el-button
            type="primary"
            class="w-24"
            :loading="updateLoading"
            @click="modifyData"
          >
            确认
          </el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>
<script setup lang="jsx">
import { useRequest } from 'vue-request'
import { RootAPI, DesignAPI } from '@/api/system'
import { RequestAPI } from '@api/index'
import dayjs from 'dayjs'
import {
  ElImage,
  ElMessage,
  ElUpload,
  ElIcon,
  ElMessageBox
} from 'element-plus'
import { useFormItem } from '@/hooks'
import to from 'await-to-js'
import { YYYYMMDD } from '@qiyin/utils'
import { reactive } from 'vue'
import { useConfig } from '@/hooks'
import { usePaginationSelect, useCol } from '@qiyin/hooks'

const props = defineProps({
  design: {
    type: Array,
    default: () => []
  },
  produceFlowId: {
    type: Number,
    default: 0
  },
  orderNo: {
    type: String,
    default: ''
  }
})
const { mapping, configs, getConfig } = useConfig({ num: 26 })
const optsShop = ref([])
const dataSelect = ref([])
const tableRef = ref(null)
const dialog = ref(false)
const createDialog = ref(false)
const modifyDialog = ref(false)
const currentSelect = ref([])
const tableData = ref(props.design)
const opts = ref([
  { label: '待分配', value: '待分配' },
  { label: '待设计', value: '待设计' },
  { label: '设计中', value: '设计中' },
  { label: '已初稿 ', value: '已初稿 ' },
  { label: '已定稿', value: '已定稿' },
  { label: '已取消', value: '已取消' },
  { label: '已完成', value: '已完成' }
])
const formRef = ref('null')
const form = computed(() => {
  return [
    {
      label: 'ID',
      key: 'flowDesignId',
      type: 'string',
      props: {
        disabled: true
      }
    },
    {
      label: '设计编号',
      key: 'designCode',
      type: 'string',
      rules: [
        {
          required: true,
          message: '缺少设计编号',
          trigger: 'blur'
        }
      ]
    },
    {
      label: '当前状态',
      key: 'curStatus',
      type: 'select',
      options: opts.value,
      rules: [
        {
          required: true,
          message: '请输入当前状态',
          trigger: 'change'
        }
      ]
    },
    {
      label: '用户审核',
      key: 'customerChecked',
      type: 'select',
      options: [
        {
          label: '已审核',
          value: 1
        },
        {
          label: '未审核',
          value: 0
        }
      ],
      rules: [
        {
          required: true,
          message: '请输入用户审核',
          trigger: 'change'
        }
      ]
    },
    {
      label: '设计师',
      key: 'designerName',
      type: 'string',
      rules: [
        {
          required: true,
          message: '请输入设计师',
          trigger: 'blur'
        }
      ]
    },
    {
      label: '设计文件路径',
      key: 'designFsPath',
      type: 'string',
      rules: [
        {
          required: true,
          message: '请输入设计文件路径',
          trigger: 'blur'
        }
      ]
    },
    {
      label: '设计图',
      key: 'designImage',
      render(h, { modelForm }) {
        return (
          <ElUpload
            class="avatar-uploader"
            show-file-list={false}
            http-request={(opts) => uploadImage(opts, modelForm)}
          >
            {modelForm.designImage ? (
              <img src={modelForm.designImage} class="avatar" />
            ) : (
              <ElIcon class="avatar-uploader-icon">
                <Plus />
              </ElIcon>
            )}
          </ElUpload>
        )
      },
      rules: [
        {
          required: true,
          message: '请输入设计图',
          trigger: 'blur'
        }
      ]
    },
    {
      label: '设计时间',
      key: 'designedTime',
      type: 'date',
      props: {
        type: 'datetime'
      },
      rules: [
        {
          required: true,
          message: '缺少设计时间',
          trigger: 'blur'
        }
      ]
    },
    {
      label: '刀版合作商',
      key: 'designOutgoShop',
      type: 'select',
      props: {
        placeholder: '请选择实际外发的厂商，若无可不填'
      },
      options: computed(() => {
        return configs.value.map((i) => ({
          label: i.globalValue,
          value: i.globalValue
        }))
      })
      // options:optsShop.value
    },
    {
      label: '历史大版号',
      key: 'oldTypesetInfo',
      type: 'string',
      props: {
        placeholder: '客户返单时输入历史设计的大版号，若无可不填'
      }
    }
  ]
})
// const form = ref(
//   )
const isTrue = ref(false)
const { isEdit, isDetail } = inject('pageState')
// 新建表单
const { modelForm, getModelForm, reset, formItem, getFormProps } =
  useFormItem(form)
// 修改表单
const { formItems: mfi, ...modifyFormItem } = useFormItem(form)

const { run, loading, data, error } = useRequest(DesignAPI.saveDesign)
const {
  run: update,
  loading: updateLoading,
  error: updateError
} = useRequest(DesignAPI.updateDesign)
const emit = defineEmits(['updateData'])

defineExpose({
  tableData
})

const { cols, updateCol } = useCol(
  computed(() => {
    let nemuData = [
      {
        type: 'setup'
      },
      {
        type: 'selection'
      },
      {
        label: '设计编号',
        prop: 'designCode',
        width: 140
      },
      {
        label: '工单状态',
        prop: 'curStatus',
        width: 80
      },
      {
        label: '用户审核',
        prop: 'customerChecked',
        width: 80,
        render(h, { row }) {
          return row.customerChecked ? (
            <span>已审核</span>
          ) : (
            <span class="text-red-500">未审核</span>
          )
        }
      },
      {
        label: '设计师',
        prop: 'designerName',
        width: 140
      },
      {
        label: '设计文件路径',
        prop: 'designFsPath',
        copy: true
      },
      {
        label: '设计图',
        type: 'image',
        prop: 'designImage',
        image: {
          trigger: 'click'
        },
        width: 80
      },
      {
        label: '刀版合作商',
        prop: 'designOutgoShop'
      },
      {
        label: '历史大版号',
        prop: 'oldTypesetInfo'
      }
    ]
    return nemuData
  }),
  { showOverflowTooltip: true, id: 'erpFileDesign' }
)

function deleteRow(row) {
  ElMessageBox({
    title: '删除订单',
    message: '确认要删除该订单吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const [err, res] = await to(
          DesignAPI.delBatchDesign([row.flowDesignId])
        )
        if (err) return
        tableData.value = tableData.value.filter(
          (i) => i.flowDesignId !== row.flowDesignId
        )
        instance.confirmButtonLoading = false
        ElMessage.success('删除成功')
        done()
      } else {
        done()
      }
    }
  })
}

function modify(row) {
  modifyDialog.value = true
  for (const key in modifyFormItem.modelForm) {
    modifyFormItem.modelForm[key] = row[key]
  }
}

async function uploadImage(opts, modelForm) {
  const res = await RootAPI.upload(opts.file)
  modelForm.designImage = res.urls
}
async function init() {
  await getConfig()
  // optsShop.value = configs.value.map((val) => {
  //   return {
  //     value: val.globalValue,
  //     label: val.globalValue
  //   }
  // })
  // if(currentSelect.value){
  //   tableRef.value.toggleRowSelection(currentSelect.value)
  // }
}
init()

async function modifyData() {
  const valid = await formRef.value.validate()
  if (!valid) return
  const index = tableData.value.findIndex(
    (i) => i.flowDesignId === modifyFormItem.modelForm.flowDesignId
  )
  const form = modifyFormItem.getModelForm()
  const res = await update(form)
  if (updateError.value) return
  tableData.value[index] = modifyFormItem.getModelForm()
  modifyDialog.value = false
  ElMessage.success('修改成功')
}

async function modifyChecked(row) {
  const res = await update({
    ...row,
    customerChecked: 1
  })
  if (updateError.value) return
  ElMessage.success('修改成功')
  const indexCur = tableData.value.findIndex(
    (val) => val.designCode === row.designCode
  )
  tableData.value[indexCur].customerChecked = 1
  modifyDialog.value = false
}

async function setNewData() {
  const valid = await formRef.value.validate()
  if (!valid) return
  const form = getModelForm()
  const res = await run({
    ...form,
    produceFlowId: props.produceFlowId
  })
  if (error.value) return
  tableData.value.push(getModelForm())
  ElMessage.success('创建成功')
  createDialog.value = false
  reset()
}

function getCurrent(row) {
  const indexTag = currentSelect.value.findIndex((val) => val === row)
  tableRef.value.toggleRowSelection(row, indexTag === -1)
}

function getSelection(row) {
  currentSelect.value = row
}

async function getDesign() {
  isTrue.value = false
  dialog.value = true
  currentSelect.value = []
  const res = await RequestAPI.getDesignData({ order: props.orderNo })
  dataSelect.value = res
  isTrue.value = true

  dataSelect.value.forEach((val) => {
    const curIndex = tableData.value.findIndex(
      (el) => el.designCode === val.designCode
    )
    if (curIndex > -1) {
      currentSelect.value.push(val)
    }
  })
  for (const item of currentSelect.value) {
    nextTick(() => {
      tableRef.value.toggleRowSelection(item, true)
    })
  }
}

function setTableData() {
  if (currentSelect.value) {
    currentSelect.value.forEach(async (element) => {
      const indexCur = tableData.value.findIndex(
        (val) => val.designCode === element.designCode
      )
      if (indexCur <= -1) {
        let body = { ...element, produceFlowId: props.produceFlowId }
        const res = await run(body)
        if (error.value) return
        tableData.value.push(body)
        emit('updateData')
      }
    })
  }
  dialog.value = false
}
</script>
<style>
.avatar-uploader .el-upload {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 128px;
  height: 128px;
  text-align: center;
}

.avatar-uploader .avatar {
  width: 128px;
  height: 128px;
  display: block;
}
</style>

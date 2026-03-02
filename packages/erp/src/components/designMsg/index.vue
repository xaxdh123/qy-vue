<template>
  <div>
    <div class="flex items-center mb-2" v-if="!props.isDetail">
      <slot name="tips"></slot>
      <div class="inline-flex text-right justify-end">
        <el-button
          type="primary"
          :loading="loading"
          @click="getDesign"
          :disabled="props.isDetail"
        >
          从点三抓取
        </el-button>
        <el-button
          type="primary"
          @click="
            () => {
              modelForm.designedTime = new Date()
              createDialog = true
            }
          "
          :disabled="props.isDetail"
        >
          新建
        </el-button>
      </div>
    </div>
    <div>
      <div
        v-if="
          tableData
            .map((i) => i.designCode)
            .some((j) => errorImageList.includes(j))
        "
      >
        <el-alert type="error" class="mb-1">请确认所有图片能正常打开</el-alert>
      </div>
      <qy-table :data="tableData" row-key="designCode" border v-if="!hidden">
        <cols />
        <el-table-column
          v-if="!props.isCover"
          label="操作"
          prop="designCode"
          fixed="right"
          width="200px"
          tooltip-effect="dark"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <div class="">
              <div class="flex flex-wrap">
                <el-button
                  v-hasPermi="['erp:create:dinggao']"
                  v-if="!row.customerChecked"
                  type="primary"
                  size="small"
                  @click="modifyChecked(row)"
                >
                  客户定稿
                </el-button>
                <el-button
                  type="success"
                  link
                  @click="modify(row)"
                  :disabled="props.isDetail"
                >
                  修改
                </el-button>
                <el-button
                  link
                  type="danger"
                  @click="deleteRow(row)"
                  :disabled="props.isDetail"
                >
                  删除
                </el-button>
              </div>
            </div>
          </template>
        </el-table-column>
      </qy-table>
    </div>
  </div>
  <qy-dialog
    v-model="dialog"
    title="选择数据"
    width="90%"
    @cancel="dialog = false"
    @confirm="setTableData"
  >
    <div class="flex justify-end mb-2">
      <el-input
        v-model="queryData"
        placeholder="请输入售后单号"
        class="w-[240px] mr-2"
      ></el-input>
      <el-button type="primary" @click="queryAfter">搜索</el-button>
    </div>
    <qy-table
      ref="tableRef"
      :data="data"
      row-key="designCode"
      border
      @row-click="getCurrent"
      @selection-change="getSelection"
    >
      <cols />
    </qy-table>
  </qy-dialog>
  <qy-dialog
    v-if="createDialog"
    v-model="createDialog"
    title="新建数据"
    width="610px"
    @cancel="createDialog = false"
    @confirm="setNewData"
  >
    <el-form
      label-width="110px"
      ref="formRef"
      :model="modelForm"
      v-bind="getFormProps()"
    >
      <formItems />
    </el-form>
  </qy-dialog>
  <qy-dialog
    v-if="modifyDialog"
    v-model="modifyDialog"
    title="修改数据"
    width="600px"
    @confirm="modifyData"
    @cancel="modifyDialog = false"
  >
    <el-form
      ref="formRef"
      label-width="110px"
      v-bind="getFormProps()"
      :model="modifyFormItem.modelForm"
    >
      <mfi />
    </el-form>
  </qy-dialog>
</template>
<script setup lang="jsx">
import { useRequest } from 'vue-request'
import { RootAPI } from '@/api/system'
import { DesignAPI, FlowAPI, RequestAPI } from '@api/index'
import { useConfig } from '@/hooks'
import dayjs from 'dayjs'
import {
  ElImage,
  ElMessage,
  ElUpload,
  ElIcon,
  ElSelect,
  ElMessageBox
} from 'element-plus'
import { useFormItem } from '@/hooks'
// import Deal from '@packages/erp/src/views/design/component/addDeal.vue'
// import Deal from '../../views/design/component/addDeal.vue'
import Deal from '@/components/upLoadFile'
import { usePaginationSelect, useCol, useCreateInstance } from '@qiyin/hooks'
import uploadImage from '@qiyin/components/imageUpload'
import to from 'await-to-js'
import { getCurrentInstance, watch } from 'vue'
import { uniqBy } from 'lodash-es'
import SelectUser from '@/components/SelectDesigner'
import useUserStore from '@/store/modules/user'
import { storeToRefs } from 'pinia'

const userStore = useUserStore()
const { name } = storeToRefs(userStore)
const queryData = ref()
const props = defineProps({
  orderNo: {
    type: String,
    default: ''
  },
  design: {
    type: Array,
    default: () => []
  },
  produceFlowId: {
    type: Number,
    default: 0
  },
  /**
   *   props.Edit 为true 即为在 修改数据或新建数据的时候就调用接口
   */
  isEdit: {
    type: Boolean,
    default: false
  },
  /**
   *   是否为详情
   */
  isDetail: {
    type: Boolean,
    default: false
  },
  isCover: {
    type: Boolean,
    default: false
  },
  hidden: {
    type: Boolean,
    default: false
  },
  isOrder: {
    type: Boolean,
    default: true
  }
})
const formRef = ref(null)
const { mapping, configs, getConfig } = useConfig(26)
const tableRef = ref(null)
const dialog = ref(false)
const createDialog = ref(false)
const modifyDialog = ref(false)
const currentSelect = ref([])
const errorImageList = ref([])
const tableData = ref(props.design)
const optsShop = ref([])
const opts = ref([
  { label: '待分配', value: '待分配' },
  { label: '待设计', value: '待设计' },
  { label: '设计中', value: '设计中' },
  { label: '已初稿', value: '已初稿' },
  { label: '已定稿', value: '已定稿' },
  { label: '已取消', value: '已取消' },
  { label: '已完成', value: '已完成' }
])

const emit = defineEmits(['updateData'])

watch(
  () => props.design,
  (val) => {
    if (props.isOrder) {
      tableData.value = (val || []).map((item) => ({
        ...item,
        flowDesignId: ''
      }))
    }
  },
  { deep: true, immediate: true }
)

const getFormModel = (fn) => {
  let data = [
    {
      label: '设计编号',
      key: 'designCode',
      type: 'string',
      rules: [
        {
          required: true,
          message: '请填写设计编号',
          trigger: 'change'
        }
      ]
    },
    {
      label: '当前状态',
      key: 'curStatus',
      type: 'select',
      value: '已完成',
      options: opts.value,
      rules: [
        {
          required: true,
          message: '请选择当前状态',
          trigger: 'change'
        }
      ]
    },
    {
      label: '客户审核',
      key: 'customerChecked',
      type: 'select',
      value: 1,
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
          message: '请选择客户审核',
          trigger: 'change'
        }
      ]
    },
    {
      label: '设计师',
      key: 'designerName',
      type: 'string',
      value: name.value,
      props: {
        readonly: true,
        onClick: () => {
          createInstance((destroy) => {
            return (
              <SelectUser
                open={true}
                onClose={destroy}
                onSave={([user]) => {
                  fn?.(user)
                  destroy()
                }}
              ></SelectUser>
            )
          })
        }
      },
      rules: [
        {
          required: true,
          message: '请输入设计师',
          trigger: 'blur'
        }
      ]
    },
    {
      label: '设计师id',
      key: 'designerId',
      type: 'string',
      props: {
        readonly: true,
        onClick: () => {
          createInstance((destroy) => {
            return (
              <SelectUser
                open={true}
                onClose={destroy}
                onSave={([user]) => {
                  fn?.(user)
                  destroy()
                }}
              ></SelectUser>
            )
          })
        }
      },
      rules: [
        {
          required: true,
          message: '请输入设计师id',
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
          <uploadImage
            class="ml-2 !w-[128px] !h-[128px]"
            modelValue={modelForm.designImage}
            onSuccessUpload={(data) => {
              modelForm.designImage = data[0]?.url ? data[0]?.url : ''
            }}
          />
          // <ElUpload
          //   class="avatar-uploader"
          //   show-file-list={false}
          //   http-request={(opts) => uploadImage(opts, modelForm)}
          // >
          //   {modelForm.designImage ? (
          //     <img src={modelForm.designImage} class="avatar" />
          //   ) : (
          //     <ElIcon class="avatar-uploader-icon">
          //       <Plus />
          //     </ElIcon>
          //   )}
          // </ElUpload>
        )
      },
      rules: [
        {
          required: true,
          message: '请上传设计图',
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
          message: '请填写设计时间',
          trigger: 'blur'
        }
      ]
    },
    {
      label: '刀版商',
      key: 'designOutgoShop',
      type: 'select',
      props: {
        clearable: true,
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
  if (props.isEdit) {
    data.unshift({
      label: 'ID',
      key: 'flowDesignId',
      type: 'string',
      props: {
        disabled: true
      }
    })
  }

  return data
}

const { modelForm, formItems, formItem, getModelForm, reset, getFormProps } =
  useFormItem(
    getFormModel((user) => {
      modelForm.designerName = user.userName
      modelForm.designerId = user.userId
    })
  )
const { formItems: mfi, ...modifyFormItem } = useFormItem(
  getFormModel((user) => {
    modifyFormItem.modelForm.designerName = user.userName
    modifyFormItem.modelForm.designerId = user.userId
  })
)
const { run, loading, data } = useRequest(FlowAPI.getDesignData)
const { run: uploadRun } = useRequest(RootAPI.upload)

const {
  run: runEdit,
  loading: loadingEdit,
  data: dataEdit,
  error: errorEdit
} = useRequest(DesignAPI.saveDesign)
const {
  run: update,
  loading: updateLoading,
  error: updateError
} = useRequest(DesignAPI.updateDesign)

const createInstance = useCreateInstance(getCurrentInstance())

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
        label: '设计单号',
        prop: 'designCode'
      },
      {
        label: '设计时间',
        prop: 'designedTime',
        render(h, { row }) {
          if (!row.designedTime) return ''
          return dayjs(row.designedTime).format('YYYY-MM-DD HH:mm:ss')
        }
      },
      {
        label: '工单状态',
        prop: 'curStatus',
        render(h, { row }) {
          return errorImageList.value.includes(row.designCode) ? (
            <span class="text-red-500">无法打开</span>
          ) : (
            <span>{row.curStatus}</span>
          )
        }
      },

      {
        label: '设计师',
        prop: 'designerName'
      },
      {
        label: '设计图',
        type: 'image',
        prop: 'designImage',
        image: {
          size: 64,
          compressor: {
            w: 64,
            h: 64
          },
          onError({ row }, col) {
            errorImageList.value.push(row.designCode)
          }
        }
      },
      {
        label: '设计文件路径',
        prop: 'designFsPath',
        copy: true,
        render(h, { row }) {
          return (
            <div>
              <div class="text-blue-500 cursor-pointer underline" onClick={() => {
                window.open(row.designFsPath)
              }}>{row.designFsPath}</div>
            </div>
          )
        }
      },
      {
        label: '客户审核',
        prop: 'customerChecked',
        render(h, { row }) {
          return row.customerChecked ? (
            <span>已审核</span>
          ) : (
            <span class="text-red-500">未审核</span>
          )
        }
      },
      {
        label: '刀版商',
        prop: 'designOutgoShop'
      },
      {
        label: '历史大版号',
        prop: 'oldTypesetInfo',
        fixed: 'right',
        type: 'edit-input',
        onInput({ row }) {
          modifyChecked(row)
        }
      }
    ]
    return nemuData
  }),
  { showOverflowTooltip: true, id: 'erpFileDesignCreat' }
)

async function queryAfter() {
  const [err, res] = await to(
    RequestAPI.getSjOrderByOrderCode({
      orderCode: queryData.value
    })
  )
  if (!err) {
    data.value = uniqBy(
      [...data.value, ...res].filter((val) => val),
      'designCode'
    )
  }
}

async function init() {
  await getConfig()
}
init()
function getCurrent(row) {
  const indexTag = currentSelect.value.findIndex((val) => val === row)
  tableRef.value.toggleRowSelection(row, indexTag === -1)
}

function getSelection(row) {
  currentSelect.value = row
}

function deleteRow(row) {
  if (props.isEdit) {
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
            DesignAPI.delDesignRelation({
              produceFlowId: props.produceFlowId,
              flowChildInfoId: row.flowDesignId
            })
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
  } else {
    tableData.value = tableData.value.filter(
      (i) => i.designCode !== row.designCode
    )
  }
}

function modify(row) {
  modifyDialog.value = true
  for (const key in modifyFormItem.modelForm) {
    modifyFormItem.modelForm[key] = row[key]
  }
}

async function modifyChecked(row) {
  // 客户审核
  if (props.isEdit) {
    const res = await update({
      ...row,
      customerChecked: 1,
      produceFlowId: props.produceFlowId,
      updateDesignRecord: {
        customerChecked: {
          name: '客户审核',
          oldValue: row.customerChecked,
          newValue: 1
        }
      }
    })
    if (updateError.value) return
    ElMessage.success('修改成功')
    const indexCur = tableData.value.findIndex(
      (val) => val.designCode === row.designCode
    )
    tableData.value[indexCur].customerChecked = 1
  } else {
    const indexCur = tableData.value.findIndex(
      (val) => val.designCode === row.designCode
    )
    tableData.value[indexCur].customerChecked = 1
  }

  modifyDialog.value = false
}

async function getDesign() {
  if (!props.orderNo) return ElMessage.warning('请输入订单编号')

  await run({ order: props.orderNo })

  nextTick(() => {
    if (tableData.value.length) {
      tableData.value.forEach((val) => {
        if (
          data.value.findIndex((item) => item.designCode === val.designCode) <=
          -1
        ) {
          data.value.push(val)
        }
      })
      data.value
    }
    for (const item of currentSelect.value) {
      const row = data.value.find((i) => i.designCode == item.designCode)
      tableRef.value.toggleRowSelection(row, true)
    }
    dialog.value = true
  })
}

async function uploadImage1(opts, modelForm) {
  const res = await uploadRun(opts.file)
  modelForm.designImage = res.urls
}

function setTableData() {
  if (props.isEdit) {
    if (currentSelect.value) {
      currentSelect.value.forEach(async (element) => {
        const indexCur = tableData.value.findIndex(
          (val) => val.designCode === element.designCode
        )
        if (indexCur <= -1) {
          let body = {
            ...element,
            produceFlowId: props.produceFlowId
          }
          const res = await runEdit(body)
          if (errorEdit.value) return
          tableData.value.push(body)
          emit('updateData')
        }
      })
    }
    dialog.value = false
  } else {
    currentSelect.value = tableRef.value.getSelectionRows()
    if (!currentSelect.value) return ElMessage.warning('请先选择一条数据')
    tableData.value = currentSelect.value.map((val) => {
      return {
        ...val,
        customerChecked: val.curStatus === '已提交' ? 1 : 0
      }
    })
    emit('updateData')
    dialog.value = false
  }
}

async function modifyData() {
  const valid = await formRef.value.validate()
  if (!valid) return
  let updateDesignRecord = []
  if (props.isEdit) {
    const index = tableData.value.findIndex(
      (i) => i.flowDesignId === modifyFormItem.modelForm.flowDesignId
    )
    const getForm = modifyFormItem.getModelForm()
    const formModel = modifyFormItem.model
    for (const key in getForm) {
      if (getForm[key] !== tableData.value[index][key]) {
        updateDesignRecord.push([
          key,
          {
            name: formModel.find((val) => val.key === key).label,
            oldValue: tableData.value[index][key],
            newValue: getForm[key]
          }
        ])
      }
    }
    updateDesignRecord = Object.fromEntries(updateDesignRecord)
    const res = await update({
      ...getForm,
      produceFlowId: props.produceFlowId,
      updateDesignRecord
    })
    if (updateError.value) return
    tableData.value[index] = modifyFormItem.getModelForm()
    ElMessage.success('修改成功')
  } else {
    const index = tableData.value.findIndex(
      (i) => i.designCode === modifyFormItem.modelForm.designCode
    )
    tableData.value[index] = modifyFormItem.getModelForm()
  }
  modifyDialog.value = false
}
const route = useRoute()

async function setNewData() {
  const valid = await formRef.value.validate()
  if (!valid) return
  if (props.isEdit) {
    const form = getModelForm()
    const res = await runEdit({
      ...form,
      produceFlowId: props.produceFlowId
    })
    if (errorEdit.value) return
    tableData.value.push({
      ...getModelForm(),
      flowDesignId: res.data.flowDesignId
    })
    ElMessage.success('创建成功')
  } else {
    tableData.value.push(getModelForm())
  }
  createDialog.value = false
  reset()
}
</script>
<style scoped>
.avatar-uploader .el-upload {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px !important;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px !important;
  color: #8c939d;
  width: 128px !important;
  height: 128px !important;
  text-align: center;
}

.avatar-uploader .avatar {
  width: 128px !important;
  height: 128px !important;
  display: block;
}
</style>

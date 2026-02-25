<template>
  <div>
    <div class="flex items-center justify-between" v-show="!props.isDetail">
      <slot name="tips"></slot>
      <div class="flex text-right w-full justify-end">
        <el-button
          type="primary"
          size="small"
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
      <qyTable
        :data="tableData"
        border
        :headerFont="'10px'"
        v-show="(!hidden && typeHidden) || tableData.length"
      >
        <cols />
        <el-table-column
          v-if="!props.isCover"
          label="操作"
          prop="designCode"
          fixed="right"
          width="180px"
          tooltip-effect="dark"
          show-overflow-tooltip
        >
          <template #default="{ row, $index }">
            <div>
              <el-button
                type="primary"
                v-if="!row.customerChecked"
                @click="modifyChecked(row)"
              >
                定稿
              </el-button>
              <el-button
                type="success"
                link
                @click="modify(row, $index)"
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
              <!-- <el-button
                link
                type="danger"
                @click="addDeal(row)"
                :disabled="props.isDetail"
              >
                上传
              </el-button> -->
            </div>
          </template>
        </el-table-column>
      </qyTable>
    </div>
  </div>
  <qyDialog
    v-if="createDialog"
    v-model="createDialog"
    title="新建数据"
    width="94vw"
    @cancel="createDialog = false"
    @confirm="setNewData"
  >
    <el-form
      label-width="90px"
      ref="formRef"
      :model="modelForm"
      label-position="top"
      v-bind="getFormProps()"
      class="grid grid-cols-2 gap-x-1"
    >
      <form-item
        v-for="i in form.filter((item) => item.key !== 'flowDesignId')"
        :key="i.key"
        :prop="i.key"
        :class="item?.key == 'designImage' ? 'col-span-2' : ''"
      />
    </el-form>
  </qyDialog>
  <qyDialog
    v-if="modifyDialog"
    v-model="modifyDialog"
    title="修改数据"
    width="600px"
    @confirm="modifyData"
    @cancel="modifyDialog = false"
  >
    <el-form
      :ref="
        (el) => {
          formRef = el
        }
      "
      label-width="100px"
      v-bind="getFormProps()"
      :model="modifyFormItem.modelForm"
      class="grid grid-cols-2"
      :class="item?.key == 'designImage' ? 'col-span-2' : ''"
    >
      <mfi />
    </el-form>
  </qyDialog>
</template>
<script setup lang="jsx">
import qyDialog from '@lib/ludan/components/qyDialog'
import qyTable from '@lib/ludan/components/qyTable'
import { useRequest } from 'vue-request'
import { DesignAPI, FlowAPI, RequestAPI, GlobalAPI } from '@/api/index'
import { RootAPI } from '@lib/api/system'
import Deal from '@lib/ludan/components/upLoadFile'
import { emitter } from './../../Transform/mitt'
import dayjs from 'dayjs'
import { ElMessage, ElMessageBox, ElForm } from 'element-plus'
import { useFormItem, useCol, useCreateInstance } from '@lib/hooks'
import uploadImage from '@lib/ludan/components/imageUpload'
import to from 'await-to-js'
import { getCurrentInstance, ref, watch } from 'vue'
import { uniqBy } from 'lodash-es'

const name = ref()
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
  }
})

const typeHidden = ref(false)
const plateList = ref([])
const formRef = ref(null)
const tableRef = ref(null)
const dialog = ref(false)
const createDialog = ref(false)
const modifyDialog = ref(false)
const detailIndex = ref()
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
  () => {
    console.log(props.design)

    tableData.value = props.design.map((val) => {
      return {
        ...val,
        flowDesignId: ''
      }
    })
  }
)
console.log('emitter', emitter)
emitter.on('mark', (data) => {
  // console.log('mark', (data))
  typeHidden.value = !data.includes('GC-FLOW-NEW')
})
const form = computed(() => {
  let data = [
    {
      label: '设计编号',
      key: 'designCode',
      type: 'string',
      props: {
        size: 'small'
      },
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
      props: {
        size: 'small'
      },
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
      props: {
        size: 'small'
      },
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
        size: 'small'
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
      label: '文件路径',
      key: 'designFsPath',
      type: 'string',
      props: {
        size: 'small'
      },
      rules: [
        {
          required: true,
          message: '请输入设计文件路径',
          trigger: 'blur'
        }
      ]
    },
    {
      label: '设计时间',
      key: 'designedTime',
      type: 'date',
      props: {
        type: 'datetime',
        size: 'small'
      },
      rules: [
        {
          required: true,
          message: '设计时间',
          trigger: 'blur'
        }
      ]
    },
    {
      label: '刀版商',
      key: 'designOutgoShop',
      type: 'select',
      props: {
        size: 'small',
        placeholder: '请选择实际外发的厂商，若无可不填'
      },
      options: computed(() => {
        return plateList.value.map((i) => ({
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
        size: 'small',
        placeholder: '客户返单时输入历史设计的大版号，若无可不填'
      }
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
        )
      },
      rules: [
        {
          required: true,
          message: '请上传设计图',
          trigger: 'blur'
        }
      ]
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
})

const { modelForm, formItems, formItem, getModelForm, reset, getFormProps } =
  useFormItem(form)
const { formItems: mfi, ...modifyFormItem } = useFormItem(form)

const { run, loading, data } = useRequest(FlowAPI.getDesignData, {
  manual: true,
  ready: false
})
const { run: uploadRun } = useRequest(RootAPI.upload, {
  manual: true,
  ready: false
})

const {
  run: runEdit,
  loading: loadingEdit,
  data: dataEdit,
  error: errorEdit
} = useRequest(DesignAPI.saveDesign, {
  manual: true,
  ready: false
})
const {
  run: update,
  loading: updateLoading,
  error: updateError
} = useRequest(DesignAPI.updateDesign, {
  manual: true
})

const createInstance = useCreateInstance(getCurrentInstance())

defineExpose({
  tableData
})
async function getConfig() {
  let [err, res] = await to(GlobalAPI.getConfig({ num: 26 }))
  if (!err) {
    plateList.value = res?.data
  }
}
const { cols, updateCol } = useCol(
  computed(() => {
    let nemuData = [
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
        label: '文件路径',
        prop: 'designFsPath',
        copy: true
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
        type: 'edit-input',
        onInput({ row }) {
          modifyChecked(row)
        }
      }
    ]
    return nemuData
  }),
  { showOverflowTooltip: true }
)

function addDeal(data) {
  const { destroy } = createInstance(
    <Deal
      open
      title="上传列表"
      data={data}
      onClose={() => {
        destroy()
      }}
      onAdd={() => {
        {
          /* getList() */
        }
        destroy()
      }}
    />
  )
}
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
  } else {
    tableData.value = tableData.value.filter(
      (i) => i.designCode !== row.designCode
    )
  }
}

function modify(row, index) {
  detailIndex.value = index
  modifyDialog.value = true
  for (const key in modifyFormItem.modelForm) {
    modifyFormItem.modelForm[key] = row[key]
  }
}

async function modifyChecked(row) {
  // 客户审核
  if (props.isEdit) {
    // for (const key in getForm) {
    //   if (getForm[key] !== orderDetail.value[key]) {
    //     updateDesignRecord.push([
    //       key,
    //       {
    //         name: getLabel.find((val) => val.key === key).label,
    //         oldValue: orderDetail.value[key],
    //         newValue: getForm[key]
    //       }
    //     ])
    //   }
    // }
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

async function modifyData() {
  const valid = await formRef.value.validate()
  if (!valid) return
  let updateDesignRecord = []
  // console.log('221', props.isEdit)
  if (props.isEdit) {
    const index = tableData.value.findIndex(
      (i) => i.flowDesignId === modifyFormItem.modelForm.flowDesignId
    )
    const getForm = modifyFormItem.getModelForm()
    for (const key in getForm) {
      if (getForm[key] !== tableData.value[index][key]) {
        updateDesignRecord.push([
          key,
          {
            name: form.value.find((val) => val.key === key).label,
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
    // const index = tableData.value.findIndex(
    //   (i) => i.designCode === modifyFormItem.modelForm.designCode
    // )
    console.log(detailIndex.value, modifyFormItem.getModelForm())
    tableData.value[detailIndex.value] = modifyFormItem.getModelForm()
  }
  modifyDialog.value = false
}
// const route = useRoute()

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
    console.log(tableData.value, 2)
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

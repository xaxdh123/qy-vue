<template>
  <div>
    <div v-compute>
      <el-form size="small" v-bind="getFormProps()" ref="formRef">
        <div class="flex flex-wrap space-x-4">
          <formItem prop="shopList" @keydown.enter="handleQuery" />
          <formItem prop="conditions" @keydown.enter="handleQuery" />
          <formItem prop="patType" @keydown.enter="handleQuery" />
          <formItem prop="createTime" @keydown.enter="handleQuery" />
          <el-button type="primary" class="w-15 ml-2" @click="handleQuery">
            查询
          </el-button>
        </div>
      </el-form>
    </div>
    <div v-compute class="flex justify-end mb-2">
      <div class="flex items-center space-x-2">
        <el-button type="primary" plain @click="dealDetail(0)">
          新增
        </el-button>
        <el-button
          plain
          type="danger"
          :disabled="selection.length === 0"
          @click="deleteList"
        >
          批量删除
        </el-button>
      </div>
    </div>
    <wrapper>
      <qy-table
        ref="tableRef"
        v-compute.target
        v-loading="loading"
        :data="list"
        border
        height="100%"
        tooltip-effect="dark"
        row-key="patId"
        @selection-change="handleSelect"
      >
        <cols />
      </qy-table>
    </wrapper>
    <Pagination
      v-show="total > 0"
      v-model:page="query.page"
      v-model:limit="query.pageSize"
      v-compute
      :total="total"
      @pagination="handleQuery"
    />
  </div>
</template>

<script setup lang="jsx" name="Pat">
import qyDialog from '@qiyin/components/qyDialog'
import editComponent from './edit/index.vue'
import addOrder from './addOrder/index.vue'

import printComponent from './print/index.vue'
import { patType } from './config.js'
import printJs from 'print-js'
import html2canvas from 'html2canvas'
import {
  useCol,
  useFormItem,
  useHeight,
  useOperateMode,
  useCreateInstance
} from '@qiyin/hooks'
import { PatAPI } from '@api/index'
import Pagination from '@qiyin/components/Pagination'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import { ElMessageBox, ElMessage } from 'element-plus'
import { timeFormat, YYYYMMDD } from '@qiyin/utils'
import SelectStaffByRole from '@qiyin/components/SelectStaffByRole/index.vue'
import { ref, reactive, nextTick } from 'vue'
import useUserStore from '@/store/modules/user'
import to from 'await-to-js'

const userStore = useUserStore()

const list = ref([])
const total = ref(0)
const tableRef = ref(null)
const loading = ref(false)
const loadingStatus = ref(false)
const printRef = ref()
const btnLoading = ref(false)

const router = useRouter()
const editRef = ref(null)
const addOrderRef = ref(null)
const shopList = ref([])
const query = reactive({
  page: 1,
  pageSize: 20
})
const selection = ref([])

const { wrapper, vCompute } = useHeight()

const { modelForm, formItems, formItem, reset, getFormProps } = useFormItem([
  {
    type: 'select',
    label: '店铺',
    key: 'shopList',
    value: [],
    options: computed(() => {
      return shopList.value?.map((i) => ({
        label: i.shopName,
        value: i.shopName
      }))
    }),
    props: {
      'collapse-tags': true,
      multiple: true,
      clearable: true,
      placeholder: '请选择店铺',
      filterable: true
    }
  },
  {
    label: '关键词',
    key: 'conditions',
    type: 'string'
  },
  {
    type: 'select',
    label: '类型',
    key: 'patType',
    options: computed(() => {
      return patType
    }),
    props: {
      clearable: true,
      placeholder: '请选择类型'
    }
  },
  {
    label: '创建时间',
    key: 'createTime',
    type: 'date',
    props: {
      type: 'datetimerange'
    }
  }
  // {
  //   label: '创建人',
  //   key: 'createIdList',
  //   render(h, { modelForm, Component }) {
  //     return (
  //       <SelectStaffByRole
  //         v-model={modelForm.createIdList}
  //         nomalRole={'manager'}
  //         onDone={handleQuery}
  //       ></SelectStaffByRole>
  //     )
  //   }
  // },
])
const { cols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      label: '文案图',
      width: 300,
      type: 'image',
      image: {
        formatter(data = []) {
          return Array.isArray(data) ? data.map((i) => i?.patImg) : []
        },
        size: 64,
        compressor: {
          w: 64,
          h: 64
        },
        placeholder: true
      },
      prop: 'patImgRel'
    },
    {
      label: '类型',
      prop: 'patType',
      width: 100,
      render(h, { row }) {
        return (
          <div>
            {
              patType.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.patType]
            }
          </div>
        )
      }
    },
    {
      label: '文案号',
      width: 260,
      prop: 'patNo',
      copy: true
    },
    {
      label: '客户旺旺',
      width: 180,
      copy: true,
      prop: 'systemOrderCustomer'
    },
    {
      label: '店铺',
      width: 180,
      copy: true,
      prop: 'patShop'
    },
    {
      label: '订单列表',
      prop: 'orderRelList',
      width: 200,
      render(h, { row, $index }) {
        return Array.isArray(row.orderRelList)
          ? row.orderRelList.map((item) => (
              <span>
                <ElButton
                  link
                  type="primary"
                  class="underline"
                  onClick={() => {
                    router.push({
                      name: ROUTE_NAME_ENUM.DSPRODUCE_ORDER_DETAIL,
                      query: { systemOrderNo: item.thirdOrderNo }
                    })
                  }}
                  key={item.systemOrderId}
                >
                  {item.thirdOrderNo}
                </ElButton>
                {$index < row.orderRelList.length && <br />}
              </span>
            ))
          : null
      }
    },
    {
      label: '备注',
      width: 200,
      copy: true,
      prop: 'remark'
    },
    {
      label: '创建人',
      width: 100,
      prop: 'createName'
    },
    {
      label: '创建时间',
      width: 160,
      formatter: timeFormat,
      prop: 'createTime'
    },
    {
      label: '操作',
      type: 'menu',
      width: 80,
      fixed: 'right',
      menus: [
        {
          label: '修改专利',
          async function({ row }) {
            dealDetail(row.patId)
          }
        },
        {
          label: '打印图片',
          async function({ row }) {
            doPrintFun(row)
          }
          // controlProps: (row) => {
          //   return {
          //     disabled: row.patImgRel.length > 0
          //   }
          // }
        },
        {
          label: '新增订单',
          async function({ row }) {
            addPatOrder(row.patId)
          }
        },
        {
          label: '删除专利',
          async function({ row }) {
            ElMessageBox({
              title: '删除',
              message: '确认要删除吗？',
              type: 'warning',
              showCancelButton: true,
              confirmButtonText: '确认',
              cancelButtonText: '取消',
              beforeClose: async (action, instance, done) => {
                if (action === 'confirm') {
                  // instance.confirmButtonLoading = true
                  // instance.confirmButtonText = '删除中...'
                  const [err, res] = await to(PatAPI.removePat([row.patId]))
                  if (!err) {
                    ElMessage.success('删除成功')
                    handleQuery()
                    done()
                  } else {
                    ElMessage.error(res.msg)
                  }
                  // instance.confirmButtonLoading = false
                } else {
                  done()
                }
              }
            })
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true
  }
)
const createInstance = useCreateInstance()
async function saveFatData(patId, destroy) {
  if (patId) {
    btnLoading.value = false
    const [err, res] = await to(
      PatAPI.updatePat(editRef.value.getFormData(), patId)
    )
    if (!err) {
      ElMessage.success('编辑成功')
      handleQuery()
    } else {
      ElMessage.error(res.msg)
    }
  } else {
    btnLoading.value = false
    const [err1, res1] = await to(PatAPI.savePat(editRef.value.getFormData()))
    if (!err1) {
      ElMessage.success('新增成功')
      handleQuery()
    } else {
      ElMessage.error(res1.msg)
    }
  }
  destroy()
}
async function handleQuery(pagination) {
  if (
    !['admin', 'manageAll', 'aftersaler', 'RAudit'].some((i) =>
      userStore.roles.includes(i)
    ) &&
    modelForm.shopList.length == 0
  ) {
    return ElMessage.error('店铺不能为空')
  }
  loading.value = true
  query.page = pagination?.page || query.page
  const [err, res] = await to(
    PatAPI.getPatList({
      ...query,
      patType: modelForm.patType,
      shopList: modelForm.shopList,
      conditions: modelForm.conditions,
      createIdList: modelForm.createIdList,
      createStartTime: modelForm.createTime?.length
        ? YYYYMMDD(modelForm.createTime[0])
        : '',
      createEndTime: modelForm.createTime?.length
        ? YYYYMMDD(modelForm.createTime[1])
        : ''
    })
  )
  if (res) {
    list.value = res?.data?.records || []
    total.value = res?.data?.total || 0
    // tableRef.value.doLayout()
  }
  loading.value = false
}

async function handleReset() {
  reset()
  modelForm.createIdList = []
  handleQuery()
}
function handleSelect(select) {
  selection.value = select
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await PatAPI.removePat(selection.value.map((i) => i.patId))
    if (res.code === 200) {
      ElMessage.success('批量删除成功')
      query.page = 1
      handleQuery()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}
function addPatOrder(patId) {
  const { destroy } = createInstance(
    <qyDialog
      width={'400px'}
      modelValue={true}
      confirmProps={computed(() => ({
        loading: btnLoading.value
      }))}
      show-fullscreen={false}
      title="添加订单"
      onCancel={() => destroy()}
      onConfirm={async () => {
        const validNodes = await addOrderRef.value.getOrderRefStatus()
        if (validNodes) {
          btnLoading.value = true
          saveFatOrder(patId, destroy)
        }
      }}
    >
      <addOrder ref={addOrderRef} patId={patId} />
    </qyDialog>
  )
}
async function saveFatOrder(patId, destroy) {
  const [err, res] = await to(
    PatAPI.saveBatchPatOrderRel([{ ...addOrderRef.value.getFormData(), patId }])
  )
  if (!err) {
    ElMessage.success('添加成功')
    handleQuery()
  } else {
    ElMessage.error(res.msg)
  }
  btnLoading.value = false
  destroy()
}

function rotateBase64Image(base64, rotateDegrees) {
  const index = imgList.value.findIndex((i) => i.img === base64)
  return new Promise((resolve, reject) => {
    var img = new Image()
    img.onload = function () {
      // 创建Canvas元素
      var canvas = document.createElement('canvas')
      var ctx = canvas.getContext('2d')

      // 计算旋转后的尺寸
      var maxDim = Math.max(img.width, img.height)
      canvas.width = maxDim
      canvas.height = maxDim

      // 将图片旋转指定的角度
      ctx.translate(maxDim / 2, maxDim / 2)
      ctx.rotate((rotateDegrees * Math.PI) / 180)
      ctx.drawImage(img, -img.width / 2, -img.height / 2, img.width, img.height)

      // 将Canvas的内容转换回Base64编码的图片
      var rotatedBase64 = canvas.toDataURL()
      imgList.value[index].img = rotatedBase64
      resolve(rotatedBase64)
    }
    img.src = base64
  })
  // 创建一个Image对象
}
//  进行 打印
function doPrintFun(row) {
  let imgList = []
  console.log(row.patImgRel.length, 222)
  if (row.patImgRel.length) {
    row.patImgRel.map((item) => {
      imgList.push({
        ...item,
        patNo: row.patNo
      })
    })
  } else {
    return
  }
  const { destroy } = createInstance(
    <qyDialog
      title="打印"
      width="700"
      modelValue={true}
      show-fullscreen
      confirmProps={computed(() => ({
        loading: loadingStatus.value
      }))}
      onConfirm={async () => {
        loadingStatus.value = true

        setTimeout(async () => {
          await printRef.value.print()
          loadingStatus.value = false
        }, 100)
      }}
    >
      <printComponent ref={(el) => (printRef.value = el)} imgs={imgList} />
    </qyDialog>
  )
}
function handlePrint() {
  let de = document.querySelector(`.img-print`)

  const config = {
    imageTimeout: 60000,
    useCORS: true,
    width: de.offsetWidth,
    height: de.offsetHeight,
    scrollX: 0,
    scrollY: 0,
    x: 0,
    y: 0
  }
  html2canvas(de, config).then((canvas) => {
    let dataURL = canvas.toDataURL('image/png')
    printJs({
      printable: dataURL,
      style: '@page {size: A4; margin: 0.3cm;};',
      type: 'image'
    })
  })
}
function dealDetail(patId = null) {
  const title = patId ? '编辑' : '新增'
  const { destroy } = createInstance(
    <qyDialog
      width={'80vw'}
      modelValue={true}
      confirmProps={computed(() => ({
        loading: btnLoading.value
      }))}
      show-fullscreen={false}
      title={title}
      onCancel={() => destroy()}
      onConfirm={async () => {
        const validNodes = await editRef.value.getFirstValidNode()
        if (validNodes) {
          btnLoading.value = true
          saveFatData(patId, destroy)
        }
      }}
    >
      <editComponent patId={patId} ref={editRef} />
    </qyDialog>
  )
}
async function init() {
  await userStore.getUserShops()
  shopList.value = userStore.shops
  if (
    !['admin', 'manageAll', 'aftersaler'].some((i) =>
      userStore.roles.includes(i)
    )
  ) {
    if (shopList.value?.length > 0) {
      modelForm.shopList = shopList.value.map((i) => i.shopName)
    }
  }
  handleQuery()
}
init()
</script>
<style>
.el-table .warning-row {
  --el-table-tr-bg-color: var(--el-color-error-light-9);
}

.el-table .success-row {
  --el-table-tr-bg-color: var(--el-color-success-light-9);
}
</style>

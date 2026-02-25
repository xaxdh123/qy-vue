<template>
  <div class="relative w-full" :style="{
    '--el-border-color-light': '#2289ff16'
  }">
    <!-- 标签区 -->
    <el-tabs v-if="forms.length && !showTableStatus" v-model="active" type="card" @tab-click="tabClick"
      class="relative overflow-hidden [&_.el-tabs\_\_nav-wrap]:z-[500] [&_.el-tabs\_\_header]:!mb-0 [&_.el-tabs\_\_header]:pl-0 [&_.el-tabs\_\_header]:pl-14 [&_.el-tabs\_\_item.is-active]:bg-[#2289ff16]">
      <span v-for="(form, index) in forms">
        <el-tab-pane v-if="!form.parentIndex" :name="form.index" :key="form.index" :style="{
          '--el-tabs-header-height': 'auto'
        }">
          <template #label>
            <div class="flex items-center space-x-1" :key="renderKey">
              <div class="flex flex-col">
                <div class="text-center !text-[11px] h-[12px]" v-if="form.status" :style="{
                  color: statusMapping[form.status].color
                }">
                  {{ statusMapping[form.status].label }}
                </div>
                <div class="flex items-center justify-center relative">
                  <span class=" max-w-[120px] text-[14px] overflow-hidden">{{ form.form.finishedProductName ?? '未命名' }}</span>

                  <el-dropdown trigger="click">
                    <div
                      class="ml-1 h-[20px] cursor-pointer p-0.5 flex items-center justify-center hover:text-blue-400">
                      <el-icon :size="14">
                        <MoreFilled />
                      </el-icon>
                    </div>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item @click="copyHandle(form)" v-if="!form.children.length">复制</el-dropdown-item>
                        <el-dropdown-item v-if="forms.length !== 1 && !form.children.length"
                          @click="removeHandle(form.index)">删除</el-dropdown-item>
                        <el-dropdown-item @click="mergeHandle(form, 1)"
                          v-if="!form.children.length">合并</el-dropdown-item>
                        <el-dropdown-item @click="mergeHandle(form, 2)"
                          v-if="form.children.length">编辑组合</el-dropdown-item>
                        <el-dropdown-item @click="deleteHandle(form)"
                          v-if="form.children.length">删除组合</el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </div>
              </div>
            </div>
          </template>
        </el-tab-pane>
      </span>
    </el-tabs>
    <div v-show="!showTableStatus" class="bg-[#2289ff16]">
      <el-tabs v-if="forms.length" v-model="activeTab" class="[&_.el-tabs\_\_item]:!p-0 "
        :class="(indexIsShow()?.length) ? '[&_.el-tabs\\_\\_header]:m-0' : 'hidden-header'">
        <el-tab-pane v-for="(form, index) in forms" :name="form.index" :key="form.index"
          :style="{ '--el-tabs-header-height': '1px' }">
          <template #label>
            <div class="flex items-center space-x-1" :key="renderKey" v-if="indexIsShow().includes(form.index)">
              <div class="flex flex-col justify-center">
                <div class="text-center !text-[12px]" v-if="form.status" :style="{
                  color: statusMapping[form.status].color
                }">
                  {{ statusMapping[form.status].label }}
                </div>
                <div class="flex items-center justify-center relative">
                  <span class="w-[120px] text-center overflow-hidden">{{ form.form.finishedProductName ?? '未命名'
                  }}</span>
                </div>
              </div>
            </div>
          </template>
          <create-form :childrenArray="form.children" :parentIndex="form.parentIndex" :key="form.index"
            :form-status="form.status == 'success1' ? 'warning' : form.status" :msg="form.msg" :show="isShow"
            :index="form.index" :tabIndex="form.index" :cates="cates" :defaultQuoteOrderCode="form.quoteOrderCode"
            :quoteData="form?.quoteData" :defaultData="form?.defaultData" :order-detail="props.orderDetail"
            :copyOrigin="form.copyOrigin ? form.copyOrigin : { id: 1 }"
            :searchValue="form.tapsItem ? form.tapsItem : ''" :S3Data="form.S3Data" @set-prod="handleSetProduct"
            @set-select="handleSetSelect" @updateStatus="changeStatus" @clearCodeNull="clearFormsCodeNull" :ref="(el) => {
              createFormRef[form.index] = el
            }
              ">
          </create-form>
        </el-tab-pane>
      </el-tabs>
    </div>
    <div class="absolute top-0 left-0 z-0 w-full ">
      <div class="flex  items-center">
        <div></div>
        <el-button
         @click="changeShow" 
         class="z-600 ml-1 mt-[4px] w-12" 
         type="danger">
          切换
        </el-button>
      </div>
    </div>
    <div class="text-[22px] pt-10 overflow-x-scroll" v-show="showTableStatus">
      <!-- <tableList :list="forms"></tableList> -->
      <div v-for="(itemP, indexP) in showTableList" class="mb-1">
        <prod-table v-if="itemP.product" class="w-full" :name="itemP.finishedProductName"
          :preset-product-name="itemP.presetProductName" :flow-product-remark="itemP.flowProductRemark"
          :tree-prod="itemP.product" :showEdit="false" />
      </div>
    </div>
  </div>
</template>
<script setup lang="jsx">
import tableList from './list/index.vue'
import createForm from './form.vue'
import allocation from './allocation.vue'
import { RequestAPI } from '@api/index'
import ProdTable from '@lib/ludan/components/prodPreview'
import { uniqueId, cloneDeep, pull, without } from 'lodash-es'
import to from 'await-to-js'
import { ElAlert, ElButton, ElFormItem, ElInput, ElMessage } from 'element-plus'
import { MoreFilled } from '@element-plus/icons-vue'
import { nextTick, onMounted, inject, computed, watch } from 'vue'
import { useToggle } from '@vueuse/core'
import { useCreateInstance, useCol } from '@lib/hooks'

import qyDialog from '@lib/ludan/components/qyDialog'
import { emitter } from '../mitt'

const props = defineProps(['orderDetail'])
const active = ref(0)
const pingbangIndex = ref(0)
const activeSub = ref(0)
const showTableList = ref([])
const showTableStatus = ref(false)
const cates = ref([])
const forms = ref([])
const quoteOrderCode = ref('')
const createFormRef = ref([])
const [renderKey, toggle] = useToggle()
const createInstance = useCreateInstance()
function indexIsShow() {
  console.log(forms.value.find(v => v.index == active.value));

  return forms.value.find(v => v.index == active.value)?.children
}
const statusMapping = {
  warning: {
    color: '#e6a23c',
    label: '提醒'
  },
  error: {
    color: '#f56c6c',
    label: '数据有误'
  },
  success: {
    color: '#67c23a',
    label: '提交成功'
  },
  success1: {
    color: '#E6A23C',
    label: '数据准确'
  }
}
const orderForm = ref({})
onMounted(() => {
  emitter.on('addNewForm', (data) => {
    handleAddForm()
  })
})

const isShow = ref(false)
const activeTab = computed(() => {
  if (forms.value.find((itemF) => itemF.index == active.value)) {
    return forms.value.find((itemF) => itemF.index == active.value).children
      .length
      ? activeSub.value
      : active.value
  }
})
async function changeShow() {
  console.log('点击 切换')
  showTableList.value = await getData()
  console.log({ showTableList })
  showTableStatus.value = !showTableStatus.value
}
async function huoquQuote() {
  //  进行 新的 组合 报价 请求
  if (!quoteOrderCode.value) return

  const rawQuoteCode = quoteOrderCode.value
  const quoteCodeMatch = rawQuoteCode.match(/(BJ\d{8}.{4})/)
  const validQuoteCode = quoteCodeMatch?.[1] ?? ''
  if (!validQuoteCode) {
    ElMessage('报价单格式有误')
    return
  }
  // console.log('列表数据：', forms.value)
  if(forms.value.length) {
    let quoteHasUsed =  forms.value.find(itemF =>itemF.quoteOrderCode == validQuoteCode)
    if(quoteHasUsed) {
      const { action } = await ElMessageBox.alert('报价单号：' + validQuoteCode + ' 已经录入，是否继续操作', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        showCancelButton: true,
        distinguishCancelAndClose: true
      })
      if (action === 'cancel') return
    }
  }
  quoteOrderCode.value = validQuoteCode

  const backupCodeHtml = `<p>${rawQuoteCode.replace(/\s+/g, '</ br>')}</p>`
  emitter.emit('designCover', { content: backupCodeHtml })

  const [prodErr, prodRes] = await to(
    RequestAPI.getQuoteProdSnapshot({
      quoteOrderCode: quoteOrderCode.value
    })
  )

  const currentIndex = forms.value.findIndex(item => item.index === activeTab.value)
  const parentFormIndex = uniqueId()
  if (!prodErr && prodRes?.data?.length) {
    // 组装表单数据
    const snapshotData = prodRes.data.map((prodItem, idx) => ({
      index: uniqueId() + idx * 1000,
      tapsItem: '',
      form: { finishedProductName: '' },
      product: null,
      presetProductName: '',
      quoteOrderCode: quoteOrderCode.value,
      autoProduction: '',
      defaultData: {},
      select: {},
      children: [],
      parentIndex: 0,
      quoteData: prodItem
    }))

    if (prodRes.data.length > 1) {
      forms.value.push({
        index: parentFormIndex,
        tapsItem: '',
        form: { finishedProductName: '' },
        product: null,
        presetProductName: '',
        costCostAmount: '',
        autoProduction: '',
        quoteOrderCode: quoteOrderCode.value,
        defaultData: {},
        select: {},
        children: snapshotData.map(item => item.index),
        parentIndex: 0,
        quoteData: ''
      })
      snapshotData.forEach(item => { item.parentIndex = parentFormIndex })
    }

    forms.value = [
      ...forms.value,
      ...snapshotData
    ].filter(item =>
      (item?.form?.finishedProductCode || item?.S3Data || item.children.length || item.quoteData)
    ).filter(
      v => v.index !== active.value && !(forms.value[currentIndex]?.children?.includes(v.index))
    )

    const newActiveIdx = snapshotData[snapshotData.length - 1].index
    if (prodRes.data.length > 1) {
      active.value = parentFormIndex
      activeSub.value = newActiveIdx
    } else {
      active.value = newActiveIdx
    }

    // 自动设置产品名
    nextTick(() => {
      setProName(
        forms.value.findIndex(item => item.index === active.value),
        quoteOrderCode.value
      )
      forms.value.find(item => item.index === active.value)?.children?.forEach(cid => {
        const childForm = forms.value.find(f => f.index === cid)
        setProName(
          forms.value.findIndex(f => f.index === cid),
          childForm?.quoteData?.sizePreCode
        )
      })
    })
  }

  // 获取并展示报价单详情
  const [detailErr, detailRes] = await to(
    RequestAPI.getQuoteOrderSimpleDetail({
      quoteOrderCode: quoteOrderCode.value
    })
  )

  if (!detailErr && detailRes?.data) {
    const { quoteOrderSummary, quoteOrderDetail, costPrice, freight, expressName } = detailRes.data
    if (quoteOrderSummary) {
      ElMessage(quoteOrderSummary)
      emitter.emit('designCover', { content: quoteOrderSummary.replace(/\n/g, '<br/>') })
    }
    if (quoteOrderDetail?.length) {
      emitter.emit('changeType', Object.keys(quoteOrderDetail[0])[0])
    }
    const targetFormIdx = forms.value.findIndex(item => item.index === parentFormIndex)
    const updateTarget =
      targetFormIdx > -1
        ? forms.value[targetFormIdx]
        : forms.value[forms.value.length - 1]
    if (updateTarget) {
      updateTarget.costCostAmount = costPrice
      updateTarget.freight = freight
    }

    if (expressName) {
      ElMessageBox({
        title: '此报价单有物流信息，是否使用？',
        showCancelButton: true,
        confirmButtonText: '使用物流',
        cancelButtonText: '不使用',
        message: '是否使用物流:' + expressName
      })
        .then(() => {
          emitter.emit('quoteExpressName', expressName)
        })
        .catch(() => {
          ElMessage({
            type: 'info',
            message: '已取消'
          })
        })
    }
  }
}
async function getData() {
  // flowSplice 标志
  return forms.value.map((form) => {
    return {
      index: form.index,
      ...form.form,
      status: form.status,
      presetProductName: form.presetProductName,
      quoteOrderCode: form.quoteOrderCode,
      autoProduction: form.autoProduction,
      freight: form.freight,
      costCostAmount: form.costCostAmount,
      product:
        form.productRef?.()?.getForm({ removeProperty: ['__parent'] }) ?? [],
      repeatedFlowOrderNo: form?.select?.flowProduceNo,
      // flowSplice: form.flowSplice,
      children: form.children,
      parentIndex: form.parentIndex
    }
  })
}
onMounted(() => {
  nextTick(() => {
    /**
     * tab-pane label不更新 强制刷新（疑似bug
     */
    toggle()
    handleAddForm()
  })

  emitter.on('huoquQuote', (data) => {
    quoteOrderCode.value = data.quoteOrderCode
    huoquQuote()
  })
})

defineExpose({
  clearForms: () => {
    forms.value = [{
      index: 0,
      tapsItem: '',
      form: {
        finishedProductName: ''
      },
      product: null,
      presetProductName: '',
      quoteOrderCode: '',
      autoProduction: '',
      defaultData: {},
      select: {},
      children: []
    }]
    active.value = 0
  },
  setForms,
  async validate() {
    let result = []
    createFormRef.value.map((item) => {
      if (item) result.push(item.validate())
    })
    let back = await Promise.all(result)
    let valid = true
    forms.value.forEach((form, index) => {
      if (form.children.length || form.status === 'success') return
      if (!form.productRef?.() && !form.children.length) {
        ElMessage.error('请先选择货品')
        setTabStatus(index, 'warning', '请先选择货品')
        valid = false
      } else {
        Reflect.deleteProperty(form, 'status')
        Reflect.deleteProperty(form, 'msg')
      }
    })

    return valid
  },
  getData: () => getData(),
  setTabStatus,
  setTabIndexStatus,
  setProName,
  perview: (comfirm) => perview(comfirm)
})

emitter.on('get-order-form', (form) => (orderForm.value = form))
emitter.on('mark', (data) => {
  isShow.value = data.includes('GC-FLOW-NEW')
})

emitter.on('designProdcut', (data) => {
  // console.log('接收来自 覆盖数据', data)
  forms.value.forEach((val, index) => {
    if (val.index === active.value) {
      forms.value[index].defaultData = data?.data
      forms.value[index].select = data?.select
      forms.value[index].costCostAmount = data?.data?.costCostAmount / 100
      forms.value[index].freight = data?.data?.erpFlowExpressFee / 100
      emitter.emit('ProdcutForms', forms.value)
      emitter.emit('clearAutoProduction')
      setProName(index, data?.data?.flowProductName)
    }
  })
  setTabIndexStatus(active.value, '', '')
})
function tabClick(e) {
  let formData = cloneDeep(forms.value)
  formData.map((itemF) => {
    if (itemF.index == e.props.name) {
      activeSub.value = itemF.children.length ? itemF.children[0] : -1
      console.log('activeSub.value ', activeSub.value)
    }
  })
}
// 删除 组合
function deleteHandle(item) {
  console.log('删除 组合', item)
  dismantleHandle(item)
}
//  type 1 进行合并  2  编辑
function mergeHandle(item, type) {
  const numberArr = ['一', '二', '三', '四', '五', '六', '七', '八', '九']
  const name = ref()
  let singleData = forms.value.filter((itemS) => {
    return (
      (itemS.children.length == 0 && !itemS.parentIndex) ||
      itemS.parentIndex == item.index
    )
  })
  let oldArr = cloneDeep(item)
  let mergeData = ref(singleData)
  mergeData.value.forEach((itemM) => {
    let arr = itemM.presetProductName.split('-')
    let product = arr[arr.length - 2]
    itemM.productName = product
  })
  //  此处弹窗 --- 列表 数据
  const { cols } = useCol([
    {
      type: 'selection'
    },
    {
      label: '货品名称',
      prop: 'form.finishedProductName'
    },

    {
      label: '货品分类',
      prop: 'form.productCateCode'
    },
    {
      label: '系统货品',
      prop: 'productName'
    }
  ])
  //  初始化 选中 值
  let selects = ref()
  //  初始化 组合 名称
  const tableRef = ref(null)
  let filter = []
  //  进行  合并 操作
  const { destroy } = createInstance(
    <qyDialog
      title="合并"
      width="360px"
      confirmProps={computed(() => ({}))}
      onCancel={() => destroy()}
      onConfirm={async () => {
        pingbangIndex.value++
        if (!selects.value.length) {
          console.log(1, selects.value)
          dismantleHandle(oldArr, destroy)
          return
        }
        //  全部 选择 值
        let merge = mergeData.value
        let newItemIndex = uniqueId()
        let parentIndex = item.children.length > 0 ? item.index : newItemIndex
        let result = []

        if (item.children.length > 0) {
          forms.value.forEach((itemF) => {
            if (itemF.index == item.index) {
              itemF.children = selects.value
              itemF.form.finishedProductName = name.value
            }
          })
        } else {
          forms.value.push({
            index: newItemIndex,
            tapsItem: '',
            form: {
              finishedProductName: name.value
            },
            product: null,
            presetProductName: '',
            quoteOrderCode: '',
            autoProduction: '',
            defaultData: {},
            select: {},
            children: selects.value,
            parentIndex: 0
          })
        }
        result = merge.map((itemM) => {
          itemM.parentIndex =
            selects.value.indexOf(itemM.index) >= 0 ? parentIndex : 0
          return itemM
        })
        forms.value.forEach((itemF) => {
          result.map((itemR) => {
            if (itemF.index == itemR.index)
              itemF.parentIndex = itemR.parentIndex
          })
        })
        nextTick(() => {
          setProName(forms.value.length - 1, name.value)
        })
        active.value = item.children.length ? item.index : newItemIndex
        activeSub.value = selects.value.length ? selects.value[0] : -1
        destroy()
      }}
      onOpened={() => {
        name.value = item.children.length
          ? item.form.finishedProductName
          : '拼版' + numberArr[pingbangIndex.value]
        selects.value = item.children.length ? item.children : []
        mergeData.value.forEach(async (itemC) => {
          console.log(itemC, '---')
          if (!itemC.form.finishedProductName)
            itemC.form.finishedProductName = '未命名'
          if (item.children.includes(itemC.index))
            await tableRef.value.toggleRowSelection(itemC, true)
        })
      }}
    >
      <div class={'flex items-center mb-1'}>
        <span class="font-bold w-[160px]">拼版组名：</span>
        <ElInput
          style="width: 600px"
          v-model={name.value}
          placeholder="请输入拼版组名"
        />
      </div>
      <el-table
        ref={tableRef}
        data={mergeData.value}
        onSelectionChange={(row) => {
          selects.value = row.map((itemR) => itemR.index)
        }}
      >
        <cols></cols>
      </el-table>
    </qyDialog>
  )
}

function dismantleHandle(item, fn) {
  let formData = forms.value
  if (item.children.length) {
    formData.forEach((itemF) => {
      if (item.children.indexOf(itemF.index) >= 0) {
        itemF.parentIndex = 0
        itemF.costCostAmount = item.costCostAmount
        itemF.freight = item.freight
        itemF.quoteOrderCode = item.quoteOrderCode
      }
    })
    formData.splice(
      formData.findIndex((itemF) => itemF.index == item.index),
      1
    )
    forms.value = formData
    active.value = item.children[0]
    fn?.()
  }
}
function changeStatus(e) {
  setTabIndexStatus(e.index, e.status, e.text)
}
function setTabStatus(index, status, msg) {
  forms.value[index].status = status
  forms.value[index].msg = msg
}
function setForms(data) {
  data.map((item) => {
    item.tapsItem =
      (item.outerId.startsWith('SW-') ? item.outerId : ('SW-' + item.outerId)) +
      ':' +
      item.title
    forms.value.push({
      index: uniqueId(),
      tapsItem: item.tapsItem,
      form: {},
      product: null,
      presetProductName: item.title,

      S3Data: item,
      // num: item.num,
      // finishedProductCode: item.tapsItem,      //  编号
      // productCateCode: item.productCateCode,

      quoteOrderCode: '',
      autoProduction: '',
      defaultData: {},
      select: {},
      children: []
    })
  })
  //  这里 也触发 一个 清空 空数据方法
  clearFormsCodeNull()
}
function clearFormsCodeNull() {
  // 检查是否存在任何没有 finishedProductCode 的表单项
  if (forms.value.some(item => !item?.form?.finishedProductCode) && forms.value.length > 1) {
    // 过滤掉 finishedProductCode 为空的数据，只保留有值的
    let x = forms.value.filter(itemF => (itemF?.form?.finishedProductCode || itemF?.S3Data || itemF.children.length || itemF.quoteData))
    forms.value = x
    active.value = x[0].index
  }
}
function setTabIndexStatus(index, status, msg) {
  let formsIndex = forms.value.findIndex((itemF) => itemF.index == index)
  forms.value[formsIndex].status = status
  forms.value[formsIndex].msg = msg
}

function setProName(index, name) {
  forms.value[index].form.finishedProductName = name
}
function copyHandle(item) {
  console.log('复制数据:', item.productRef()
    ?.getForm({ removeProperty: ['__parent'] }),)
  let newItem = cloneDeep(item)
  newItem.index = uniqueId()
  newItem.tapsItem = ''
  newItem.msg = ''
  newItem.status = ''
  newItem.copyOrigin = {
    ...item,
    productDetail: item
      .productRef()
      ?.getForm({ removeProperty: ['__parent'] })?.[0],
    index: uniqueId()
  }
  console.log({ newItem })
  forms.value.push(newItem)
}
function perview(comfirm) {
  if (forms.value.some((i) => !i.productRef))
    return ElMessage.warning('请输入订单号')
  const { destroy } = createInstance(
    <qyDialog
      width="80vw"
      modelValue={true}
      show-fullscreen={true}
      title="产品信息预览"
      onCancel={() => destroy()}
      onConfirm={() => {
        if (comfirm !== '') {
          {
            /* let valid = true
          forms.value.forEach((form, index) => {
            if (form.status === 'success') return
            if (!form.form.finishedProductName) {
              ElMessage.error('所有货品都要有货品名称')
              setTabStatus(index, 'warning', '必须输入货品名称')
              valid = false
            }
          })
          if (valid) { */
          }
          comfirm()
          destroy()
          {
            /* } */
          }
        }
        if (comfirm == '') {
          destroy()
        }
      }}
    >
      {forms.value.map((form) => {
        return (
          <div class="mb-8 p-4 rounded-t-none bg-[#2289ff16] shadow rounded-lg">
            {/* <ProdTable
              name={form.form.finishedProductName}
              presetProductName={form.presetProductName}
              flowProductRemark={form.form.flowProductRemark}
              treeProd={form.productRef().getForm()}
              onChangeName={(data) => {
                form.form.finishedProductName = data
              }}
            /> */}
          </div>
        )
      })}
    </qyDialog>
  )
}
function flatten2(arr) {
  let newArr = arr.map((item) => item.wareOrders?.split(',') || [])
  return newArr.flat()
}
// 清除当前关联生产单
function handleSetSelect({ index, select }) {
  const cur = forms.value.findIndex((form) => form.index === index)
  forms.value[cur].select = {}
  emitter.emit('ProdcutForms', forms.value)
}

function handleSetProduct({
  index,
  productRef,
  form,
  presetProductName,
  quoteOrderCode,
  autoProduction
}) {
  Object.assign(
    forms.value.find((form) => form.index === index),
    {
      index,
      productRef,
      form,
      presetProductName,
      quoteOrderCode,
      autoProduction
    }
  )
}

function removeHandle(formIndex) {
  const index = forms.value.findIndex((i) => i.index === formIndex)
  forms.value.splice(index, 1)
  active.value = forms.value[index - 1]?.index ?? forms.value[0].index
  if (
    forms.value.find((itemF) => itemF.index == active.value)?.children.length
  ) {
    activeSub.value = forms.value.find(
      (itemF) => itemF.index == active.value
    ).children[0]
  }
  emitter.emit('ProdcutForms', forms.value)
  toggle()
}

init()

async function init() {
  const [err, res] = await to(
    RequestAPI.getProductCategoryVo({
      conditions: ''
    })
  )
  if (!err) {
    cates.value = nestedCategories(res.data)
  }
}

const navObj = computed(() => {
  let navObj = forms.value.find((item) => item.index == active.value)
  if (navObj) {
    navObj.navIndex =
      navObj.children.findIndex((itemF) => itemF == activeTab.value) + 1
    return navObj
  }
})

function handleAddForm() {
  const index = uniqueId()
  forms.value.push({
    index,
    tapsItem: '',
    form: {
      finishedProductName: ''
    },
    product: null,
    presetProductName: '',
    quoteOrderCode: '',
    autoProduction: '',
    defaultData: {},
    select: {},
    children: []
  })
  emitter.emit('flowProductRemark', { flowProductRemark: '' })
  active.value = index
}

function nestedCategories(data) {
  const ret = []
  const temp = data
  for (const item of data) {
    if (!item.parentCateCode) {
      ret.push(item)
    } else {
      const target = temp.find((i) => i.cateProductCode === item.parentCateCode)
      if (target) {
        ; (target.children ? target.children : (target.children = [])).push(item)
      }
    }
  }
  return ret
}
</script>
<style scoped>
:deep(.hidden-header>.el-tabs__header) {
  display: none;
}
</style>
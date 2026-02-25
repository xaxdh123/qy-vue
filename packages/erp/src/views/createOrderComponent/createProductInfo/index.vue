<template>
  <div class="relative" :style="{
    '--el-border-color-light': '#f4f7ff'
  }">
    <!-- 标签区 -->
    <el-tabs v-if="forms.length" v-model="active" type="card" @tab-click="tabClick"
      class="relative overflow-hidden [&_.el-tabs\_\_nav-wrap]:z-[500] [&_.el-tabs\_\_header]:!mb-0 [&_.el-tabs\_\_header]:!pl-64 [&_.el-tabs\_\_header]:!pr-44 [&_.el-tabs\_\_item.is-active]:bg-[#f4f7ff]">
      <span v-for="(form, index) in forms">
        <el-tab-pane v-if="!form.parentIndex" :name="form.index" :key="form.index" :style="{
          '--el-tabs-header-height': 'auto'
        }">
          <template #label>
            <div class="flex items-center space-x-1" :key="renderKey">
              <div class="flex flex-col">
                <div class="text-center !text-xs" v-if="form.status" :style="{
                  color: statusMapping[form.status].color
                }">
                  {{ statusMapping[form.status].label }}
                </div>
                <div class="flex items-center justify-center relative">
                  <span>{{ form.form.finishedProductName ?? '未命名' }}</span>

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
                        <el-dropdown-item 
                         v-if="form.status != 'success' && !form.children.length"
                         @click="splitHandle(form)">拆分</el-dropdown-item>
                        <el-dropdown-item v-if="forms.length !== 1 && !form.children.length"
                          @click="removeHandle(form.index)">删除</el-dropdown-item>
                        <el-dropdown-item @click="mergeHandle(form, 1)"
                          v-if="!form.children.length && form.status != 'success'">合并</el-dropdown-item>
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
    <!-- 内容区 -->
    <div>
      <el-tabs v-if="forms.length" v-model="activeTab" class="[&_.el-tabs\_\_header]:hidden">
        <el-tab-pane v-for="(form, index) in forms" :name="form.index" :key="form.index" :style="{
          '--el-tabs-header-height': '0'
        }">
          <div class="flex ml-[230px] pt-2 absolute top-[8px] left-[110px] z-[555]" v-if="navObj.children.length">
            <div class="flex items-end">
              <el-button size="large" class="w-[80px]" @click="changeTab(2)">
                切换({{ navObj.navIndex }}/{{ navObj.children.length }})
              </el-button>
            </div>
          </div>
          <create-form :childrenArray="form.children" :parentIndex="form.parentIndex" :key="form.index"
            :form-status="form.status == 'success1' ? 'warning' : form.status" :msg="form.msg" :show="isShow"
            :index="form.index" :tabIndex="form.index" :cates="cates" :S3Data="form.S3Data"
            :defaultQuoteOrderCode="form.quoteOrderCode" :quoteData="form?.quoteData" :defaultData="form?.defaultData"
            :order-detail="props.orderDetail" :copyOrigin="form.copyOrigin ? form.copyOrigin : { id: 1 }"
            :searchValue="form.tapsItem ? form.tapsItem : ''" @set-prod="handleSetProduct" @set-select="handleSetSelect"
            @updateStatus="changeStatus" @clearCopy="clearHandle" :ref="(el) => {
              createFormRef[form.index] = el
            }
              " @clearQuoteData="clearQuoteData" />
          <!-- </div> -->
        </el-tab-pane>
      </el-tabs>
    </div>
    <div class="absolute top-0 right-0 z-0 w-full">
      <div class="flex justify-between">
        <div class="flex">
          <el-button class="h-10 rounded-b-none" type="primary" @click="handleAddForm">新建</el-button>
          <el-input class="!w-[180px] ml-2" v-model="quoteOrderCode" @keydown.enter.prevent="huoquQuote"
            placeholder="填写报价单,回车搜索">
          </el-input>
          <!-- <el-popover
            class="box-item"
            title="录入货品信息"
            content="Top Left prompts info"
            width="400"
            placement="top-start"
          >
            <template #reference>
              <el-button class="h-10 !ml-[2px]" type="primary">录入</el-button>
            </template>
            <template #default>
              <el-input
                v-model.trim="quoteOrderCode"
                style="max-width: 800px; min-width: 200px"
                class="input-with-select"
                @keydown.enter.prevent="huoquQuote"
                placeholder="填写报价单,回车搜索"
              >
                <template #append>
                  <el-button :icon="Search" @click="huoquQuote" />
                </template>
              </el-input>
            </template>
          </el-popover> -->
        </div>
        <div class="flex items-center">
          <span class="cursor-pointer text-blue-500 text-sm font-bold underline mr-4"
            @click="handleSelectDelivery">选择配货单</span>
          <el-button class="h-10 rounded-b-none" @click="perview('')">预览</el-button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="jsx">
import { Close } from '@element-plus/icons-vue'
import createForm from './form.vue'
import allocation from './allocation.vue'
import selectProduct from './selectProduct.vue'
import { RequestAPI } from '@/api/__generated__'
import { uniqueId, cloneDeep, pull, without } from 'lodash-es'
import { Search } from '@element-plus/icons-vue'
import to from 'await-to-js'
import { collapseItemProps, ElAlert, ElButton, ElFormItem, ElInput, ElMessage } from 'element-plus'
import { nextTick, onMounted, inject, computed } from 'vue'
import { useToggle } from '@vueuse/core'
import ProdTable from '@/components/prodPreview'
import { useCreateInstance, useCol } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import { emitter } from '../mitt'
import { PARAMS_LABEL } from '@qiyin/components/productPreview/constants'
import { buildFormDataFromProducts, insertParentCombination } from './helpers'
const forms = ref([{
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
}])
const props = defineProps(['orderDetail'])
const active = ref(0)
const pingbangIndex = ref(0)
const activeSub = ref(0)
const cates = ref([])
const quoteOrderCode = ref('')
const createFormRef = ref([])
const allocationRef = ref(null)
const [renderKey, toggle] = useToggle()
const createInstance = useCreateInstance()
const numberArr = ['一', '二', '三', '四', '五', '六', '七', '八']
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

const isShow = ref(false)
const activeTab = computed(() => {
  const current = forms.value.find((itemF) => itemF.index == active.value)
  if (current) {
    return current.children.length ? activeSub.value : active.value
  }
})
function clearFormsCodeNull() {
  // 检查是否存在任何没有 finishedProductCode 的表单项
  if (
    forms.value.some((item) => !item?.form?.finishedProductCode) &&
    forms.value.length > 1
  ) {
    // 过滤掉 finishedProductCode 为空的数据，只保留有值的
    let x = forms.value.filter(
      (itemF) =>
        itemF?.form?.finishedProductCode ||
        itemF?.S3Data ||
        itemF.children.length ||
        itemF.quoteData
    )

    forms.value = x

    const first = x[0]
    if (!first) return
    active.value = first.index
    activeSub.value = first.children?.[0] || ''
  }
}
function clearHandle() {
  forms.value.forEach((item) => {
    if (item.index == active.value) item.copyOrigin = ''
  })
}
async function huoquQuote() {
  const currentQuoteOrderCode = quoteOrderCode.value
  //  进行 新的 组合 报价 请求
  if (!currentQuoteOrderCode) {
    return
  }
  const match = currentQuoteOrderCode.match(/(BJ\d{8}.{4})/)
  const code = match && match[1] ? match[1] : ''
  if (!code) {
    ElMessage('报价单格式有误')
    return
  }
  const [err, res] = await to(
    RequestAPI.getQuoteProdSnapshot({
      quoteOrderCode: currentQuoteOrderCode
    })
  )

  const backupHtml = '<p>' + currentQuoteOrderCode.replace(/\s+/g, '</ br>') + '</p>'
  emitter.emit('designCover', { content: backupHtml, add: true })
  let parentIndex = uniqueId()

  let index = forms.value.findIndex(itemf => itemf.index == activeTab.value)
  if (!err && res && res.data.length) {
    let formData = []
    if (res.data.length > 1) {
      const products = res.data
      const formData = buildFormDataFromProducts(products, currentQuoteOrderCode)
      insertParentCombination(forms, parentIndex, formData, { quoteOrderCode: currentQuoteOrderCode, costCostAmount: '', freight: '' })
      forms.value = [...forms.value, ...formData]
      nextTick(() => {
        setProName(forms.value.findIndex(itemF => itemF.index === parentIndex), currentQuoteOrderCode)
      })
    } else if (res.data.length == 1) {
      res.data.map((itemR1, indexR1) => {
        forms.value.push({
          index: parentIndex,
          tapsItem: '',
          form: {
            finishedProductName: ''
          },
          product: null,
          presetProductName: '',
          quoteOrderCode: currentQuoteOrderCode,
          autoProduction: '',
          defaultData: {
            product: JSON.stringify(itemR1)
          },
          select: {},
          children: [],
          parentIndex: 0,
          quoteData: itemR1
        })
        nextTick(() => {
          setProName(forms.value.findIndex(itemF => itemF.index === parentIndex), currentQuoteOrderCode)
        })
      })
    }
  } else {
    // console.log('此报价单无数据！！！')
    if(!res.data.length) {
      ElMessage.warning('此报价单无产品信息')
    } else {

      ElMessage.warning('报价单查询失败')
    }
    // let findIndex = forms.value.findIndex((formsItem) => formsItem.index === active.value)
    // forms.value[findIndex].form = {}
    // createFormRef.value[active.value]?.clearProduct()
  
    // console.log('当前现在index:', active.value, createFormRef.value[active.value])
    // return
  }
  // quote/getQuoteOrderSimpleDetail
  const [err1, res1] = await to(
    RequestAPI.getQuoteOrderSimpleDetail({
      quoteOrderCode: currentQuoteOrderCode
    })
  )
  if (!err1) {
    const d = res1.data
    // console.log({ d })
    if (d?.quoteOrderSummary) {
      ElMessage(d.quoteOrderSummary)
      emitter.emit('designCover', { content: d.quoteOrderSummary.replace(/\n/g, '<br/>'), add: true })
    }
    let findex = forms.value.findIndex(itemF => itemF.index == parentIndex)
    if (findex > -1) {
      forms.value[findex].costCostAmount = res1.data.costPrice
      forms.value[findex].freight = res1.data.freight
    } else {
      forms.value[index].costCostAmount = res1.data.costPrice
      forms.value[index].freight = res1.data.freight
    }
    // console.log('forms数据：', findex, parentIndex, forms.value)
  }
  if (!err1 && res1.data?.expressName) {
    ElMessageBox({
      title: '此报价单有物流信息，是否使用？',
      showCancelButton: true,
      confirmButtonText: '使用物流',
      cancelButtonText: '不使用',
      message: '是否使用物流:' + res1.data.expressName
    }).then(({ }) => {
      // ElMessage({
      //   type: 'success',
      //   message: ``,
      // })
      emitter.emit('quoteExpressName', res1.data.expressName)
    })
      .catch(() => {
        ElMessage({
          type: 'info',
          message: ' canceled',
        })
      })
  }
  // emitter.emit('changeQuill', {
  //   content: ''
  // })
  quoteOrderCode.value = ''
  clearFormsCodeNull()
}
function clearQuoteData(findex) {
  // 清空指定表单项的quoteData和quoteOrderCode
  const targetIndex = forms.value.findIndex((item) => item.index == findex)
  if (targetIndex > -1) {
    forms.value[targetIndex].quoteData = ''
    forms.value[targetIndex].quoteOrderCode = ''
    forms.value[targetIndex].costCostAmount = ''
    forms.value[targetIndex].amountImg = ''
    forms.value[targetIndex].freight = ''
    forms.value[targetIndex].status = ''
    forms.value[targetIndex].msg = ''
    forms.value[targetIndex].defaultData = {}
    // forms.value[targetIndex].form.finishedProductName = ''
    // forms.value[targetIndex].finishedProductName = ''
    // forms.value[targetIndex].defaultData = ''
  }
}
function setForms(data) {
  console.log('设置forms数据：', data)
  data.map((item) => {
    item.tapsItem =
      (item.outerId?.startsWith('SW-') ? item.outerId : 'SW-' + item.outerId) +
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
      children: [],
      itemId: item.itemId,
      itemTitle: item.itemId + '-' + item.standards + '-' + item.num
    })
  })
  //  这里 也触发 一个 清空 空数据方法
  clearFormsCodeNull()
}
// 拆分 数据 
function splitHandle(form) {
  let parentIndex = uniqueId()
  let product = form.productRef?.()?.getForm({ removeProperty: ['__parent'] }) ?? []
  // console.log('拆分的目标产品:', form, product)
  if(product[0]?.__model?.isSuite !== 1) {
    ElMessage.warning('此产品不支持拆分')
    return
  }
  let newAarray = []
  //  材质
  function loopCraft(arrCraft) {
    arrCraft.forEach(itemS => {
      loopAttr([...itemS.required_attr, ...itemS.mate_attr, ...itemS.own_attr])
    })
  }
  function loopProd(arrProd) {
    if (arrProd.length) {
      newAarray.push(...arrProd)
    }
    arrProd.forEach(item => {
      loopAttr([...item.craft_attr, ...item.mate_attr, ...item.own_attr])
    })
  }
  //  属性
  function loopAttr(arrs) {
    arrs.forEach(itemS => {
      loopAttr(itemS?.select_attr_list ?? [])
      loopCraft(itemS?.select_craft_list ?? [])
      const prodList = itemS?.select_product_list ?? []
      loopProd(prodList)
      if (Array.isArray(itemS.select_product_list) && itemS.select_product_list.length) {
        itemS.select_product_list = []
        itemS.attr_value = ''
      }
    })
  }
  if (product.length && product[0]?.__model?.isSuite === 1) {
    product.forEach((item) => {
      // 先执行合并与递归遍历
      loopProd(item.widget_list)
      item.widget_list = []
      loopAttr([...item.craft_attr, ...item.mate_attr, ...item.own_attr])
    })
    product.push(...newAarray)
    // console.log({ product })
    let formData = []
    if (product.length > 1) {
      const products = product
      const formData = buildFormDataFromProducts(products, form.quoteOrderCode ?? '')
      insertParentCombination(forms, parentIndex, formData, { quoteOrderCode: form.quoteOrderCode ?? '', costCostAmount: form.costCostAmount, freight: form.freight })
      forms.value = [...forms.value.filter(item => item.index !== form.index), ...formData]
      active.value = parentIndex
      let findIndex = forms.value.findIndex(itemF => itemF.index === parentIndex)
      activeSub.value = forms.value[findIndex].children?.[0]
      nextTick(() => {
        setProName(findIndex, form.quoteOrderCode ?? ('拼版' + numberArr[pingbangIndex.value]))
      })
    }
  }
}
onMounted(() => {
  nextTick(() => {
    /**
     * tab-pane label不更新 强制刷新（疑似bug
     */
    toggle()
  })
  emitter.on('transform', ({ products }) => {
    let array = []
    if (products.length) {
      let objIndex = {}
      products.map(item => {
        let newIndex = uniqueId()
        objIndex[item.index] = newIndex
        array.push({
          index: newIndex,
          tapsItem: '',
          form: item.form,
          product: null,
          presetProductName: '',
          quoteOrderCode: item.quoteOrderCode,
          autoProduction: '',
          select: {},
          children: item.children,
          parentIndex: item.parentIndex,
          costCostAmount: item.costCostAmount,
          freight: item.freight,
          defaultData: item.defaultData,
          status: item.status
        })
      })
      array.forEach(itemA => {
        itemA.parentIndex = objIndex[itemA.parentIndex]
        if (itemA.children.length) {
          itemA.children = itemA.children.map(itemC => objIndex[itemC] ?? itemC)
        }
      })
      forms.value = Object.assign([], cloneDeep(array))
      if (forms.value[0].children.length) {
        active.value = forms.value[0].children[0]
      } else {
        active.value = forms.value[0].index
      }
      nextTick(() => {
        array.map((itemA, itemIndex) => {
          setProName(itemIndex, itemA.form.finishedProductName)
        })
      })
    }
  })
})

defineExpose({
  clearForms: () => {
    forms.value = [
      {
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
      }
    ]
    active.value = 0
  },
  async validate() {
    let result = []
    createFormRef.value.map((item) => {
      if (item) result.push(item.validate())
    })
    let back = await Promise.all(result)
    let valid = true
    forms.value.forEach((form, index) => {
      if (form.children.length || form.status === 'success') return
      // if (!form.form.finishedProductName) {
      //   ElMessage.error('所有货品都要有货品名称')
      //   setTabStatus(index, 'warning', '必须输入货品名称')
      //   valid = false
      // } else
      // if(form.children.length)
      if (!form?.productRef?.() && (!form?.children?.length)) {
        console.log('未选择货品错误参数:', form)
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
  getData() {
    // flowSplice 标志
    return forms.value.map((form) => {
      // if(form.status != 'success') return
      // form.flowSplice  = form.parentIndex ? 
      //  forms.value?.find(itemF => itemF.index == form.parentIndex)?.form.finishedProductName
      //  : ''
      return {
        index: form.index,
        ...form.form,
        status: form.status,
        presetProductName: form.presetProductName,
        quoteOrderCode: form.quoteOrderCode || form.defaultData.quoteOrderCode,
        autoProduction: form.autoProduction,
        freight: form.freight,
        costCostAmount: form.costCostAmount,
        product:
          form.productRef?.()?.getForm({ removeProperty: ['__parent'] }) ?? [],
        repeatedFlowOrderNo: form?.select?.flowProduceNo,
        // flowSplice: form.flowSplice,
        children: form.children,
        parentIndex: form.parentIndex,
        amountImg: form?.amountImg
      }
    })
  },
  setForms,
  setTabStatus,
  setTabIndexStatus,
  setProName,
  getFormsData: () => forms.value,
  perview: (comfirm) => perview(comfirm)
})

emitter.on('get-order-form', (form) => (orderForm.value = form))
emitter.on('mark', (data) => {
  isShow.value = data
})

emitter.on('designProdcut', (data) => {
  // console.log('报价单号-----', data?.data)
  let findIndex = forms.value.findIndex(val => val.index === active.value)
  if (findIndex > -1) {
    // let itemF = JSON.parse(JSON.stringify(forms.value[findIndex]))

    forms.value[findIndex].defaultData = data?.data
    // console.log('222', data?.data.quoteOrderCode)
    forms.value[findIndex].quoteOrderCode = data?.data?.quoteOrderCode
    // console.log({ itemF })
    forms.value[findIndex].costCostAmount = +data?.data?.costCostAmount / 100
    forms.value[findIndex].freight = +data?.data?.erpFlowExpressFee / 100
    forms.value[findIndex].amountImg = data?.data?.amountImg
    forms.value[findIndex].select = data.select || {}
    // console.log('forms.value', forms.value)
    // forms.value[findIndex] =itemF
    forms.value = [...forms.value]
    console.log('forms.value', forms.value)
    setTimeout(() => {
      emitter.emit('ProdcutForms', forms.value)
      emitter.emit('clearAutoProduction')
    }, 100)
  }
  forms.value.forEach((val, index) => {
    if (val.index === active.value) {
    }
  })
  //  这里进行清除  提交状态
  setTabIndexStatus(active.value, '', '')

})
function tabClick(e) {
  const current = forms.value.find((itemF) => itemF.index == e.props.name)
  if (current) {
    activeSub.value = current.children.length ? current.children[0] : -1
    console.log('activeSub.value ', activeSub.value)
  }
}
//  type  1  上一个 2 下一个
function changeTab(type) {
  let index
  if (type == 1) {
    index = navObj.value.navIndex == 1 ? navObj.value.children.length : navObj.value.navIndex - 1
  } else {
    index = navObj.value.navIndex == navObj.value.children.length ? 1 : navObj.value.navIndex + 1
  }
  activeSub.value = navObj.value.children[index - 1]
}
// 删除 组合
function deleteHandle(item) {
  dismantleHandle(item)
}
//  type 1 进行合并  2  编辑
function mergeHandle(item, type) {
  const name = ref()
  let singleData = forms.value.filter(
    (itemS) => {
      return (itemS.children.length == 0 && !itemS.parentIndex && itemS.status != 'success') || itemS.parentIndex == item.index
    }
  )
  let oldArr = cloneDeep(item)
  let mergeData = ref(singleData)
  mergeData.value.forEach(itemM => {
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
      width=""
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
        name.value = item.children.length ? item.form.finishedProductName :
          ('拼版' + numberArr[pingbangIndex.value])
        selects.value = item.children.length ? item.children : []
        mergeData.value.forEach(async (itemC) => {
          console.log(itemC, '---')
          if (!itemC.form.finishedProductName) itemC.form.finishedProductName = '未命名'
          if (item.children.includes(itemC.index)) await tableRef.value.toggleRowSelection(itemC, true)
        })
      }}
    >
      <div class={'flex items-center mb-1'}>
        <span class={'font-bold'}>拼版组名：</span>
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
          selects.value = row.map(itemR => itemR.index)
        }}
      >
        <cols></cols>
      </el-table>
    </qyDialog>
  )
}

function removePartHandle(index1, item1) {
  forms.value.splice(index1, 1)
  activeSub.value = item1.index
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
function setTabIndexStatus(index, status, msg) {
  let formsIndex = forms.value.findIndex(itemF => itemF.index == index)
  forms.value[formsIndex].status = status
  forms.value[formsIndex].msg = msg
}

function setProName(index, name) {
  // console.log('213', name, index)
  // forms.value[index]
  forms.value[index].form.finishedProductName = name
}
function copyHandle(item) {
  forms.value.forEach((itemF) => {
    if (itemF.index == active.value) itemF.copyOrigin = ''
  })
  let newItem = cloneDeep(item)
  newItem.index = uniqueId()
  newItem.tapsItem = ''
  newItem.msg = ''
  newItem.status = ''
  if (newItem.quoteData) {

    newItem.copyOrigin = {
      ...item,
      index: uniqueId(),
    }
  } else {

    newItem.copyOrigin = {
      ...item,
      productDetail: item
        ?.productRef()
        ?.getForm({ removeProperty: ['__parent'] })?.[0],
      index: uniqueId(),
    }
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
        if (!form.productRef || !form.productRef()) {
          return null
        } else {
          return (
            <div class="mb-8 p-4 rounded-t-none bg-[#f4f7ff] shadow rounded-lg">
              <ProdTable
                name={form.form.finishedProductName}
                presetProductName={form.presetProductName}
                flowProductRemark={form.form.flowProductRemark}
                treeProd={form.productRef()?.getForm()}
                onChangeName={(data) => {
                  form.form.finishedProductName = data
                }}
              />
            </div>
          )
        }
      })}
    </qyDialog>
  )
}
function flatten2(arr) {
  let newArr = arr.map((item) => item.wareOrders?.split(',') || [])
  return newArr.flat()
}
function handleSelectDelivery() {
  const { destroy } = createInstance(
    <qyDialog
      width="80vw"
      modelValue={true}
      show-fullscreen={true}
      title="配货列表"
      onCancel={() => destroy()}
      onConfirm={() => {
        addTaps()
        destroy()
      }}
    >
      <allocation ref={allocationRef} />
    </qyDialog>
  )
}
const tapsItem = ref(null)
function addTaps() {
  let selectsArr = flatten2(allocationRef.value?.selection)
  if (selectsArr.length > 0) {
    selectsArr.map((item) => {
      console.log('selectsArr', item)
      forms.value.push({
        index: uniqueId(),
        tapsItem: item,
        form: {},
        product: null,
        presetProductName: '',
        quoteOrderCode: '',
        autoProduction: '',
        defaultData: {},
        select: {},
        children: []
      })
      // active.value = index
    })
    console.log('forms---', forms.value)
  }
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
  autoProduction,
  finishedProductName
}) {
  // Object.assign(
  //   forms.value.find((form) => form.index === index),
  //   {
  //     index,
  //     productRef,
  //     form,
  //     presetProductName,
  //     quoteOrderCode,
  //     autoProduction
  //   }
  // )
  const targetForm = forms.value.find((formItem) => formItem.index === index)
  Object.assign(
    targetForm,
    {
      index,
      productRef,
      form,
      presetProductName,
      quoteOrderCode,
      autoProduction
    }
  )
  targetForm.form.finishedProductName = finishedProductName
}

async function removeHandle(formIndex) {
  const index = forms.value.findIndex((i) => i.index === formIndex)
  if (index < 0) return
  if (forms.value[index].itemId) {
    await ElMessageBox.alert(
      '此处存在关联商品id，删除后将无法恢复，是否确认删除？',
      '删除提示',
      {
        confirmButtonText: '确定'
      }
    )
  }
  forms.value.splice(index, 1)
  active.value = forms.value[index - 1]?.index ?? forms.value[0].index
  const current = forms.value.find((itemF) => itemF.index == active.value)
  if (current?.children.length) {
    activeSub.value = current.children[0]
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
  if (!err && res.data) {
    cates.value = nestedCategories(res.data)
  }
}

const navObj = computed(() => {
  let navObj = forms.value.find(item => item.index == active.value)
  if (navObj) {
    navObj.navIndex = navObj.children.findIndex(itemF => itemF == activeTab.value) + 1
    return navObj
  }
})

function handleAddForm() {
  let idArr = forms.value
    .filter((item) => item.itemId)
    .reduce((acc, curr) => {
      if (!acc.some((i) => i.itemId === curr.itemId)) {
        acc.push(curr)
      }
      return acc
    }, [])
  if (idArr.length > 1) {
    let selectedProductId = ref(idArr[0])
    const { destroy } = createInstance(
      <qyDialog
        width="80vw"
        modelValue={true}
        show-fullscreen={false}
        title="跟随包裹"
        onCancel={() => destroy()}
        onConfirm={async () => {
          if (!selectedProductId.value) {
            ElMessage.info('请选择跟随包裹')
          }
          addNewFormItem(selectedProductId.value)
          destroy()
        }}
      >
        <div class="h-[100px] flex items-center justify-center">
          <el-select
            placeholder="请选择跟随包裹"
            v-model={selectedProductId.value}
          >
            {
              idArr.map(id => (
                <el-option
                  key={id.itemId}
                  label={id.itemTitle}
                  value={id}
                />
              ))
            }
          </el-select>
        </div>
      </qyDialog>
    )
  } else {
    if (!idArr.length) {
      addNewFormItem()
    } else {
      addNewFormItem(idArr[0])
    }
  }
}
function addNewFormItem(itemObj) {

  const index = uniqueId()
  if (itemObj) {
    forms.value.push({
      index,
      itemId: itemObj.itemId,
      itemTitle: itemObj.itemTitle,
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
  } else {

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
  }
  active.value = index
  console.log(forms.value, '21')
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

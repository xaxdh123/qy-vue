<template>
  <div class="flex items-end mb-6">
    <div class="orders-title">货品信息</div>
    <div class="align-bottom ml-3">
      <el-button type="primary" link @click="dialog = true" v-if="!isDetail">
        编辑货品
      </el-button>
      <el-button type="primary" @click="perview"> 表格预览 </el-button>
    </div>
  </div>
  <div
    v-if="model"
    class="p-4 border-dotted border-gray-200 border-2 rounded-md"
  >
    <widget :widget="model" />
  </div>
  <div v-else>
    <el-skeleton :rows="6" />
  </div>
  <qy-dialog v-if="dialog" @confirm="save" v-model="dialog" title="编辑货品">
  <div  v-loading="!changeDetailLoading">
    <div
      class="flex items-center justify-center"
     
    >
      <div>报价单号：</div>
      <el-input v-model="productQuoteNo" style="width: 200px" />
      <el-button type="primary" @click="getProductQuoteNo">确定</el-button>
    </div>
    <div>
      <product
        v-if="changeDetailLoading"
        ref="productRef"
        view="flat"
        :widget-name-editable="
          props.data.curStatus === 0 || props.data.curStatus === -1
        "
        :default-data="detail"
        :product-detail="[detail[PARAMS_LABEL.MODEL]]"
        @attributeChange="attrChange"
        @craftChange="craftChange"
      />
      <div v-else class="h-[200px]"></div>
    </div>
  </div>
  </qy-dialog>
  <!-- <qy-dialog
    v-if="dialog2"
    show-fullscreen
    class="w-[80vw]"
    v-model="dialog2"
    title="产品表格预览"
    @confirm="dialog2 = false"
  >
    <ProdTable
      :treeProd="[detail]"
      :name="props.name"
      :flowProductRemark="props.data.flowProductRemark"
    />
  </qy-dialog> -->
</template>

<script setup lang="jsx">
import widget from '@/components/WidgetList'
import ProdTable from '@/components/prodPreview/index.vue'
import product, {
  getAttrs,
  getShortPath,
  isCraftItem,
  safeParse
} from '@qiyin/components/productPreview'
import qyDialog from '@qiyin/components/qyDialog'
import { useCreateInstance } from '@qiyin/hooks'
import {
  KEY_TYPE_ENUM,
  PARAMS_LABEL
} from '@qiyin/components/productPreview/constants'
import { uniq } from 'lodash-es'
import { emitter } from './mitt'
import { reactive, defineEmits } from 'vue'
import { RequestAPI } from '@api/index'

const props = defineProps({
  snap: {
    type: Object,
    default: null
  },
  name: {
    type: String,
    default: ''
  },
  data: {
    type: Object,
    default: () => ({})
  }
})

const createInstance = useCreateInstance()
const emit = defineEmits(['changeProduct'])
const dialog = ref(false)
const dialog2 = ref(false)
const productRef = ref(null)
const detail = ref(props.snap)
const changeCraft = ref([])
const changeMate = ref([])
const changeAttr = ref([])
const productQuoteNo = ref('')
const changeDetailLoading = ref(true)
const basic = reactive({
  productRealNum: undefined,
  productSimpleInfo: undefined,
  productSimpleMaterial: undefined,
  productSimpleCraft: undefined
})
console.log(detail.value, 666)
const changeCraftOld = ref([])
const changeAttrOld = ref([])

const model = computed(() => props.snap.__model)
const { isEdit, isDetail } = inject('pageState')
defineExpose({
  getProduct: () => {
    return detail.value
  },
  updateProductRecord: () => {
    return updateProductRecord()
  }
})

function perview() {
  const { destroy } = createInstance(
    <qyDialog
      width="80vw"
      modelValue={true}
      show-fullscreen={true}
      title="产品信息预览"
      onCancel={() => destroy()}
    >
      <ProdTable
        class="mb-8"
        treeProd={[detail.value]}
        name={props.name}
        flowProductRemark={props.data.flowProductRemark}
      />
    </qyDialog>
  )
}

/**
 *
 * 记录货品的新旧变化 将所有的属性值先记录下来 再与旧的属性值作比较
 *
 * 属性里面的属性值也可能是属性 属性值的属性发生变化 也需要将该属性值记录下来 包含关系
 *
 *
 */

function updateProductRecord() {
  let change = []
  // 先清空数据
  changeAttrOld.value = []
  changeCraftOld.value = []
  getOldData(props.snap)
  let allOld = [...changeAttrOld.value, ...changeCraftOld.value]

  let allNew = [...changeAttr.value, ...changeCraft.value]

  function getChange(newData, oldData) {
    newData.forEach((val, index) => {
      if (val.changeValue !== oldData[index]?.changeValue) {
        change.push([
          val.attr_code,
          {
            widgetName: val.finishedProductName,
            name: val.attr_name,
            oldValue: oldData[index]?.changeValue
              ? oldData[index]?.changeValue
              : '',
            newValue: val.changeValue
          }
        ])
      }
      if (val.children.length) {
        getChange(
          val.children,
          oldData[index]?.children ? oldData[index]?.children : []
        )
      }
    })
  }

  getChange(allNew, allOld)
  return change
}

function formmatter(data, parent) {
  return data.map((val) => ({
    finishedProductName: parent?.prod_name || '',
    finishedProductCode: parent?.prod_code || '',
    attr_code: val.attr_code,
    attr_name: val.attr_name ? val.attr_name : '',
    changeValue: val.attr_value,
    children: getChildren(val, parent)
  }))
}

function getChildren(data, parent) {
  let list = []
  // 查看当前属性下是否包含属性
  if (data.attr_type === KEY_TYPE_ENUM.FROM_ATTRS) {
    data.select_attr_list.forEach((val) => {
      list.push(...formmatter([val], parent))
    })
    return list
  }
  // 材质列表
  else if (data.attr_type === KEY_TYPE_ENUM.FROM_MK) {
    return []
  }
  // 工艺列表
  else if (data.attr_type === KEY_TYPE_ENUM.FROM_CRAFT) {
    data.select_craft_list.forEach((val) => {
      //  工艺的属性
      if (val.own_attr.length) {
        val.own_attr.forEach((item) => {
          list.push(...formmatter([item], parent))
        })
      }
    })

    return list
  }
  // 产品列表
  else if (data.attr_type === KEY_TYPE_ENUM.FROM_PRODUCT) {
    data.select_product_list.forEach((val) => {
      list.push(...getDataChild(val).flat())
    })
    // 所有配件下的属性值
    return list
  } else {
    return []
  }
}

function getDataChild(data) {
  // 所有的属性下面的属性嵌套在一层
  // 属性和材质
  let list = []
  if (data.own_attr?.length) {
    list.push(...formmatter(data.own_attr, data))
  }
  if (data.mate_attr?.length) {
    list.push(...formmatter(data.mate_attr, data))
  }
  //
  if (data.craft_attr?.length) {
    list.push(...formmatter(data.craft_attr, data))
  }
  // 部件
  if (data.widget_list?.length) {
    data.widget_list.forEach((val) => {
      getDataChild(val)
    })
  }
  return list
}

function getData(data) {
  // 属性和材质
  if (data.own_attr?.length) {
    changeAttr.value.push(...formmatter(data.own_attr, data))
  }
  if (data.mate_attr?.length) {
    changeAttr.value.push(...formmatter(data.mate_attr, data))
  }
  //材质
  if (data.craft_attr?.length) {
    changeCraft.value.push(...formmatter(data.craft_attr, data))
  }
  // 部件
  if (data.widget_list?.length) {
    data.widget_list.forEach((val) => {
      getData(val)
    })
  }
}

function getOldData(data) {
  // 属性和材质
  if (data.own_attr?.length) {
    changeAttrOld.value.push(...formmatter(data.own_attr, data))
  }
  if (data.mate_attr?.length) {
    changeAttrOld.value.push(...formmatter(data.mate_attr, data))
  }
  //材质
  if (data.craft_attr?.length) {
    changeCraftOld.value.push(...formmatter(data.craft_attr, data))
  }
  // 部件
  if (data.widget_list?.length) {
    data.widget_list.forEach((val) => {
      getOldData(val)
    })
  }
}

function attrChange(data) {
  // 每一次赋值都初始化 保证获取最新的数据
  changeMate.value = []
  changeAttr.value = []
  changeCraft.value = []
  data.forEach((Val) => {
    getData(Val)
  })
}

function craftChange(data) {
  // 工艺改变时将数据重新赋值
  const curIndex = changeCraft.value.findIndex(
    (val) =>
      val.attr_code === data.attr_code &&
      val.finishedProductCode === data.__parent?.prod_code
  )
  if (curIndex <= -1) {
    changeCraft.value.push(...formmatter([data], data.__parent))
  } else {
    changeCraft.value[curIndex] = formmatter([data], data.__parent)[0]
  }
}

function getProductInfo() {
  const res = productRef?.value?.getRawForm()

  let ret = {
    [KEY_TYPE_ENUM.FROM_MK]: [],
    [KEY_TYPE_ENUM.FROM_CRAFT]: []
  }

  function trans(widget) {
    const attrs = [
      ...(widget?.craft_attr ?? []),
      ...(widget?.mate_attr ?? []),
      ...(widget?.own_attr ?? [])
    ]

    from(attrs)

    if (widget.widget_list.length) {
      widget.widget_list.forEach((val) => {
        trans(val)
      })
    }
  }

  function from(attrItemList) {
    attrItemList.forEach((attrItem) => {
      if (
        [KEY_TYPE_ENUM.FROM_MK, KEY_TYPE_ENUM.FROM_CRAFT].includes(
          attrItem.attr_type
        )
      ) {
        if (
          attrItem.attr_type === KEY_TYPE_ENUM.FROM_MK ||
          (attrItem.attr_type === KEY_TYPE_ENUM.FROM_CRAFT &&
            attrItem.select_craft_list.length)
        ) {
          ret[attrItem.attr_type].push(attrItem)
          // 来源工艺属性的属性值来源于产品
          attrItem.select_craft_list.forEach((iitem) => {
            if (iitem?.own_attr?.length) {
              iitem.own_attr.forEach((val) => {
                if (val.attr_type === KEY_TYPE_ENUM.FROM_PRODUCT) {
                  val.select_product_list.forEach((item) => {
                    trans(item)
                  })
                }
              })
            }
          })
        }
        from([
          ...safeParse(attrItem.mate_attr),
          ...safeParse(attrItem.own_attr),
          ...safeParse(attrItem.required_attr)
        ])
      }

      if (attrItem.select_attr_list.length) {
        from(attrItem.select_attr_list)
      }

      if (attrItem.select_product_list.length) {
        attrItem.select_product_list.forEach((prod) => trans(prod))
      }
    })
  }

  trans(res[0])

  basic.productSimpleMaterial = uniq(
    ret['GC-FROM-MK']
      .map((val) => {
        if (val.select_sku_list.length) {
          return val.select_sku_list
            .map(
              (item) => item.material_spu_name + ':' + item.material_sku_name
            )
            .join(',')
        }
      })
      .filter((val) => val)
  ).join(',')

  basic.productSimpleCraft = uniq(
    ret['GC-FROM-CRAFT']
      .map((val) => {
        if (val.select_craft_list.length) {
          return val.select_craft_list
            .map((item) => item.effect_craft_name)
            .join(',')
        }
      })
      .filter((val) => val)
  ).join(',')

  console.log(res[0])

  if (res[0].own_attr.length) {
    basic.productRealNum = res[0]?.own_attr.filter(
      (val) => val.attr_code === 'BA-SL'
    )[0]?.attr_value

    //除了数量和产品的属性
    basic.productSimpleInfo =
      res[0].own_attr
        .filter(
          (val) =>
            val.attr_code !== 'BA-SL' &&
            val.attr_type !== KEY_TYPE_ENUM.FROM_PRODUCT
        )
        ?.map((attr) => `${attr.attr_name}:${attr.attr_value}`)
        .join(',') ?? ''
  }
}

function save() {
  getProductInfo()
  let arr= props.data.flowProductName.split('-')
 arr[3]=detail.value.prod_name
 basic.flowProductName = arr.join('-')
 basic.flowProductCate = detail.value.__model.productCateCode
 basic.flowProductCode = detail.value.prod_code
  emitter.emit('change-basic', basic)
  console.log(basic,'basic')
  detail.value = productRef.value.getForm({
    removeProperty: [PARAMS_LABEL.PARENT, PARAMS_LABEL.INITED]
  })[0]
  emit('changeProduct', detail.value, productQuoteNo.value)

  dialog.value = false
}
const getProductQuoteNo = async () => {
  changeDetailLoading.value = false
  const res = await RequestAPI.getQuoteProdSnapshot({
    quoteOrderCode: productQuoteNo.value.trim()
  })
  if (res.code === 200) {
    if (res.data.length) {
      detail.value = res.data[0]
      console.log(detail.value, 777)
    } else {
      ElMessage.error('未找到报价单')
    }
  }
  changeDetailLoading.value = true
}
</script>

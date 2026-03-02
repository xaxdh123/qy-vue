<template>
  <div class="mx-auto">
    <qy-dialog
      :model-value="props.open"
      width="760px"
      :title="props.list?.finishedProductCode ? '修改关联公式' : '新增关联公式'"
      @cancel="handleClosed"
      @confirm="add"
    >
      <el-form
        ref="formRef"
        :model="formSelect"
        :rules="rules"
        label-width="80px"
        label-position="right"
      >
        <el-form-item label="部件" prop="widgetCode">
          <el-tree-select
            class="w-full"
            v-model="formSelect.widgetCode"
            :data="categories.assembly"
            check-strictly
            :render-after-expand="false"
            @change="changeAssembly"
          />
          <!-- <el-select
            v-model="formSelect.widgetCode"
            clearable
            @change="changeAssembly"
            class="w-full"
          >
            <el-option
              v-for="item in categories.assembly"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select> -->
        </el-form-item>
        <el-form-item label="工艺" prop="widgetCraftCode">
          <el-select
            v-model="formSelect.widgetCraftCode"
            :disabled="!formSelect.widgetCode"
            clearable
            @change="changeCraft"
            class="w-full"
          >
            <el-option
              v-for="item in categories.craft"
              :key="item.effectCraftCode"
              :label="item.effectCraftName"
              :value="item.effectCraftCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="属性" prop="widgetAttrCode">
          <div style="width: 100%">
            <el-select
              v-model="formSelect.widgetAttrCode"
              clearable
              :disabled="!formSelect.widgetCode"
              @change="attrChange"
              class="w-full"
            >
              <el-option
                v-for="item in categories.attr"
                :key="item.attrCode"
                :label="item.attrName"
                :value="item.attrCode"
              />
            </el-select>
          </div>
        </el-form-item>
        <div class="mb-4 mx-auto">
          <el-alert type="warning" :closable="false" center>
            <div class="-ml-8">
              举例: 条件判断:${$[FP-CSLH.BA-G]>10?"单接盒型":"双接盒型"}
            </div>
            <div>
              数值加减:${$[FP-CSLH.BA-G]+$[FP-CSLH-SGHB.EC-YS.BA-YSZBM]+5+$[GC-V-BLANK]}
            </div>
            <div>选择对象:${"MK-"+${$[FP-CSLH.BA-G]+5}+"0K-BKZ-1"}</div>
            <div>固定选值:MK-15STMGMPVC-PPLBSP</div>
            <div>
              工艺选择:${$[FP-SZTZ.BA-C] > 10 ? 'a:EC-BDHZ,EC-HDBZ' :
              'b:EC-BDHZ'}，
              <div>注意：赋值结果是工艺的编码，属性是工艺组，</div>
              <div>
                a:开头代表不清空之前选中，b:开头代表清空并重新选中工艺，c:开头代表取消选中的工艺
              </div>
            </div>
            <div class="-ml-8">
              规则: $[****] 代表实际该页面内的控件属性或全局配置数据
            </div>
            <div>
              ${****} 代表需要计算或替换的公式，$(原始值)
              代表属性值改变之前的值， 在工艺组属性中 $(新增值)
              代表新选中的值，类型为数组，$(取消值) 为取消选中的值，类型也为数组
            </div>
          </el-alert>
        </div>

        <el-form-item label="关联公式" prop="developValueFormat">
          <el-input
            type="textarea"
            rows="4"
            v-model="formSelect.developValueFormat"
          ></el-input>
        </el-form-item>
      </el-form>
    </qy-dialog>
  </div>
</template>
<script setup>
import { ElButton, ElMessage } from 'element-plus'
import { BasicAPI, ProductAPI } from '@api/index'
import qyDialog from '@qiyin/components/qyDialog'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  detail: {
    type: Object,
    default: null
  },
  data: {
    type: Object,
    default: null
  },
  alldata: {
    type: Object,
    default: null
  },
  list: {
    type: Object,
    default: null
  }
})

const options = ref()
const formRef = ref(null)
const sku = ref([])

const formSelect = reactive({
  widgetCode: props.list?.widgetCode ? props.list?.widgetCode : '',
  widgetCraftCode: props.list?.widgetCraftCode
    ? props.list?.widgetCraftCode
    : '',
  widgetAttrCode: props.list?.widgetAttrCode ? props.list?.widgetAttrCode : '',
  attrLimitDevelopValue: props.list?.attrLimitDevelopValue
    ? props.list?.attrLimitDevelopValue
    : '',
  attrLimitDevelopValue: props.list?.attrLimitDevelopValue
    ? props.list?.attrLimitDevelopValue
    : '',
  developValueFormat: '',
  widgetAttrName: '',
  defaultNames: '',
  developValueFormat: '',
  effectCraftName: ''
})

const attrIsMulti = ref(0)

const categories = reactive({
  assembly: [],
  craft: [],
  attr: []
})

const rules = reactive({
  widgetCode: [
    {
      required: true,
      message: '缺少部件',
      trigger: 'blur'
    }
  ],
  widgetAttrCode: [
    {
      required: true,
      message: '缺少属性',
      trigger: 'blur'
    }
  ],
  developValueFormat: [
    {
      required: true,
      message: '缺少商品控件关联公式',
      trigger: 'blur'
    }
  ]
})

const emit = defineEmits(['change', 'close'])

function handleClosed() {
  emit('close')
}

async function add() {
  console.log(1255)
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  emit('change', formSelect)
}

const productData = ref([])
const attrValue = ref([])
const attrKeyType = ref()
const craftsvalue = ref([])
const indexCur = ref([])

// 改变部件选项值
function changeAssembly() {
  // 属性值
  categories.attr = []
  categories.craft = []
  formSelect.widgetAttrCode = ''
  formSelect.widgetCraftCode = ''
  formSelect.attrLimitDevelopValue = ''
  sku.value = []
  attrValue.value = []
  indexCur.value = productData.value.findIndex(
    (val) => val.finishedProductCode === formSelect.widgetCode
  )
  if (indexCur.value > -1) {
    if (productData.value[indexCur.value]?.craftAttrList) {
      categories.attr = [
        ...productData.value[indexCur.value].craftAttrList,
        ...categories.attr
      ]
    }
    if (productData.value[indexCur.value]?.materialAttrList) {
      categories.attr = [
        ...productData.value[indexCur.value].materialAttrList,
        ...categories.attr
      ]
    }
    if (productData.value[indexCur.value]?.proprietaryAttrList) {
      categories.attr = [
        ...productData.value[indexCur.value].proprietaryAttrList,
        ...categories.attr
      ]
    }
  }

  attrValue.value = categories.attr

  // 工艺值
  if (indexCur.value > -1) {
    if (productData.value[indexCur.value]?.craftAttrList) {
      productData.value[indexCur.value]?.craftAttrList.map((item) => {
        if (item?.craftVoList) {
          categories.craft = [...item?.craftVoList, ...categories.craft]
        }
      })
    }
  } else {
    addProperty(productData.value[indexCur.value]?.widgetList)
  }

  categories.craft = categories.craft.filter(
    (item) =>
      !(
        item.materialCraftAttrRels == null &&
        item.proprietaryCraftAttrRels == null &&
        item.requiredAttrRel == null
      )
  )
}

// 改变工艺选项值
function changeCraft() {
  craftsvalue.value = []

  formSelect.widgetAttrCode = ''
  categories.attr = []
  formSelect.attrLimitDevelopValue = ''
  formSelect.attrLimitDevelopValue = ''
  if (formSelect.widgetCraftCode === '') {
    categories.attr = attrValue.value
  }
  Crafts(productData.value[indexCur.value]?.widgetList)
  if (productData.value[indexCur.value]?.craftAttrList) {
    productData.value[indexCur.value]?.craftAttrList.map((item) => {
      if (item?.craftVoList) {
        // craftsvalue.value.push(...item?.craftVoList, ...craftsvalue.value)
        craftsvalue.value.push(...item?.craftVoList)
      }
    })
  }
  // 去重 筛选属性值
  const data = new Set(craftsvalue.value)
  for (const i of data.values()) {
    if (i.effectCraftCode === formSelect.widgetCraftCode) {
      formSelect.effectCraftName = i.effectCraftName
      if (i.materialCraftAttrRels !== null) {
        categories.attr = [...i?.materialCraftAttrRels, ...categories.attr]
      }
      if (i.proprietaryCraftAttrRels !== null) {
        categories.attr = [...i?.proprietaryCraftAttrRels, ...categories.attr]
      }
      if (i.requiredAttrRel !== null) {
        categories.attr = [i?.requiredAttrRel, ...categories.attr]
      }
    }
  }

  // 工艺
}

// 属性值改变
async function attrChange() {
  formSelect.attrLimitDevelopValue = ''

  if (formSelect.widgetAttrCode === '') return
  const res = await BasicAPI.getDetails({
    code: formSelect.widgetAttrCode
  })
  if (res.data.basicAttributeLimitList.length) {
    options.value = res.data.basicAttributeLimitList
  }
  attrIsMulti.value = res.data.attrIsMulti
  attrKeyType.value = res.data.attrKeyType

  formSelect.widgetAttrName = res.data.attrName

  sku.value = res.data?.spuVoList
  // 判断是否有材质属性
  for (const i in sku.value) {
    sku.value[i].value = sku.value[i].originMaterialSpuCode
    sku.value[i].label = sku.value[i].materialSpuName
    sku.value[i].children = sku.value[i].selectSkus
    sku.value[i].selectSkus.forEach((item) => {
      item.value = item.originMaterialSkuCode
      item.label = item.materialSkuName
    })
  }
  if (attrIsMulti.value === 0) {
    formSelect.attrLimitDevelopValue = res.data.attrValueDefault
  }
  if (attrIsMulti.value === 1) {
    formSelect.attrLimitDevelopValue = res.data.attrValueDefault.split(',')
  }
}

// 获取工艺选项值
function addProperty(
  tree,
  labelkey = 'finishedProductName',
  valuekey = 'finishedProductCode'
) {
  if (tree && tree.length > 0) {
    for (let i = 0; i < tree.length; i++) {
      if (tree[i][valuekey] === formSelect.widgetCode) {
        if (tree[i]?.craftAttrList) {
          tree[i]?.craftAttrList.map((item) => {
            if (item?.craftVoList) {
              categories.craft = [...item?.craftVoList, ...categories.craft]
            }
          })
        }
      } else {
        addProperty(tree[i].widgetList, labelkey, valuekey)
      }
    }
  }
}

// 获取工艺
function Crafts(
  tree,
  labelkey = 'finishedProductName',
  valuekey = 'finishedProductCode'
) {
  if (tree && tree.length > 0) {
    for (let i = 0; i < tree.length; i++) {
      if (tree[i]?.craftAttrList) {
        tree[i]?.craftAttrList.map((item) => {
          if (item?.craftVoList) {
            dataFormat(item.craftVoList)
          }
        })
      }
      Crafts(tree[i].widgetList, labelkey, valuekey)
    }
  }
}

function dataFormat(data) {
  data.forEach((item) => {
    const indeCur = craftsvalue.value.findIndex(
      (val) => val.effectCraftCode === item.effectCraftCode
    )
    if (indeCur <= -1) {
      craftsvalue.value.push(item)
    }
  })
}

function setWideget(list, key = 'finishedProductCode') {
  const temp = []
  list.forEach((val) => {
    const index = temp.findIndex((item) => item[key] === val[key])
    if (index <= -1) {
      temp.push(val)
    }
  })
  return temp
}

// 获取部件  树形部件
function widgetToTree(
  allTree,
  labelkey = 'finishedProductName',
  valuekey = 'finishedProductCode'
) {
  function getTreeWidget(tree) {
    const widgets = []
    //
    if (tree && tree.length > 0) {
      for (const item of tree) {
        let all = [
          ...(item?.craftAttrList || []),
          ...(item?.proprietaryAttrList || [])
        ].filter((val) => val)
        let data = [
          ...getAllWidget(all),
          ...item?.widgetList.filter(
            (val) => val.parentProductCode === item.finishedProductCode
          )
        ]
        if (item?.children) {
          data = [
            ...data,
            ...item?.children.filter(
              (val) => val.parentProductCode === item.finishedProductCode
            )
          ]
        }

        if (all.length && data.length) {
          widgets.push({
            label: item.finishedProductName,
            value: item.finishedProductCode,
            children: getTreeWidget(data)
          })
        } else {
          widgets.push({
            label: item.finishedProductName,
            value: item.finishedProductCode,
            children: []
          })
        }
      }
    }
    return widgets
  }
  let data = getTreeWidget(allTree, labelkey, valuekey)
  return data
}

function getAllWidget(data) {
  if (!data) return []
  let list = []
  for (const item of data) {
    // 工艺部件
    if (item?.craftVoList) {
      // let craft = item.craftVoList.filter((val) =>val?.proprietaryCraftAttrRels || val?.requiredAttrRel)
      item.craftVoList.map((val) => {
        if (val?.proprietaryCraftAttrRels) {
          let indexAttr = val?.proprietaryCraftAttrRels.findIndex(
            (value) => value?.productVoList
          )
          if (indexAttr > -1) {
            list.push(...val?.proprietaryCraftAttrRels[indexAttr].productVoList)
          }
        }

        if (val?.requiredAttrRel) {
          let indexAttr = [val?.requiredAttrRel].findIndex(
            (value) => value?.productVoList
          )
          if (indexAttr > -1) {
            list.push(...[val?.requiredAttrRel][indexAttr].productVoList)
          }
        }
      })
    }
    // attrList
    if (item?.attrList) {
      let attr = item.attrList.filter((val) => val?.productVoList).flat()
      if (attr.length) {
        list.push(
          ...attr
            .map((val) => {
              return val.productVoList
            })
            .flat()
        )
      }
    }
    // 本身有的部件
    if (item?.productVoList) {
      list.push(...item.productVoList)
    }
  }
  return list
}

async function init() {
  // 拿到所有得数据
  productData.value = props.data

  // 复制数据
  let all = JSON.parse(JSON.stringify(props.alldata))
  all.widgetList = props.data

  // 获取树形部件
  categories.assembly = widgetToTree([all])
  productData.value = setWideget(productData.value)

  // 编辑时数据复显
  if (props.list?.widgetCode) {
    changeAssembly()
    ;(formSelect.widgetCode = props.list?.widgetCode
      ? props.list?.widgetCode
      : ''),
      (formSelect.widgetCraftCode = props.list?.widgetCraftCode
        ? props.list?.widgetCraftCode
        : '')

    // 判断是否有工艺 改变属性值
    if (formSelect.widgetCraftCode) {
      changeCraft()
    }
    formSelect.widgetAttrCode = props.list?.widgetAttrCode
      ? props.list?.widgetAttrCode
      : ''
    await attrChange()
    if (attrIsMulti.value === 0) {
      formSelect.attrLimitDevelopValue = props.list?.attrLimitDevelopValue
        ? props.list?.attrLimitDevelopValue
        : ''
    } else {
      formSelect.attrLimitDevelopValue = props.list?.attrLimitDevelopValue
        ? props.list?.attrLimitDevelopValue.split(',')
        : ''
    }
    formSelect.developValueFormat = props.list.developValueFormat
  }
}

init()
</script>

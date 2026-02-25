<template>
  <div class="attribute-type-container">
    <el-form
      ref="formRef"
      :label-width="70"
      :rules="rules"
      :model="form"
      label-position="right"
    >
      <el-row justify="space-between">
        <el-col :span="8">
          <el-form-item label="类型" prop="attrKeyType">
            <el-select
              v-model="form.attrKeyType"
              style="width: 100%"
              placeholder="选择类型"
              :disabled="
                (route.name === ROUTE_NAME_ENUM.ATTR_EDIT_ROUTE &&
                  !props.showSubmit) ||
                !!props.onlyattrKeyType
              "
              @change="handleAttrKeyChange"
            >
              <el-option
                v-for="t in typeOptions"
                :key="t.globalKey"
                :label="t.globalValue"
                :value="t.globalKey"
              />
            </el-select>
          </el-form-item>

          <el-form-item
            v-if="tableContentKeys.includes(form.attrKeyType)"
            label="模板"
          >
            <el-select
              v-model="currentTemplate"
              style="width: 100%"
              placeholder="选择模板"
              clearable
              @change="applyTemplate"
            >
              <el-option
                v-for="t in attrSelectTemplates"
                :key="t.limitModelCode"
                :label="t.limitModelName"
                :value="t.limitModelCode"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <default-setting
            ref="refDefault"
            :form="form"
            :attrIsMulti="props.attrIsMulti"
          />
        </el-col>
      </el-row>
      <el-row justify="center">
        <el-col :span="24">
          <el-form-item label="内容" prop="limits">
            <div
              v-if="!tableContentKeys.includes(form.attrKeyType)"
              style="min-height: 250px"
            >
              <span>无</span>
            </div>
            <div v-else style="width: 100%">
              <div class="table-operations">
                <el-link
                  v-if="form.attrKeyType === KEY_TYPE_ENUM.FROM_MK"
                  type="primary"
                  link
                  @click="handleSelectSellingWare"
                  >选择商品</el-link
                >
                <append-value-model />
                <el-link type="primary" @click="sheetEditOpen = true">
                  高级编辑
                </el-link>
                <el-link
                  :disabled="
                    form.attrValueDefault?.forgeMulti.length == 0 &&
                    form.attrValueDefault?.multi.length == 0
                  "
                  type="primary"
                  @click="
                    () => {
                      setTemplateOpen = true
                      if (
                        form.attrIsMulti < 1 &&
                        form.attrKeyType === KEY_TYPE_ENUM.SINGLE_LIST
                      ) {
                        curTag = true
                      } else {
                        curTag = false
                      }
                    }
                  "
                >
                  设为模板
                </el-link>
              </div>
              <div class="table-wrapper">
                <el-table
                  v-loading="tableLoading"
                  :data="tableData"
                  border
                  style="width: 100%"
                >
                  <el-table-column prop="label" label="显示值" />
                  <el-table-column prop="value" label="出参值">
                    <template #default="{ row }">
                      <router-link
                        v-if="form.attrKeyType === KEY_TYPE_ENUM.FROM_MK"
                        class="text-blue-600 underline"
                        :to="
                          getCodePath(row.tem ? row.spu : row.temVlaue, true)
                        "
                      >
                        {{ row.value }}
                      </router-link>
                      <router-link
                        v-else-if="
                          form.attrKeyType !== KEY_TYPE_ENUM.SINGLE_LIST &&
                          form.attrKeyType !== KEY_TYPE_ENUM.FROM_MK
                        "
                        class="text-blue-600 underline"
                        :to="getCodePath(row.value, true)"
                      >
                        {{ row.value }}
                      </router-link>
                      <router-link
                        v-else-if="
                          form.attrKeyType === KEY_TYPE_ENUM.SINGLE_LIST &&
                          !row.tem
                        "
                        class="text-blue-600 underline"
                        :to="getCodePath(row.temVlaue, true)"
                      >
                        {{ row.value }}
                      </router-link>
                      <template v-else>
                        {{ row.value }}
                      </template>
                    </template>
                  </el-table-column>
                  <el-table-column prop="image" label="图片">
                    <template #default="{ row }">
                      <el-popover
                        placement="top-start"
                        :width="300"
                        trigger="hover"
                      >
                        <el-image
                          v-if="row.image"
                          :src="row.image"
                          alt=""
                          class="w-[200px] h-[200px]"
                        />
                        <template #reference>
                          <el-image
                            v-if="row.image"
                            :src="row.image"
                            alt=""
                            class="w-[100px] h-[100px]"
                          />
                        </template>
                      </el-popover>
                    </template>
                  </el-table-column>
                  <el-table-column prop="sortNo" label="排序" />
                  <el-table-column label="操作">
                    <template #default="{ row }">
                      <div>
                        <el-button
                          link
                          type="primary"
                          :disabled="isDisabled(row).status"
                          @click="setDefaultValue(row)"
                        >
                          设为默认值
                        </el-button>
                        <el-tooltip
                          v-if="
                            isDisabled(row).status &&
                            isDisabled(row).items.length &&
                            form.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT
                          "
                          effect="light"
                          placement="top"
                        >
                          <template #content>
                            <div class="space-x-1">
                              <span class="mr-1">互斥工艺</span>
                              <el-tag
                                v-for="craft in isDisabled(row).items"
                                :key="craft.mutexCraftName"
                                size="small"
                              >
                                {{ craft.mutexCraftName }}
                              </el-tag>
                            </div>
                          </template>
                          <el-button link type="warning"> 互斥工艺 </el-button>
                        </el-tooltip>
                        <el-button
                          link
                          type="danger"
                          @click="deleteAttribute(row)"
                        >
                          删除
                        </el-button>
                        <el-button link type="primary" @click="setImage(row)">
                          附图
                        </el-button>
                      </div>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
  <add-attribute
    :open="dialogOpen.addAttribute"
    title="添加属性"
    @close="dialogOpen.addAttribute = false"
    @add="handleAddAttribute"
  />
  <AppendImage
    :open="dialogOpen.addImage"
    title="添加图片"
    :data="ImageData"
    @close="dialogOpen.addImage = false"
    @add="handleAddImage"
  />
  <form-attribute
    v-if="dialogOpen.formAttribute"
    :open="dialogOpen.formAttribute"
    :default-codes="tableTemData"
    title="来源表单-属性"
    @close="dialogOpen.formAttribute = false"
    @add-attribute="handleAddAttributes"
  />
  <sheet-edit
    :open="sheetEditOpen"
    :sheet-table-data="tableData"
    @close="sheetEditOpen = false"
    @handle-export-data="handleExportData"
  />
  <form-craft
    v-if="dialogOpen.formCraft"
    :open="dialogOpen.formCraft"
    :default-codes="tableTemData"
    @close="dialogOpen.formCraft = false"
    @add-attribute="handleAddAttributes"
  />
  <form-material
    :open="dialogOpen.formMaterial"
    :sku-arr="form.spuVoList"
    title="来源表单-材质"
    @close="dialogOpen.formMaterial = false"
    @add-material="handleAddAttributes"
  />
  <form-product
    v-if="dialogOpen.formProduct"
    :open="dialogOpen.formProduct"
    :default-codes="tableTemData"
    @close="dialogOpen.formProduct = false"
    @add-attribute="handleAddAttributes"
  />
  <set-template
    v-if="setTemplateOpen"
    :open="setTemplateOpen"
    :data="form"
    :tag="curTag"
    :table-content-keys="tableContentKeys"
    :table-data="tableData"
    @close="setTemplateOpen = false"
  />
</template>

<script setup lang="jsx">
import { CraftAPI, BasicModel, MaterialAPI } from '@/api/system'
import { ElMessage, ElButton, ElLink } from 'element-plus'
import defaultSetting from './defaultSetting.vue'
// import addAttribute from './add-attribute.vue'
import addAttribute from '@/components/AppendLimit'
import AppendImage from '@/components/AppendImage'
import formMaterial from '@/components/SubstituteMaterial'
import formCraft from '@/components/FormCraft'
import formProduct from '@/components/FormProduct'
import formAttribute from '@/components/SelectAttribute'
import setTemplate from './template.vue'
import sheetEdit from '../sheet-edit.vue'
import { tableSelectAttrType } from '@const'
import { KEY_TYPE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import { getCodePath } from '@/utils'
import { h } from 'vue'
import to from 'await-to-js'
import { logicAnd } from '@vueuse/core'
import { useCreateInstance } from '@qiyin/hooks'
import SelectSellingWare from '@qiyin/components/SelectSellingware'
import { SellingAPI } from '@/api/__generated__'

const props = defineProps({
  showSubmit: {
    type: Boolean,
    default: false
  },
  onlyattrKeyType: {
    type: String,
    default: ''
  },
  form: {
    type: Object,
    default: () => {}
  },
  formAttrKeyType: {
    type: String,
    default: ''
  },
  tableDataTem: {
    type: Array,
    default: () => []
  },
  loadingSkeleton: {
    type: Boolean,
    default: false
  },
  attrIsMulti: {
    type: Number,
    default: 0
  },
  /*
  加载保存数据时 确保获取到值后再渲染
  */
  loadSetupTag: {
    type: Boolean,
    default: false
  },
  typeOptions: {
    type: Array,
    default: () => []
  },
  modelTemplate: {
    type: String,
    default: ''
  },
  /*
  编辑时 获取的模板内容值
  */
  attrTemplates: {
    type: Array,
    default: () => []
  },
  attrSelectTemplates: {
    type: Array,
    default: () => []
  }
})

const curTag = ref(false)
const route = useRoute()
const sku = ref([])
const tableData = ref([])
const attrTemplates = ref(props.attrTemplates)
const attrSelectTemplates = ref([])
const tableLoading = ref(false)
const ImageData = ref()
const dialogOpen = reactive({
  addAttribute: false,
  formAttribute: false,
  formMaterial: false,
  formCraft: false,
  formProduct: false,
  addImage: false
})
const dialogTag = ref('')
const setTemplateOpen = ref(false)
const sheetEditOpen = ref(false)
const currentTemplate = ref('')
const tableTemData = ref([])
// 表单 名称输入框
const typeOptions = ref(props.typeOptions)
const formRef = ref(null)
const refDefault = ref(null)
const tableContentKeys = ref(tableSelectAttrType)
const form = reactive({
  attrName: '',
  attrCode: '',
  attrUnit: '',
  attrIsMulti: 0,
  attrValueDefault: {
    // 多选默认值
    multi: [],
    // 非手输类型单选默认值
    forgeMulti: [],
    // 手输类型默认值
    single: {}
  },
  attrValueType: '',
  attrKeyType: props.form.attrKeyType,
  remark: '',
  sortNo: 1,
  curStatus: 0,
  isDel: 0,
  attrCateCode: route.query.attrCateCode || '',
  spuVoList: []
})
const createInstance = useCreateInstance()

const rules = reactive({
  attrCode: [
    {
      message: '缺少属性编码',
      trigger: 'blur'
    }
  ],
  attrKeyType: [
    {
      required: true,
      message: '缺少属性类型',
      trigger: 'change'
    }
  ],
  attrValueDefault: [
    {
      required: true,
      message: '缺少属性默认值',
      trigger: 'change',
      validator: (rule, value) => {
        if (form.attrIsMulti && form.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT)
          return true
        if (form.attrIsMulti <= 0) {
          // 单选 有手输文本的 还有选择的 所以单选的时候要区分
          return value.single.value?.length > 0 || value.forgeMulti.length > 0
        } else {
          return true
        }
      }
    }
  ],
  // 'attrValueDefault.single.value': [{
  //   required: true,
  //   message: '缺少属性默认值',
  //   trigger: 'change'
  // }],
  limits: [
    {
      message: '缺少属性内容',
      validator: (rule, value) => {
        if (tableContentKeys.value.includes(form.attrKeyType)) {
          return !!tableData.value.length
        }
        return true
      }
    }
  ]
})

// 监听数据，表单数据的类型数据发生改变的时候重置表单校验
watch(
  () => form.attrKeyType,
  (attrKeyType, val) => {
    formRef.value.clearValidate()
    if (props.onlyattrKeyType === KEY_TYPE_ENUM.FROM_MK) {
      form.attrKeyType = KEY_TYPE_ENUM.FROM_MK
    } else if (props.onlyattrKeyType === KEY_TYPE_ENUM.FROM_CRAFT) {
      form.attrKeyType = KEY_TYPE_ENUM.FROM_CRAFT
    }
  }
)
watch(
  () => props.loadSetupTag,
  () => {
    Object.assign(form, props.form)
    tableData.value = props.tableDataTem
    attrSelectTemplates.value = props.attrSelectTemplates.length
      ? props.attrSelectTemplates
      : []
    currentTemplate.value = props.modelTemplate
  }
)

watch(
  () => props.attrTemplates,
  () => {
    Object.assign(form, props.form)
    tableData.value = props.tableDataTem
    attrSelectTemplates.value = props.attrSelectTemplates.length
      ? props.attrSelectTemplates
      : []
    currentTemplate.value = props.modelTemplate
  }
)

watch([() => props.attrIsMulti, () => form.attrKeyType], () => {
  if ('attrIsMulti' in props && props.attrIsMulti !== null)
    form.attrIsMulti = props.attrIsMulti
  // if (form.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT && props.attrIsMulti > 0) {
  //   rules.attrValueDefault[0].required = false
  // } else {
  //   rules.attrValueDefault[0].required = true
  // }

  // 多选时 默认值可以为空  将默认值变为非必选项
  if (props.attrIsMulti > 0) {
    rules.attrValueDefault[0].required = false
  } else {
    rules.attrValueDefault[0].required = true
  }
})

async function init() {
  if (props.loadingSkeleton) {
    Object.assign(form, props.form)
    Object.assign(
      tableData.value,
      JSON.parse(JSON.stringify(props.tableDataTem))
    )
    currentTemplate.value = props.form.modelCode
  }
  attrTemplates.value.forEach((item) => {
    if (item.limitModelType === form.attrKeyType) {
      attrSelectTemplates.value.push(item)
    }
  })
  tableData.value.forEach((val) => {
    val.tem = true
  })
  // 判断是否是模板值
  // const selections = attrSelectTemplates.value.map(async (item) => {
  //   return new Promise((resolve, reject) => {
  //     BasicModel.getModelDetails({
  //       code: item.limitModelCode
  //     }).then((res) => resolve(res.data))
  //   })
  // })
  // const res = await Promise.all(selections)
  // res.forEach((val) => {
  //   val.modelLimit.forEach((item) => {
  //     const indexCur = tableData.value.findIndex(
  //       (val) => val.value === item.attrLimitDevelopValue
  //     )
  //     if (indexCur > -1) {
  //       tableData.value[indexCur].tem = false
  //       tableData.value[indexCur].temVlaue = item.attrCode
  //     }
  //   })
  // })
}

function setImage(data) {
  ImageData.value = data
  dialogOpen.addImage = true
}

async function applyTemplate(value) {
  if (value) {
    const res = await BasicModel.getModelDetails({
      code: value
    })
    if (res.code === 200) {
      const { limitModelDefault, modelLimit } = res.data
      if (
        form.attrKeyType === KEY_TYPE_ENUM.INTEGER ||
        form.attrKeyType === KEY_TYPE_ENUM.TEXT
      ) {
        form.attrValueDefault.single.value = limitModelDefault
      } else if (
        (form.attrIsMulti < 1 && form.attrKeyType !== KEY_TYPE_ENUM.INTEGER) ||
        (form.attrIsMulti < 1 && form.attrKeyType !== KEY_TYPE_ENUM.TEXT)
      ) {
        form.attrValueDefault.forgeMulti = formatDefaultValue(
          limitModelDefault,
          modelLimit
        )
      } else {
        form.attrValueDefault.multi = formatDefaultValue(
          limitModelDefault,
          modelLimit
        )
      }
      tableData.value = modelLimit.map((i) => limitTemAdapter(i))
      // 切换到材质模板时sku详情赋值
      if (form.attrKeyType === KEY_TYPE_ENUM.FROM_MK) {
        updateSpuVoList()
      }
    } else {
      ElMessage.error(res.msg)
    }
  }
}

function handleAddImage(data) {
  const indexCur = tableData.value.findIndex((val) => val.value === data.value)
  if (indexCur > -1) {
    tableData.value[indexCur].image = data.image
    dialogOpen.addImage = false
  }
}

function handleAddAttribute(form) {
  const labelIndex = tableData.value.findIndex((i) => i.label === form.label)
  if (labelIndex > -1) return ElMessage.error('重复的显示值')
  const valueIndex = tableData.value.findIndex((i) => i.value === form.value)
  if (valueIndex > -1) return ElMessage.error('重复的出参值')
  tableData.value.push({
    tem: true,
    label: form.label,
    value: form.value,
    sortNo: form.sortNo
  })

  dialogOpen.addAttribute = false
}
watch(
  () => tableData.value,
  (newv, oldv) => {
    if (form?.attrCode) {
      const allcode = tableData.value.map((item) => item.value)
      form.spuVoList.forEach((item) => {
        item.selectSkus = item.allSkus.filter((sitem) =>
          allcode.includes(sitem.originMaterialSkuCode)
        )
      })
      form.spuVoList = form.spuVoList.filter(
        (item) => item.selectSkus.length !== 0
      )
    }
  }
)
async function updateSpuVoList() {
  const allcode = tableData.value.map((item) => item.value)

  // 空数组调用getSpuBySku后台500报错,所以判断后赋值
  if (allcode.length) {
    const res = await MaterialAPI.getSpuBySku(allcode)
    form.spuVoList = res.data
  } else {
    form.spuVoList = []
  }
}

function handleSelectSellingWare() {
  createInstance((destroy) => {
    return (
      <SelectSellingWare
        open
        getPageRequest={SellingAPI.getList}
        getCategoryRequest={SellingAPI.getCategory}
        searchApi={SellingAPI.getChildCategory}
        onSelect={(rows) => {
          tableData.value.push(
            ...rows.map((i) => {
              return {
                tem: true,
                label: i.sellingWareName,
                value: 'MK-' + i.sellingWareCode,
                sortNo: 1
              }
            })
          )
          destroy()
        }}
      />
    )
  })
}

function handleAddAttributes(data) {
  if (dialogTag.value === 'formMaterial') {
    const emitData = []
    data.forEach((item, index) => {
      for (const i of item.selectSkus) {
        const target = item.selectSkus.find(
          (j) => j.originMaterialSkuCode === i.originMaterialSkuCode
        )
        if (target) {
          emitData.push({
            tem: true,
            label: target.materialSkuName,
            value: target.originMaterialSkuCode,
            spu: target.materialSpuCode,
            sortNo: index + 1
          })
        }
      }
    })

    const table = emitData
    tableData.value = []
    // tableData.value.push(...table)
    tableData.value = table
    // updateSpuVoList()
    form.spuVoList = data
    sku.value = []
  } else if (dialogTag.value === 'formAttribute') {
    const table = []
    for (const item of data) {
      // const valueIndex = tableData.value.findIndex(
      //   (i) => i.value === item.attrCode
      // )
      // if (valueIndex > -1) continue
      table.push({
        tem: true,
        label: item.attrName,
        value: item.attrCode,
        sortNo: item.sortNo
      })
    }
    // tableData.value.push(...table)
    tableData.value = table
  } else if (dialogTag.value === 'formProduct') {
    const table = []
    for (const item of data) {
      // const valueIndex = tableData.value.findIndex(
      //   (i) => i.value === item.finishedProductCode
      // )
      // if (valueIndex > -1) continue
      table.push({
        tem: true,
        label: item.finishedProductName,
        value: item.finishedProductCode,
        sortNo: 1
      })
    }
    // tableData.value.push(...table)
    tableData.value = table
  } else {
    const table = []
    for (const item of data) {
      // const valueIndex = tableData.value.findIndex(
      //   (i) => i.value === item.effectCraftCode
      // )
      // if (valueIndex > -1) continue
      table.push({
        tem: true,
        label: item.effectCraftName,
        value: item.effectCraftCode,
        sortNo: 1
      })
    }
    tableData.value = table
  }
  dialogOpen[dialogTag.value] = false
  dataProcessor()
}

function deleteAttribute(row) {
  tableData.value = tableData.value.filter((i) => i !== row)

  // 删除的值中有默认值 删除默认值
  if (form.attrValueDefault.single.value === row.value)
    form.attrValueDefault.single = {}
  if (
    form.attrValueDefault.forgeMulti.map((i) => i.value).includes(row.value)
  ) {
    form.attrValueDefault.forgeMulti = []
  }
  if (form.attrValueDefault.multi.map((i) => i.value).includes(row.value)) {
    form.attrValueDefault.multi = form.attrValueDefault.multi.filter(
      (i) => i.value !== row.value
    )
  }

  // 删除了材质表格内的数据时候触发这个函数
  if (form.attrKeyType === KEY_TYPE_ENUM.FROM_MK) {
    updateSpuVoList()
  }
}

function setDefaultValue(row) {
  if (
    (form.attrIsMulti < 1 && form.attrKeyType !== KEY_TYPE_ENUM.INTEGER) ||
    (form.attrIsMulti < 1 && form.attrKeyType !== KEY_TYPE_ENUM.TEXT)
  ) {
    form.attrValueDefault.forgeMulti = [row]
  } else {
    form.attrValueDefault.multi.push(row)
  }
  formRef.value.clearValidate()
}

function isDisabled(row) {
  if (
    (form.attrIsMulti < 1 && form.attrKeyType !== KEY_TYPE_ENUM.INTEGER) ||
    (form.attrIsMulti < 1 && form.attrKeyType !== KEY_TYPE_ENUM.TEXT)
  ) {
    const single = form.attrValueDefault.forgeMulti
    if (single) {
      const isIncludesSingle = single.map((i) => i.value).includes(row.value)
      return {
        status: isIncludesSingle,
        items: []
      }
    } else {
      return {
        status: false,
        items: []
      }
    }
  }
  const values = form.attrValueDefault.multi
  const isIncludes = values.map((i) => i.value).includes(row.value)
  if (form.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT) {
    const codes = values.map((i) => i.value)
    if (row.model) {
      const mutex = row.model.effectCraftMutexRels.filter((i) =>
        codes.includes(i.mutexCraftCode)
      )
      return {
        status: !!mutex.length || isIncludes,
        items: mutex
      }
    }
  }

  return {
    status: isIncludes,
    items: []
  }
}

// function handleCloseTag (value) {
//   if ((form.attrIsMulti < 1 && form.attrKeyType !== KEY_TYPE_ENUM.INTEGER) || (form.attrIsMulti < 1 && form.attrKeyType !== KEY_TYPE_ENUM.TEXT)) {
//     form.attrValueDefault.forgeMulti = form.attrValueDefault.forgeMulti.filter(i => i.value !== value.value)
//   } else {
//     form.attrValueDefault.multi = form.attrValueDefault.multi.filter(i => i.value !== value.value)
//   }
// }

function handleExportData(data, obj) {
  data.forEach((item) => {
    for (const key in obj) {
      // label value sortNo  这里应该也还可以循环
      if (key === 'Display') {
        item.label = item[key]
      } else if (key === 'Develop') {
        item.value = item[key]
      } else {
        item.sortNo = item[key]
      }
    }
  })
  // 高级编辑的回显问题 和存在表格存在undefined或者空字符串的问题
  // eslint-disable-next-line prefer-const
  let newdata = data.filter((item) =>
    Object.values(item).some((val) => val !== undefined && val !== '')
  )
  tableData.value = newdata
  // 操作默认值如果 exel操作了有默认值的数据 判断是单选还是多选 然后进行过滤
  if (form.attrIsMulti > 0) {
    form.attrValueDefault.multi = form.attrValueDefault?.multi?.filter(
      (item) => {
        return newdata.find((prop) => {
          return prop.Develop === item.Develop
        })
      }
    )
  } else {
    form.attrValueDefault.forgeMulti =
      form.attrValueDefault?.forgeMulti?.filter((item) => {
        return newdata.find((prop) => {
          return prop.Develop === item.Develop
        })
      })
  }
  sheetEditOpen.value = false
}

async function dataProcessor() {
  if (form.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT) {
    tableLoading.value = true
    const [err, res] = await to(
      CraftAPI.batchDetails(tableData.value.map((i) => i.value))
    )
    for (const item of res.data) {
      const index = tableData.value.findIndex(
        (i) => i.value === item.effectCraftCode
      )
      if (index > -1) {
        tableData.value[index].model = item
      }
    }
    tableLoading.value = false
  }
}
function appendValueModel() {
  const labelMappings = {
    [KEY_TYPE_ENUM.SINGLE_LIST]: {
      label: '选择数据',
      dialog: toRef(dialogOpen, 'addAttribute')
    },
    [KEY_TYPE_ENUM.FROM_ATTRS]: {
      label: '选择属性',
      dialog: toRef(dialogOpen, 'formAttribute')
    },
    [KEY_TYPE_ENUM.FROM_MK]: {
      label: '选择材质',
      dialog: toRef(dialogOpen, 'formMaterial')
    },
    [KEY_TYPE_ENUM.FROM_CRAFT]: {
      label: '选择工艺',
      dialog: toRef(dialogOpen, 'formCraft')
    },
    [KEY_TYPE_ENUM.FROM_PRODUCT]: {
      label: '选择产品',
      dialog: toRef(dialogOpen, 'formProduct')
    }
  }
  return h(
    ElLink,
    {
      type: 'primary',
      onClick() {
        labelMappings[form.attrKeyType].dialog.value = true
        tableTemData.value = []
        tableData.value.forEach((element) => {
          if (element.tem) {
            tableTemData.value.push(element.value)
          }
        })
        dialogTag.value = labelMappings[form.attrKeyType].dialog._key
      }
    },
    () => labelMappings[form.attrKeyType].label
  )
}

async function handleAttrKeyChange(value) {
  tableData.value = []
  // 表格值便更换需要更新spu
  updateSpuVoList()
  currentTemplate.value = []
  // 获取模板内容数据赋值它
  const attrTemplate = await BasicModel.getModelAll({
    type: value
  })
  attrTemplates.value = attrTemplate.data
  attrSelectTemplates.value = []
  attrTemplates.value.forEach((item) => {
    if (item.limitModelType === value) {
      attrSelectTemplates.value.push(item)
    }
  })
  tableData.value = []
  form.attrValueDefault = {
    multi: [],
    single: {},
    forgeMulti: []
  }
}

function limitAdapter(limit) {
  return {
    tem: true,
    label: limit.attrLimitDisplayValue,
    value: limit.attrLimitDevelopValue,
    sortNo: limit.sortNo,
    model: limit?.model || null
  }
}

function limitTemAdapter(limit) {
  return {
    tem: false,
    label: limit.attrLimitDisplayValue,
    value: limit.attrLimitDevelopValue,
    temVlaue: limit.attrCode,
    sortNo: limit.sortNo
  }
}

function formatDefaultValue(value, list) {
  // eslint-disable-next-line array-callback-return
  return value.split(',').map((value) => {
    const target = list.find((i) => i.attrLimitDevelopValue === value)
    if (target) {
      return limitAdapter(target)
    }
  })
}
defineExpose({
  tableData,
  form,
  attrSelectTemplates,
  formRef,
  currentTemplate,
  validate: async () => {
    return formRef.value?.validate()
  }
})
init()
</script>

<style lang="scss" scoped>
.append-container {
  padding: 10px 20px;
}

.form-content {
  display: flex;
}

.attribute-type-container {
  border: 1px solid #cccccc;
  padding: 14px 40px;
}

.table-operations {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 8px;

  > * {
    margin-left: 10px;
  }
}

.multi-default {
  border: 1px solid #cccccc;
  padding: 4px 12px;
  border-radius: 4px;
  width: 100%;
  min-height: 32px;

  > * {
    margin-right: 6px;
  }
}

.table-wrapper {
  width: 100%;
}
</style>

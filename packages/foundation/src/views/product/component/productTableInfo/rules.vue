<template>
  <el-form-item>
    <div class="flex justify-between items-center w-full">
      <h3>商品规则</h3>
      <div v-if="!isReadOnly">
        <el-button size="small" type="primary" @click="batchCopyToProduct">
          批量复制至产品
        </el-button>
        <el-button size="small" type="primary" @click="batchCopyToWidget">
          批量复制至部件
        </el-button>
        <el-button size="small" type="primary" @click="addData">
          批量编辑
        </el-button>
        <el-button size="small" type="primary" @click="addData">
          新增规则
        </el-button>
        <el-button size="small" type="danger" @click="deleteList">
          批量删除
        </el-button>
      </div>
    </div>
    <el-table
      ref="tableRef"
      :data="tableList"
      row-key="widgetAttrCode"
      border
      max-height="500px"
      size="small"
      style="width: 100%"
      @selection-change="selectFun"
    >
      <el-table-column v-if="!isReadOnly" type="selection" width="35" />
      <el-table-column
        prop="widgetCode"
        label="部件"
        width="130"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <router-link
            class="text-blue-600 underline"
            :to="{
              name: 'ProductDetail',
              query: { finishedProductCode: row.widgetCode }
            }"
            >{{ row.widgetCode }}</router-link
          >
        </template>
      </el-table-column>
      <el-table-column
        prop="widgetCraftName"
        label="工艺"
        width="130"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        prop="widgetAttrCode"
        label="编码"
        width="130"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <router-link
            class="text-blue-600 underline"
            :to="{
              name: 'AttributeDetail',
              query: { attrCode: row.widgetAttrCode }
            }"
            >{{ row.widgetAttrCode }}</router-link
          >
        </template>
      </el-table-column>
      <el-table-column
        prop="widgetAttrName"
        label="属性名"
        width="130"
        show-overflow-tooltip
      />
      <el-table-column
        prop="developValueFormat"
        label="商品控件关联公式"
        show-overflow-tooltip
      >
      </el-table-column>
      <cols />
    </el-table>
  </el-form-item>
  <add
    v-if="dialogOpen.selectProprietaryAttribute"
    :open="dialogOpen.selectProprietaryAttribute"
    @change="addShopList"
    :detail="props.detail"
    :alldata="props.alldata"
    :data="flatWidgets"
    :list="listIndex"
    @close="dialogOpen.selectProprietaryAttribute = false"
  />
  <form-product
    v-if="dialogOpen.product"
    :open="dialogOpen.product"
    @close="dialogOpen.product = false"
    @add-attribute="
      (val) =>
        handleAddAttributes(selection, val).then(
          () => (dialogOpen.product = false)
        )
    "
  />
</template>
<script setup lang="jsx">
import { ProductAPI } from '@api/index'
import add from './add.vue'
import { ElButton, ElMessage } from 'element-plus'
import { nestedWidgets } from '@qiyin/utils'
import { KEY_TYPE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import formProduct from '@/components/FormProduct'
import to from 'await-to-js'
import { useCol, useCreateInstance } from '@qiyin/hooks'
import QyDialog from '@qiyin/components/qyDialog'
import SelectWidget from '../addWidget/addWidget'
const createInstance = useCreateInstance()
const emit = defineEmits(['change'])
const props = defineProps({
  detail: {
    type: Object,
    default: null
  },
  alldata: {
    type: Object,
    default: null
  },
  config: {
    type: Array,
    default: () => []
  },
  widget: {
    type: Array,
    default: () => []
  }
})
const selection = ref([])
const widgetList = ref(props.widget.length ? props.widget : [])
const tableRef = ref(null)
const tableList = ref(
  props.detail?.viewRuleList ? props.detail.viewRuleList : []
)
const route = useRoute()
const isReadOnly = computed(
  () => route.name === ROUTE_NAME_ENUM.COMMODITY_DETAIL_ROUTE
)
const dialogOpen = reactive({
  selectProprietaryAttribute: false,
  mutexCraft: false,
  product: false,
  widget: false
})

const listIndex = ref()

// 获取产品下所有的平面部件 作用：动态值判断商品信息是否删除
const flatWidgets = computed(() => {
  const widgets = []
  function trans(list) {
    for (const item of list) {
      const index = widgets.findIndex(
        (val) => val.finishedProductCode === item.finishedProductCode
      )
      if (index <= -1) {
        widgets.push(item)
      }
      //  所有属性值里的部件
      let all = [
        ...(item?.craftAttrList || []),
        ...(item?.proprietaryAttrList || []),
        ...(item?.widgetList || [])
      ].filter((val) => val)
      if (all.length) {
        let data = getAllWidget(all)
        if (data.length) {
          widgets.push(...data)
          trans(data ?? [])
        }
      }
      // 属性下的部件
      if (
        item?.widgetList &&
        item.finishedProductCode !== props.alldata.finishedProductCode
      ) {
        widgets.push(...item?.widgetList)
        trans(item?.widgetList ?? [])
      }
      trans(item?.children ?? [])
    }
  }

  trans([props.alldata, ...props.widget])
  return widgets
})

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

const { cols } = useCol([
  {
    label: '操作',
    width: 55,
    type: 'menu',
    menus: [
      {
        label: '编辑',
        function({ row }) {
          editAttr(row, true)
        }
      },
      {
        label: '复制至产品',
        function({ row }) {
          editAttr(row, false)
        }
      },
      {
        label: '复制至部件',
        function({ row }) {
          createInstance((destroy) => (
            <QyDialog layout={false} width="1300px" title="选择部件">
              <SelectWidget
                selectable
                onAddWidget={(val) => {
                  handleAddAttributes(row, val).then((i) => {
                    destroy()
                  })
                }}
              />
            </QyDialog>
          ))
        }
      }
    ]
  }
])

function emitData() {
  emit('change', tableList.value)
}

async function handleAddAttributes(rows, data) {
  const requests = rows.map((row) =>
    ProductAPI.copyRuleToProd({
      ruleId: row.ruleId,
      prodCode: data.map((val) => val.finishedProductCode).join(',')
    })
  )

  const [err] = await to(Promise.all(requests))

  if (!err) {
    ElMessage.success('批量复制规则成功')
  } else {
    ElMessage.error('批量复制规则失败')
    throw new Error(err)
  }
}

async function handleBatchAddWidgets(widgets) {
  if (!selection.value.length) {
    ElMessage.warning('请先选择要复制的规则')
    return
  }

  if (!widgets.length) {
    ElMessage.warning('请选择要复制到的部件')
    return
  }

  const requests = selection.value.map((row) =>
    ProductAPI.copyRuleToProd({
      ruleId: row.ruleId,
      prodCode: widgets.map((val) => val.finishedProductCode).join(',')
    })
  )

  const [err] = await to(Promise.all(requests))

  if (!err) {
    ElMessage.success('批量复制至部件成功')
  } else {
    ElMessage.error('批量复制至部件失败')
    throw new Error(err)
  }
}

function batchCopyToProduct() {
  if (!selection.value.length) {
    return ElMessage.warning('请先选择要复制的规则')
  }
  createInstance((destroy) => {
    return (
      <formProduct
        open
        onClose={() => destroy()}
        onAddAttribute={(val) =>
          handleBatchAddWidgets(val).then(() => destroy())
        }
      />
    )
  })
}

function batchCopyToWidget() {
  if (!selection.value.length) {
    return ElMessage.warning('请先选择要复制的规则')
  }
  createInstance((destroy) => {
    return (
      <QyDialog
        layout={false}
        width="1300px"
        title="选择部件"
        onClose={() => destroy()}
      >
        <SelectWidget
          selectable
          onAddWidget={(val) =>
            handleBatchAddWidgets(val).then(() => destroy())
          }
        />
      </QyDialog>
    )
  })
}

function addShopList(value) {
  if (typeof value.attrLimitDevelopValue === 'object') {
    value.attrLimitDevelopValue = value.attrLimitDevelopValue.join(',')
  }
  if (listIndex.value?.widgetAttrCode) {
    Object.assign(listIndex.value, value)
  } else {
    // 判断为同一个属性
    const curIndex = tableList.value.findIndex(
      (item) =>
        item.widgetAttrCode === value.widgetAttrCode &&
        item.widgetCode === value.widgetCode &&
        item?.widgetCraftCode === value?.widgetCraftCode &&
        item?.developValueFormat === value?.developValueFormat
    )

    if (curIndex > -1) {
      return ElMessage.warning('属性添加重复')
    }
    tableList.value.push(value)
  }
  emitData()
  dialogOpen.selectProprietaryAttribute = false
}

function editAttr(row, tag) {
  listIndex.value = row
  if (tag) {
    dialogOpen.selectProprietaryAttribute = true
  } else {
    dialogOpen.product = true
  }
}

function addData() {
  // if (!props.widget.length) return ElMessage.warning('请选择部件')
  listIndex.value = []
  dialogOpen.selectProprietaryAttribute = true
}

function selectFun(val) {
  selection.value = val
}

function deleteList() {
  // 删除不同部件的同一个属性
  selection.value.forEach((element) => {
    const index = tableList.value.findIndex(
      (val) =>
        val.widgetAttrCode === element.widgetAttrCode &&
        val.widgetCode === element.widgetCode
    )
    if (index > -1) {
      tableList.value.splice(index, 1)
    }
  })
  // const list = tableRef.value.getSelectionRows().map((i) => i.widgetAttrCode)
  // tableList.value = tableList.value.filter(
  //   (item) => !list.includes(item.widgetAttrCode)
  // )
  tableRef.value.clearSelection()
  emitData()
}
emitData()
</script>
<style lang="scss" scoped>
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
.append-header {
  display: flex;
  align-items: center;
  h2 {
    margin-left: 6px;
  }
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
.table-btn {
  width: 100%;
  text-align: right;
  margin-bottom: 6px;
}
:deep(.avatar-uploader .el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  width: 128px;
  height: 128px;
}

:deep(.avatar-disable .el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: not-allowed;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  width: 128px;
  height: 128px;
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
</style>

<template>
  <qy-dialog
    v-if="props.open"
    width="90vw"
    :title="`${props.attr.attrName}属性同步覆盖`"
    :model-value="props.open"
    :layout="false"
    align-center
    @cancel="emit('close')"
  >
    <div v-if="loading">
      <el-skeleton :rows="17"> </el-skeleton>
    </div>
    <div v-else class="space-y-4">
      <div v-if="Object.values(data).every((i) => !i.length)">
        <el-empty description="无数据"></el-empty>
      </div>
      <div v-else>
        <div class="h-[75vh] overflow-auto">
          <el-tabs type="border-card" class="demo-tabs">
            <el-tab-pane v-if="data.productAttrList?.length">
              <template #label>
                <span class="flex items-center space-x-1">
                  <span
                    class="icon-[fluent-mdl2--product]"
                    role="img"
                    aria-hidden="true"
                  ></span>
                  <span
                    >关联产品(<span class="text-red-400"
                      >{{ selection.product.length }}/{{
                        data.productAttrList.length
                      }}</span
                    >)</span
                  >
                </span>
              </template>
              <el-table
                ref="tableRef"
                border
                height="65vh"
                :data="data.productAttrList"
                @selection-change="(rows) => handleSelect(rows, 'product')"
              >
                <product-cols />
              </el-table>
            </el-tab-pane>
            <el-tab-pane v-if="data.craftAttrRelList?.length">
              <template #label>
                <span class="flex items-center space-x-1">
                  <span class="icon-[tdesign--tools]"></span>
                  <span
                    >关联工艺 (<span class="text-red-400"
                      >{{ selection.craft.length }}/{{
                        data.craftAttrRelList.length
                      }}</span
                    >)
                  </span>
                </span>
              </template>
              <el-table
                ref="tableRef"
                border
                height="65vh"
                :data="data.craftAttrRelList"
                @selection-change="(rows) => handleSelect(rows, 'craft')"
              >
                <craft-cols />
              </el-table>
            </el-tab-pane>
            <el-tab-pane v-if="data.craftProcessList?.length">
              <template #label>
                <span class="flex items-center space-x-1">
                  <span
                    class="icon-[fluent-mdl2--processing]"
                    role="img"
                    aria-hidden="true"
                  ></span>

                  <span
                    >关联工序 (<span class="text-red-400"
                      >{{ selection.process.length }}/{{
                        data.craftProcessList.length
                      }}</span
                    >)
                  </span>
                </span>
              </template>
              <el-table
                ref="tableRef"
                border
                height="65vh"
                :data="data.craftProcessList"
                @selection-change="(rows) => handleSelect(rows, 'process')"
              >
                <process-cols />
              </el-table>
            </el-tab-pane>
            <el-tab-pane v-if="data.machineValueList?.length">
              <template #label>
                <span class="flex items-center space-x-1">
                  <span
                    class="icon-[material-symbols--machine-image]"
                    role="img"
                    aria-hidden="true"
                  ></span>

                  <span
                    >关联机器 (<span class="text-red-400"
                      >{{ selection.machine.length }}/{{
                        data.machineValueList.length
                      }}</span
                    >)
                  </span>
                </span>
              </template>
              <el-table
                ref="tableRef"
                border
                height="65vh"
                :data="data.machineValueList"
                @selection-change="(rows) => handleSelect(rows, 'machine')"
              >
                <machine-cols />
              </el-table>
            </el-tab-pane>
            <div v-if="Object.values(data).every((i) => !i.length)">
              <el-empty class="h-full"></el-empty>
            </div>
          </el-tabs>
        </div>
        <div class="text-center mt-2">
          <el-button
            type="primary"
            class="w-64"
            @click="submit"
            :loading="submitLoading"
            >提交</el-button
          >
        </div>
      </div>
    </div>
  </qy-dialog>
</template>
<script setup lang="jsx">
import to from 'await-to-js'
import { CoverAPI } from '@api/index'
import { useCol } from '@qiyin/hooks'
import { ElButton, ElTableColumn, ElMessage, ElMessageBox } from 'element-plus'
import valueSelectCol from './valueSelectCol'
import defaultValueSelectCol from './defaultValueSelectCol.vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  attr: {
    type: Object,
    default: null
  }
})
const emit = defineEmits(['close'])

const loading = ref(true)
const attr = ref()
const attrType = ref()
const data = ref()
const valueSelectDialog = ref(false)
const tableRef = ref()
const submitLoading = ref(false)
const selection = ref({
  product: [],
  craft: [],
  machine: [],
  process: []
})

async function init() {
  loading.value = true

  const [err, res] = await to(
    CoverAPI.getAttrAssociationObj({
      code: props.attr.attrCode
    })
  )
  if (!err) {
    const keys = [
      'craftAttrRelList',
      'productAttrList',
      'craftProcessList',
      'machineValueList'
    ]
    const dataList = Object.fromEntries(keys.map((i) => [i, []]))
    const noDataList = []
    keys.forEach((key) => {
      res.data[key]?.forEach((item) => {
        if (
          !(
            item.newAttr.length ||
            item.oldAttr.length ||
            item.newDefault ||
            item.oldDefault
          )
        ) {
          noDataList.push(item)
        } else {
          item.newSelectAttr = []
          item.oldSelectAttr = item.oldAttr
          item.newDefaultList = []
          item.oldDefaultList = item.oldDefault?.split(',') ?? []
          dataList[key].push(item)
        }
      })
    })
    data.value = dataList
  }
  loading.value = false
}

watch(
  () => props.open,
  () => {
    if (props.open) init()
    else
      selection.value = {
        product: [],
        craft: [],
        machine: [],
        process: []
      }
  },
  { immediate: true }
)

const nameWidth = 200
const codeWidth = 200
const selectAttrWidth = 820

const selectCol = (row, type) => {
  return row.expand ? (
    <>
      <valueSelectCol
        label="覆盖属性"
        attrType={type}
        attr={row}
      ></valueSelectCol>
      <ElButton
        size="small"
        type="primary"
        link
        onClick={() => (row.expand = false)}
      >
        收起属性
      </ElButton>
    </>
  ) : (
    <ElButton
      size="small"
      type="success"
      link
      onClick={() => (row.expand = true)}
    >
      展开属性
    </ElButton>
  )
}

const defaultValueCol = (row, type) => {
  return row.expandDefault ? (
    <>
      <defaultValueSelectCol attrType={type} attr={row}></defaultValueSelectCol>
      <ElButton
        size="small"
        type="primary"
        link
        onClick={() => (row.expandDefault = false)}
      >
        收起默认值
      </ElButton>
    </>
  ) : (
    <ElButton
      size="small"
      type="success"
      link
      onClick={() => (row.expandDefault = true)}
    >
      展开默认值
    </ElButton>
  )
}

const { cols: craftCols } = useCol([
  {
    type: 'selection'
  },
  {
    label: '工艺名',
    prop: 'effectCraft.effectCraftName',
    width: nameWidth
  },
  {
    label: '工艺编码',
    prop: 'effectCraft.effectCraftCode',
    width: codeWidth
  },
  {
    width: selectAttrWidth,
    renderHeader(h) {
      return (
        <div class="flex items-start space-x-4">
          <span class="w-6/12 text-red-500 flex items-center space-x-1">
            <ElCheckbox
              checked
              onChange={(val) =>
                setCheckAllAttrValue(val, 'craftAttrRelList', 'old')
              }
            ></ElCheckbox>
            <span>旧属性值(删除未选中的)</span>
          </span>
          <span class="w-6/12 text-green-500 flex items-center space-x-1">
            <ElCheckbox
              onChange={(val) =>
                setCheckAllAttrValue(val, 'craftAttrRelList', 'new')
              }
            ></ElCheckbox>
            <span>新属性值(新增选中的)</span>
          </span>
        </div>
      )
    },
    render(h, { row }) {
      return selectCol(row, 'craft')
    }
  },
  {
    label: '操作',
    renderHeader(h) {
      return (
        <div class="flex items-start space-x-4">
          <span class="w-6/12 text-red-500 flex items-center space-x-1">
            <ElCheckbox
              checked
              onChange={(val) =>
                setCheckAllDefaultValue(val, 'craftAttrRelList', 'old')
              }
            ></ElCheckbox>
            <span>旧默认值(删除未选中的)</span>
          </span>
          <span class="w-6/12 text-green-500 flex items-center space-x-1">
            <ElCheckbox
              onChange={(val) =>
                setCheckAllDefaultValue(val, 'craftAttrRelList', 'new')
              }
            ></ElCheckbox>
            <span>新默认值(新增选中的)</span>
          </span>
        </div>
      )
    },
    render(h, { row }) {
      return defaultValueCol(row, 'craft')
    }
  }
])

const { cols: processCols } = useCol([
  {
    type: 'selection'
  },
  {
    label: '工序名',
    prop: 'craftProcess.craftProcessName',
    width: nameWidth
  },
  {
    label: '工序编码',
    prop: 'craftProcess.craftProcessCode',
    width: codeWidth
  },
  {
    label: '操作',
    renderHeader(h) {
      return (
        <div class="flex items-start space-x-4">
          <span class="w-6/12 text-red-500 flex items-center space-x-1">
            <ElCheckbox
              checked
              onChange={(val) =>
                setCheckAllAttrValue(val, 'craftProcessList', 'old')
              }
            ></ElCheckbox>
            <span>旧属性值(删除未选中的)</span>
          </span>
          <span class="w-6/12 text-green-500 flex items-center space-x-1">
            <ElCheckbox
              checked
              onChange={(val) =>
                setCheckAllAttrValue(val, 'craftProcessList', 'new')
              }
            ></ElCheckbox>
            <span>新属性值(新增选中的)</span>
          </span>
        </div>
      )
    },
    render(h, { row }) {
      return selectCol(row, 'process')
    }
  }
])

const { cols: machineCols } = useCol([
  {
    type: 'selection'
  },
  {
    label: '机器名',
    prop: 'workshopMachine.workshopMachineName',
    width: nameWidth
  },
  {
    label: '机器编码',
    prop: 'workshopMachine.workshopMachineNo',
    width: codeWidth
  },
  {
    label: '操作',
    renderHeader(h) {
      return (
        <div class="flex items-start space-x-4">
          <span class="w-6/12 text-red-500 flex items-center space-x-1">
            <ElCheckbox
              checked
              onChange={(val) =>
                setCheckAllAttrValue(val, 'machineValueList', 'old')
              }
            ></ElCheckbox>
            <span>旧属性值(删除未选中的)</span>
          </span>
          <span class="w-6/12 text-green-500 flex items-center space-x-1">
            <ElCheckbox
              checked
              onChange={(val) =>
                setCheckAllAttrValue(val, 'machineValueList', 'new')
              }
            ></ElCheckbox>
            <span>新属性值(新增选中的)</span>
          </span>
        </div>
      )
    },
    render(h, { row }) {
      return selectCol(row, 'machine')
    }
  }
])

const { cols: productCols } = useCol([
  {
    type: 'selection'
  },
  {
    label: '产品名',
    prop: 'finishedProduct.finishedProductName',
    width: nameWidth
  },
  {
    label: '产品编码',
    prop: 'finishedProduct.finishedProductCode',
    width: codeWidth
  },
  {
    width: selectAttrWidth,
    label: '操作',
    renderHeader(h) {
      return (
        <div class="flex items-start space-x-4">
          <span class="w-6/12 text-red-500 flex items-center space-x-1">
            <ElCheckbox
              checked
              onChange={(val) =>
                setCheckAllAttrValue(val, 'productAttrList', 'old')
              }
            ></ElCheckbox>
            <span>旧属性值(删除未选中的)</span>
          </span>
          <span class="w-6/12 text-green-500 flex items-center space-x-1">
            <ElCheckbox
              checked
              onChange={(val) =>
                setCheckAllAttrValue(val, 'productAttrList', 'new')
              }
            ></ElCheckbox>
            <span>新属性值(新增选中的)</span>
          </span>
        </div>
      )
    },
    render(h, { row }) {
      return selectCol(row, 'product')
    }
  },
  {
    renderHeader(h) {
      return (
        <div class="flex items-start space-x-4">
          <span class="w-6/12 text-red-500 flex items-center space-x-1">
            <ElCheckbox
              checked
              onChange={(val) =>
                setCheckAllDefaultValue(val, 'productAttrList', 'old')
              }
            ></ElCheckbox>
            <span>旧默认值(删除未选中的)</span>
          </span>
          <span class="w-6/12 text-green-500 flex items-center space-x-1">
            <ElCheckbox
              checked
              onChange={(val) =>
                setCheckAllDefaultValue(val, 'productAttrList', 'new')
              }
            ></ElCheckbox>
            <span>新默认值(新增选中的)</span>
          </span>
        </div>
      )
    },
    render(h, { row }) {
      return defaultValueCol(row, 'product')
    }
  }
])

function setCheckAllAttrValue(val, list, type) {
  if (val) {
    data.value[list].forEach((item) => {
      item[type === 'new' ? 'newSelectAttr' : 'oldSelectAttr'] =
        item[type === 'new' ? 'newAttr' : 'oldAttr']
    })
  } else {
    data.value[list].forEach((item) => {
      item[type === 'new' ? 'newSelectAttr' : 'oldSelectAttr'] = []
    })
  }
}

function setCheckAllDefaultValue(val, list, type) {
  if (val) {
    data.value[list].forEach((item) => {
      item[type === 'new' ? 'newDefaultList' : 'oldDefaultList'] =
        item[type === 'new' ? 'newDefault' : 'oldDefault'].split(',')
    })
  } else {
    data.value[list].forEach((item) => {
      item[type === 'new' ? 'newDefaultList' : 'oldDefaultList'] = []
    })
  }
}

function handleSelect(rows, type) {
  rows.forEach((i) => ((i.expand = true), (i.expandDefault = true)))
  selection.value[type] = rows
}

async function submit() {
  ElMessageBox.confirm('确认同步选中的属性值与默认值吗?', '提醒', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'info'
  })
    .then(async () => {
      submitLoading.value = true
      const mappings = {
        craftDel: 'delCraftAttrList',
        craftAdd: 'addCraftAttrList',
        productDel: 'delProductAttrList',
        productAdd: 'addProductAttrList',
        processDel: 'delCraftProcessList',
        processAdd: 'addCraftProcessList',
        machineDel: 'delMachineValueList',
        machineAdd: 'addMachineValueList'
      }
      const params = {
        craftRelList: [],
        productRelList: [],
        ...Object.fromEntries(Object.values(mappings).map((i) => [i, []]))
      }
      for (const key in selection.value) {
        const addList = params[mappings[key + 'Add']]
        const delList = params[mappings[key + 'Del']]
        for (const item of selection.value[key]) {
          item.newSelectAttr.map((attr) => {
            addList.push(attr)
          })

          for (const select of item.oldAttr) {
            const index = item.oldSelectAttr.findIndex((i) => i === select)
            if (index <= -1) {
              delList.push(select)
            }
          }
          if (key === 'product' || key === 'craft') {
            const isProduct = key === 'product'
            const defaultKey = isProduct
              ? 'productAttrDefault'
              : 'craftAttrDefaultValue'
            let defaults = item.attrRel[defaultKey].split(',') // 原有的默认值
            let defaultValues = item.oldDefault
              .split(',')
              .map((i) => i.split(':')[1]) // 所有可选的旧默认值
            const addDefaults = item.newDefaultList.map((i) => i.split(':')[1]) // 勾选的新默认值
            const saveDefaults = item.oldDefaultList.map((i) => i.split(':')[1]) // 勾选的旧默认值

            const notChecked = defaultValues.filter(
              (i) => !saveDefaults.includes(i)
            ) // 没有选中的默认值
            defaults = defaults.filter((i) => !notChecked.includes(i)) // 从原有默认值中删除没有选中的默认值

            defaults = [...new Set([...defaults, ...addDefaults])]
            params[isProduct ? 'productRelList' : 'craftRelList'].push({
              ...item.attrRel,
              [isProduct ? 'productAttrDefault' : 'craftAttrDefaultValue']:
                defaults.join(',')
            })
          }
        }
      }

      const [err, res] = await to(
        CoverAPI.coverAssociationObj({
          ...params,
          attrCode: props.attr.attrCode
        })
      )

      if (!err) {
        ElMessage.success('同步成功')
        emit('success')
      }
      submitLoading.value = false
    })
    .catch(() => {})
}
</script>
<style lang="postcss" scoped>
.title {
  @apply font-bold text-xl border-l-4 pl-2 mb-2 border-blue-500 border-solid border-t-0 border-r-0 border-b-0 sticky top-0 z-50 bg-white;
}
</style>

<template>
  <div>
    <div>
      <div class="flex items-center just-start">
        <h2>{{ titleName }}</h2>
        <!-- <h4 class="ml-4 text-blue-600">{{ titleName }}</h4> -->
      </div>
      <div>
        <el-table
          ref="tableRef"
          v-loading="loading"
          :data="tableData"
          row-key="effectCraftCode"
          border
          style="width: 100%"
          @selection-change="handleSelect"
          v-if="!props.profit_pf_code"
        >
          <el-table-column type="selection" reserve-selection width="35" />

          <el-table-column
            v-for="column in columns"
            :key="column.prop"
            :prop="column.prop"
            :label="column.label"
            show-overflow-tooltip
            align="center"
            :min-width="180"
          >
            <!-- 自定义表头 -->
            <template #header>
              <div class="flex items-center justify-center">
                {{ column.label }}
                <span
                  class="icon-[icon-park-outline--edit-two] ml-1 cursor-pointer"
                  v-if="column.isEditing"
                  @click="handleEdit(row, column, true)"
                ></span>
              </div>
            </template>

            <template #default="{ row }">
              <div class="flex items-center justify-center">
                <span v-if="!row[column.prop + 'Show'] && !row.isCopying">{{
                  row[column.prop]
                }}</span>
                <span
                  @click="handleEdit(row, column, false)"
                  class="icon-[icon-park-outline--edit-two] ml-1 cursor-pointer"
                  v-if="
                    column.isEditing &&
                    !row[column.prop + 'Show'] &&
                    !row.isCopying
                  "
                ></span>
                <div
                  v-if="
                    (row[column.prop + 'Show'] && column.isEditing) ||
                    row.isCopying
                  "
                  class="flex items-center justify-center"
                >
                  <!-- 单值修改框 -->
                  <el-input
                    style="width: 100px"
                    v-model="row[column.prop]"
                    class="mx-2"
                  />
                  <div class="mt-1" v-if="!row.isCopying">
                    <el-tooltip content="提交">
                      <span
                        class="icon-[icon-park-solid--correct] text-base hover:text-green-600 cursor-pointer"
                        @click="commitEditForm(row, column)"
                      ></span>
                    </el-tooltip>
                    <el-tooltip content="取消">
                      <span
                        class="icon-[icon-park-solid--error] text-base hover:text-red-600 cursor-pointer ml-1"
                        @click="cancelEditForm(row, column)"
                      ></span>
                    </el-tooltip>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            align="left"
            label="操作"
            show-overflow-tooltip
            v-if="props.profit_pf_code"
          >
            <template #default="{ row, $index }">
              <div v-if="!row.isCopying">
                <span
                  @click="editProfit(row)"
                  class="text-blue-600 cursor-pointer text-xs"
                >
                  编辑
                </span>
              </div>
              <div v-if="row.isCopying">
                <span
                  @click="saveProfitList(row, $index)"
                  class="text-blue-600 cursor-pointer text-xs"
                >
                  确认
                </span>
                <span
                  @click="cancelSaveProfitList(row, $index)"
                  class="text-red-600 cursor-pointer text-xs"
                >
                  取消
                </span>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <el-tabs
          tab-position="left"
          style="min-height: 300px"
          class="demo-tabs rounded"
          type="border-card"
          v-model="activeName"
          v-else
        >
          <el-tab-pane label="默认" name="default">
            <template #label>
              <div class="w-full text-center overflow-hidden text-ellipsis">
                默认
              </div>
            </template>
            <template #default>
              <el-table
                ref="tableRef"
                v-loading="loading"
                :data="tableData"
                row-key="code"
                border
                style="width: 100%"
                @selection-change="handleSelect"
              >
                <el-table-column
                  type="selection"
                  reserve-selection
                  width="35"
                />

                <el-table-column
                  v-for="column in columns"
                  :key="column.prop"
                  :prop="column.prop"
                  :label="column.label"
                  show-overflow-tooltip
                  align="center"
                  :min-width="180"
                >
                  <!-- 自定义表头 -->
                  <template #header>
                    <div class="flex items-center justify-center">
                      {{ column.label }}
                      <span
                        class="icon-[icon-park-outline--edit-two] ml-1 cursor-pointer"
                        v-if="
                          column.isEditing && column.prop !== '结果处理类型'
                        "
                        @click="handleEdit(row, column, true)"
                      ></span>
                    </div>
                  </template>

                  <template #default="{ row }">
                    <div class="flex items-center justify-center">
                      <span
                        v-if="!row[column.prop + 'Show'] && !row.isCopying"
                        >{{ row[column.prop] }}</span
                      >
                      <span
                        @click="handleEdit(row, column, false)"
                        class="icon-[icon-park-outline--edit-two] ml-1 cursor-pointer"
                        v-if="
                          column.isEditing &&
                          !row[column.prop + 'Show'] &&
                          !row.isCopying
                        "
                      ></span>
                      <div
                        v-if="
                          (row[column.prop + 'Show'] && column.isEditing) ||
                          row.isCopying
                        "
                        class="flex items-center justify-center"
                      >
                        <el-select
                          v-model="row.dealTypeValue"
                          style="width: 150px"
                          v-if="column.prop == '结果处理类型'"
                          @change="changeDeal(row)"
                        >
                          <el-option
                            v-for="item in typeList"
                            :key="item.globalKey"
                            :label="item.globalValue"
                            :value="item.globalKey"
                          />
                        </el-select>
                        <!-- 单值修改框 -->
                        <el-input
                          v-else
                          style="width: 100px"
                          v-model="row[column.prop]"
                          class="mx-2"
                        />
                        <div class="mt-1" v-if="!row.isCopying">
                          <el-tooltip content="提交">
                            <span
                              class="icon-[icon-park-solid--correct] text-base hover:text-green-600 cursor-pointer"
                              @click="commitEditForm(row, column)"
                            ></span>
                          </el-tooltip>
                          <el-tooltip content="取消">
                            <span
                              class="icon-[icon-park-solid--error] text-base hover:text-red-600 cursor-pointer ml-1"
                              @click="cancelEditForm(row, column)"
                            ></span>
                          </el-tooltip>
                        </div>
                      </div>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column
                  align="left"
                  label="操作"
                  show-overflow-tooltip
                  v-if="props.profit_pf_code"
                >
                  <template #default="{ row, $index }">
                    <div v-if="!row.isCopying">
                      <span
                        @click="editProfit(row)"
                        class="text-blue-600 cursor-pointer text-xs"
                      >
                        编辑
                      </span>
                    </div>
                    <div v-if="row.isCopying">
                      <span
                        @click="saveProfitList(row, $index)"
                        class="text-blue-600 cursor-pointer text-xs"
                      >
                        确认
                      </span>
                      <span
                        @click="cancelSaveProfitList(row, $index)"
                        class="text-red-600 cursor-pointer text-xs"
                      >
                        取消
                      </span>
                    </div>
                  </template>
                </el-table-column>
              </el-table>
            </template>
          </el-tab-pane>
          <el-tab-pane
            v-for="(item, index) in craftList"
            :key="item.effectCraftCode"
            :name="item.effectCraftCode"
          >
            <template #label>
              <div class="w-full text-center overflow-hidden text-ellipsis">
                {{ item.effectCraftName }}
              </div>
            </template>
            <template #default>
              <el-table
                :ref="(el) => setTableRef(el, index)"
                v-loading="loading"
                :data="item.list"
                row-key="effectCraftCode"
                border
                style="width: 100%"
                @selection-change="
                  (val) => {
                    handleSelect2(val, index)
                  }
                "
              >
                <el-table-column
                  type="selection"
                  reserve-selection
                  width="35"
                />

                <el-table-column
                  v-for="column in columns"
                  :key="column.prop"
                  :prop="column.prop"
                  :label="column.label"
                  show-overflow-tooltip
                  align="center"
                  :min-width="180"
                >
                  <!-- 自定义表头 -->
                  <template #header>
                    <div class="flex items-center justify-center">
                      {{ column.label }}
                      <span
                        class="icon-[icon-park-outline--edit-two] ml-1 cursor-pointer"
                        v-if="
                          column.isEditing && column.prop !== '结果处理类型'
                        "
                        @click="handleEdit(row, column, true, true, index)"
                      ></span>
                    </div>
                  </template>

                  <template #default="{ row }">
                    <div class="flex items-center justify-center">
                      <span
                        v-if="!row[column.prop + 'Show'] && !row.isCopying"
                        >{{ row[column.prop] }}</span
                      >
                      <span
                        @click="handleEdit(row, column, false)"
                        class="icon-[icon-park-outline--edit-two] ml-1 cursor-pointer"
                        v-if="
                          column.isEditing &&
                          !row[column.prop + 'Show'] &&
                          !row.isCopying
                        "
                      ></span>
                      <div
                        v-if="
                          (row[column.prop + 'Show'] && column.isEditing) ||
                          row.isCopying
                        "
                        class="flex items-center justify-center"
                      >
                        <!-- 单值修改框 -->
                        <el-select
                          v-model="row.dealTypeValue"
                          style="width: 150px"
                          v-if="column.prop == '结果处理类型'"
                          @change="changeDeal(row)"
                        >
                          <el-option
                            v-for="item in typeList"
                            :key="item.globalKey"
                            :label="item.globalValue"
                            :value="item.globalKey"
                          />
                        </el-select>
                        <el-input
                          v-else
                          style="width: 100px"
                          v-model="row[column.prop]"
                          class="mx-2"
                        />

                        <div class="mt-1" v-if="!row.isCopying">
                          <el-tooltip content="提交">
                            <span
                              class="icon-[icon-park-solid--correct] text-base hover:text-green-600 cursor-pointer"
                              @click="commitEditForm(row, column)"
                            ></span>
                          </el-tooltip>
                          <el-tooltip content="取消">
                            <span
                              class="icon-[icon-park-solid--error] text-base hover:text-red-600 cursor-pointer ml-1"
                              @click="cancelEditForm(row, column)"
                            ></span>
                          </el-tooltip>
                        </div>
                      </div>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column
                  align="left"
                  label="操作"
                  show-overflow-tooltip
                  v-if="props.profit_pf_code"
                >
                  <template #default="{ row, $index }">
                    <div v-if="!row.isCopying">
                      <span
                        @click="editProfit(row, true)"
                        class="text-blue-600 cursor-pointer text-xs"
                      >
                        编辑
                      </span>
                    </div>
                    <div v-if="row.isCopying">
                      <span
                        @click="saveProfitList(row, $index)"
                        class="text-blue-600 cursor-pointer text-xs"
                      >
                        确认
                      </span>
                      <span
                        @click="cancelSaveProfitList(row, $index)"
                        class="text-red-600 cursor-pointer text-xs"
                      >
                        取消
                      </span>
                    </div>
                  </template>
                </el-table-column>
              </el-table>
            </template>
          </el-tab-pane>
        </el-tabs>
        <!-- <pagination
        v-show="total > 0"
        v-model:page="queryForm.page"
        v-model:limit="queryForm.pageSize"
        :total="total"
        @pagination="getNewPage"
      /> -->
      </div>
    </div>
    <el-dialog
      v-model="skuDialogFlag"
      :title="skuDialogTitle"
      width="600"
      @closed="closeDialog"
      align-center
      draggable
      z-index="2000"
    >
      <template #default>
        <div v-if="props.material_pf_code">
          <el-tag
            size="small"
            v-for="sel in selection"
            :key="sel.skuCode"
            class="m-1"
            closable
            @close="updateSelections(sel)"
          >
            {{ sel.skuName }}
          </el-tag>
        </div>
        <div class="flex justify-start items-center mt-4">
          <div>
            <el-tag size="large" type="success">
              {{ skuDialogSelectColumn.label }}
            </el-tag>
          </div>
          <div class="ml-4">
            <el-select
              v-model="skuDialogSelectValue"
              placeholder="请选择"
              style="width: 100px"
              @change="skuDialogSelectValueChange"
            >
              <el-option
                v-for="item in skuDialogSelectList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </div>
          <div>
            <el-input-number
              :min="0"
              :max="skuDialogInputNumberMaxVal"
              v-model="skuDialogNumber"
              class="mx-4"
              :precision="2"
            />
          </div>
        </div>
      </template>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeDialog">取消</el-button>
          <el-button type="primary" @click="saveEditForm"> 提交 </el-button>
        </div>
      </template>
    </el-dialog>

    <rowEditDialog
      v-if="skuDialogEditRowFlag"
      :model-value="skuDialogEditRowFlag"
      :skuDialogEditRowData="skuDialogEditRowData"
      :skuDialogEditRowTitle="skuDialogEditRowTitle"
      :closeDialog="closeRowEditDialog"
      :editData="editProfitData"
      :craftList="craftList"
    />
  </div>
</template>

<script setup>
import { inject, nextTick, onMounted, ref } from 'vue'
import to from 'await-to-js'
import { PriceFormAPI, MaterialAPI, ProfitAPI, GlobalAPI } from '@api/index'
import rowEditDialog from './rowEditDialog/index.vue'

const loading = ref(false)
const tableRef = ref()
const tableData = ref([])
const total = ref(0)
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  category: [],
  conditions: ''
})
const editProfitData = ref()
const selection = ref([])
const columns = ref([])
const craftList = ref([])
const activeName = ref('default')
const skuDialogFlag = ref(false)
const skuDialogTitle = ref('')
const skuDialogNumber = ref(0)
const skuDialogSelectColumn = ref({
  label: '',
  prop: '',
  val: '',
  isEditing: true
})
const skuDialogSelectValue = ref('increase')
const skuDialogInputNumberMaxVal = ref(999999999999)
const skuDialogSelectList = [
  {
    value: 'increase',
    label: '增加'
  },
  {
    value: 'decrease',
    label: '减少'
  }
]

const skuDialogEditRowFlag = ref(false)
const skuDialogEditRowTitle = ref('')
const skuDialogEditRowData = ref({})
const typeList = ref([])
const editSingleSKURowData = ref({})
const tableRefs = ref([])
const props = defineProps({
  craft_pf_code: {
    type: String,
    default: ''
  },
  material_pf_code: {
    type: String,
    default: ''
  },
  profit_pf_code: {
    type: String,
    default: ''
  },
  titleCode: {
    type: String,
    default: ''
  },
  titleName: {
    type: String,
    default: ''
  }
})

const parentNode = inject('parentNode')
const setTableRef = (el, index) => {
  if (el) {
    tableRefs.value[index] = el
  }
}
// 当前页面滚动到最底部
const scrollToBottom = () => {
  if (parentNode.value) {
    parentNode.value.scrollIntoView({
      behavior: 'smooth',
      block: 'end'
    })
  }
}

watch(
  [
    () => props.craft_pf_code,
    () => props.material_pf_code,
    () => props.profit_pf_code
  ],
  (newVal, oldVal) => {
    console.log(newVal, oldVal)
    const changeHandlers = [
      { index: 0, handler: getCraftSKUData },
      { index: 1, handler: getMaterialSKUData },
      { index: 2, handler: getProfitSKUData }
    ]

    let hasChange = false

    changeHandlers.forEach(({ index, handler }) => {
      if (newVal[index] !== oldVal[index]) {
        if (newVal[index]) {
          hasChange = true
          handler()
        }
      }
    })

    // 如果没有任何变化，清空数据
    if (!hasChange) {
      tableData.value = []
      columns.value = []
    }
  }
)

onMounted(() => {
  tableData.value = []
  columns.value = []
})

async function fetchData(apiMethod, params, successCallback, errorMessage) {
  loading.value = true
  const [err, res] = await to(apiMethod(params))
  if (!err) {
    successCallback(res.data)
  }
  loading.value = false
}

const getMaterialSKUData = async () => {
  await fetchData(
    MaterialAPI.getFormBySpuCode,
    { code: props.material_pf_code },
    (data) => {
      if (!data.priceFormVO) {
        tableData.value = []
        columns.value = []
        return
      }
      const { result, cols } = transFromResult(data)
      tableData.value = result
      columns.value = cols
    },
    '获取材质表失败'
  )
  await nextTick(() => {
    scrollToBottom()
  })
}

const getCraftSKUData = async () => {
  await fetchData(
    PriceFormAPI.getFormAttrPage,
    { code: props.craft_pf_code },
    (data) => {
      const { result, cols } = transFromResult(data)
      tableData.value = result
      columns.value = cols
    },
    '获取工艺表失败'
  )
  await nextTick(() => {
    scrollToBottom()
  })
}

const getProfitSKUData = async () => {
  await fetchData(
    ProfitAPI.getSheetDetails,
    { code: props.profit_pf_code },
    (data) => {
      editProfitData.value = data
      const cols = [
        { label: '起始值', prop: '起始值', val: 'startNum', isEditing: true },
        { label: '截止值', prop: '截止值', val: 'endNum', isEditing: true },
        {
          label: '利润率(%)',
          prop: '利润率(%)',
          val: 'resultValue',
          isEditing: true
        },
        { label: '固定值', prop: '固定值', val: 'fixedNum', isEditing: true },
        {
          label: '结果处理类型',
          prop: '结果处理类型',
          val: 'dealTypeValue',
          isEditing: true
        }
      ]
      const changeStr = (val) => {
        console.log(typeList.value, 333)
        let arr = typeList.value.filter((i) => i.globalKey == val)
        if (arr.length) {
          return arr[0].globalValue
        } else {
          return ''
        }
      }
      let result = []
      if (data.profitItemList) {
        result = data.profitItemList?.map((li) => ({
          起始值: li.startNum / 100,
          截止值: li.endNum / 100,
          '利润率(%)': li.resultValue / 100,
          固定值: li.fixedNum / 100,
          id: li.id,
          linkCode: li.linkCode,
          linkType: li.linkType,
          dealTypeValue: li.dealTypeValue,
          结果处理类型: changeStr(li.dealTypeValue),
          data,
          isCopying: false
        }))
      }
      craftList.value = []
      if (data.craftProfitItemList && data.craftProfitItemList.length) {
        craftList.value = data.craftProfitItemList?.map((item) => {
          let arr = item.craftProfitItemList.map((li) => {
            return {
              起始值: li.startNum / 100,
              截止值: li.endNum / 100,
              '利润率(%)': li.resultValue / 100,
              固定值: li.fixedNum / 100,
              id: li.id,
              linkCode: li.linkCode,
              linkType: li.linkType,
              dealTypeValue: li.dealTypeValue,
              结果处理类型: changeStr(li.dealTypeValue),
              ...li,
              resultValue: li.resultValue / 100,
              isCopying: false
            }
          })
          return {
            effectCraftCode: item.craftCode,
            effectCraftName: item.craftName,
            list: arr,
            selection: [],
            isEdit: false,
            flag: false
          }
        })
      }
      tableData.value = result

      columns.value = cols
      tableRef.value.clearSelection()
      tableRefs.value.forEach((i) => {
        i.clearSelection()
      })
      scrollToBottom()
    },
    '获取利润表失败'
  )
  await nextTick(() => {
    scrollToBottom()
  })
}

const updateAttrValue = (item, newValue) => {
  // 如果 attrLimitDevelopValue 是字符串且包含数字，将数字部分替换为 newValue
  if (typeof item.attrLimitDevelopValue === 'string') {
    item.attrLimitDevelopValue = item.attrLimitDevelopValue.replace(
      /(\d+(\.\d+)?)/g, // 匹配数字部分，支持整数和浮点数
      newValue.toString() // 替换为新的值
    )
  } else {
    // 如果是数值，直接更新为新的值
    item.attrLimitDevelopValue = newValue
  }

  // 对 attrLimitDisplayValue 做类似处理
  if (typeof item.attrLimitDisplayValue === 'string') {
    item.attrLimitDisplayValue = item.attrLimitDisplayValue.replace(
      /(\d+(\.\d+)?)/g, // 匹配数字部分，支持整数和浮点数
      newValue.toString() // 替换为新的值
    )
  } else {
    // 如果是数值，直接更新为新的值
    item.attrLimitDisplayValue = newValue
  }
}

const commitEditForm = async (row, column) => {
  loading.value = true
  let data

  // 如果编辑的内容不符合规范 直接返回提示
  if (column.prop !== '结果处理类型') {
    if (!/^\d+(\.\d+)?$/.test(row[column.prop])) {
      ElMessage.error('请输入正确的数值')
      cancelEditForm()
      return
    }
  }

  // 构造更新数据的函数

  try {
    if (props.material_pf_code || props.craft_pf_code) {
      const processData = (data) => {
        data.attributelist.forEach((item) => {
          if (item.attrName === column.prop && item.sortNo === row.sortNo) {
            const newValue = row[column.prop]

            // 更新 item 中的 attrLimitDevelopValue 和 attrLimitDisplayValue
            updateAttrValue(item, newValue)
          }
        })
      }
      // 判断是 material 还是 craft 类型
      data = {
        ...(editSingleSKURowData.value.data.priceFormVO ||
          editSingleSKURowData.value.data)
      }

      // 更新 attributelist 数据
      processData(data)

      // 根据不同类型调用对应的 API
      const [err, res] = await to(PriceFormAPI.upForm(data))

      if (!err) {
        ElMessage.success('修改成功')

        if (props.material_pf_code) {
          getMaterialSKUData()
        } else if (props.craft_pf_code) {
          getCraftSKUData()
        }
      }
    } else if (props.profit_pf_code) {
      console.log(row, column, editSingleSKURowData.value, 'sdaasddsafasf')
      console.log(row)
      data = editProfitData.value
      let arr = ['startNum', 'endNum', 'fixedNum', 'resultValue']
      data.profitItemList.forEach((item, i) => {
        if (item.id === row.id) {
          if (arr.includes(column.val)) {
            item[column.val] = row[column.prop] * 100
          } else {
            item[column.val] = row[column.prop]
          }
          item.dealTypeValue = row.dealTypeValue
        }
      })

      let obj = {}

      craftList.value.forEach((item) => {
        item.list.forEach((i) => {
          if (i.id === row.id) {
            if (column.val === 'dealTypeValue') {
            } else {
              i[column.val] = row[column.prop]
            }
            i.resultValue = row.resultValue * 100
            i.startNum = row.startNum * 100
            i.endNum = row.endNum * 100
            i.fixedNum = row.fixedNum * 100
          } else {
            i.resultValue = i.resultValue * 100
            i.startNum = i.startNum * 100
            i.endNum = i.endNum * 100
            i.fixedNum = i.fixedNum * 100
          }
        })

        obj[item.effectCraftCode] = item.list
      })
      data.craftProfitItemList = obj

      const [err, res] = await to(ProfitAPI.upSheet(data))

      if (!err) {
        ElMessage.success('修改成功')
        getProfitSKUData()
      }
    } else {
      ElMessage.error('参数不匹配，无法更新数据')
    }
  } catch (error) {
    ElMessage.error('修改失败，发生了错误')
    console.error(error)
  } finally {
    loading.value = false
  }
}

const cancelEditForm = () => {
  if (props.material_pf_code) {
    getMaterialSKUData()
  } else if (props.craft_pf_code) {
    getCraftSKUData()
  } else if (props.profit_pf_code) {
    getProfitSKUData()
  }
}

function transFromResult(data) {
  const attributeListData = props.material_pf_code
    ? data.priceFormVO.attributelist
    : data.attributelist
  const groupedData = attributeListData.reduce((acc, item) => {
    if (!acc[item.sortNo]) acc[item.sortNo] = {}
    acc[item.sortNo][item.attrName] =
      parseFloat(item.attrLimitDevelopValue) || item.attrLimitDisplayValue
    acc[item.sortNo]['sortNo'] = item.sortNo
    acc[item.sortNo]['data'] = data
    acc[item.sortNo]['show'] = false
    if (props.material_pf_code) {
      acc[item.sortNo]['skuCode'] = item.skuCode
      acc[item.sortNo]['skuName'] = item.skuName
    }

    return acc
  }, {})

  const result = Object.values(groupedData)

  const uniqueFields = [
    ...new Set(attributeListData.map((item) => item.attrName))
  ]
  const cols = uniqueFields.map((field) => {
    const item = attributeListData.find((item) => item.attrName === field)
    const isNumeric = /^-?\d+(\.\d+)?$/.test(item.attrLimitDevelopValue.trim())
    return { prop: field, label: field, val: field, isEditing: isNumeric }
  })

  if (props.material_pf_code) {
    cols.unshift(
      { prop: 'skuCode', label: '编号', isEditing: false },
      { prop: 'skuName', label: '名称', isEditing: false }
    )
  }

  return { result, cols }
}

const openSkuDialog = () => {
  skuDialogFlag.value = true
  skuDialogTitle.value = '修改数值'
  console.log(selection.value)
}

const closeDialog = () => {
  // 选中单元格 或批量编辑的单个单元格
  skuDialogFlag.value = false
  selection.value = []
  tableRef.value?.clearSelection()
  tableRefs.value.forEach((i) => {
    i.clearSelection()
  })
  skuDialogSelectColumn.value = {
    label: '',
    prop: '',
    val: '',
    isEditing: true
  }
  skuDialogNumber.value = 0
  skuDialogSelectValue.value = 'increase'
  skuDialogInputNumberMaxVal.value = 999999999
}

const closeRowEditDialog = () => {
  skuDialogEditRowData.value = {}
  skuDialogEditRowFlag.value = false
  // getProfitSKUData();
}

const handleSelect = (val) => {
  selection.value = val
  console.log(selection.value)
}
const handleSelect2 = (val, index) => {
  craftList.value[index].selection = val
}
const updateSelections = (tag) => {
  selection.value.splice(selection.value.indexOf(tag), 1)
}

const saveEditForm = () => {
  if (props.material_pf_code) {
    saveMaterialEditForm()
  } else if (props.craft_pf_code) {
    saveMaterialEditForm()
  } else if (props.profit_pf_code) {
    saveProfitEditForm()
  }
}

const saveMaterialEditForm = async () => {
  let data
  if (props.material_pf_code) {
    data = selection.value[0].data.priceFormVO
  } else if (props.craft_pf_code) {
    data = selection.value[0].data
  } else {
    ElMessage.error('修改编辑参数失败')
    return
  }

  console.log(data)

  // 提取更新逻辑为一个函数，避免重复代码
  const updateAttributeValue = (dta, newValue) => {
    dta.attrLimitDevelopValue = updateString(
      dta.attrLimitDevelopValue,
      newValue
    )
    dta.attrLimitDisplayValue = updateString(
      dta.attrLimitDisplayValue,
      newValue
    )
  }

  // 遍历 selection 和 attributeList 更新数据
  selection.value.forEach((sel) => {
    data.attributelist.forEach((dta) => {
      if (
        sel.sortNo === dta.sortNo &&
        skuDialogSelectColumn.value.label === dta.attrName
      ) {
        updateAttributeValue(dta, skuDialogNumber.value)
      }
    })
  })

  // 构建编辑表单对象
  const editForm = { ...data }

  // 执行 API 请求
  const [err, res] = await to(PriceFormAPI.upForm(editForm))

  // 错误处理与反馈
  if (!err) {
    if (props.material_pf_code) {
      getMaterialSKUData()
    } else if (props.craft_pf_code) {
      getCraftSKUData()
    }
    ElMessage.success('修改编辑参数成功')
    closeDialog()
  } else {
    ElMessage.error('修改编辑参数失败', err)
  }
}

const saveProfitEditForm = async () => {
  let data = editProfitData.value
  console.log(selection.value, 888)
  selection.value.forEach((sel) => {
    data.profitItemList.forEach((dta) => {
      if (sel.id === dta.id) {
        let valResult = updateString(
          sel[skuDialogSelectColumn.value.label],
          skuDialogNumber.value
        )

        if (skuDialogSelectColumn.value.val === 'resultValue') {
          valResult = valResult * 100
        }
        if (skuDialogSelectColumn.value.val === 'startNum') {
          valResult = valResult * 100
        }
        if (skuDialogSelectColumn.value.val === 'endNum') {
          valResult = valResult * 100
        }
        if (skuDialogSelectColumn.value.val === 'fixedNum') {
          valResult = valResult * 100
        }

        dta[skuDialogSelectColumn.value.val] = valResult
      }
    })

    craftList.value.forEach((item) => {
      item.list.forEach((dta) => {
        if (dta.id === sel.id) {
          let valResult = updateString(
            sel[skuDialogSelectColumn.value.label],
            skuDialogNumber.value
          )

          if (skuDialogSelectColumn.value.val === 'resultValue') {
            valResult = valResult * 100
            item.none = true
          }
          if (skuDialogSelectColumn.value.val === 'startNum') {
            valResult = valResult * 100
            item.none = true
          }
          if (skuDialogSelectColumn.value.val === 'endNum') {
            valResult = valResult * 100
            item.none = true
          }
          if (skuDialogSelectColumn.value.val === 'fixedNum') {
            valResult = valResult * 100
            item.none = true
          }
          dta[skuDialogSelectColumn.value.val] = valResult
        }
      })
    })
  })
  let obj = {}
  craftList.value.forEach((item) => {
    if (!item.none) {
      item.list.forEach((i) => {
        i.resultValue = i.resultValue * 100
        i.startNum = i.startNum * 100
        i.endNum = i.endNum * 100
        i.fixedNum = i.fixedNum * 100
      })
    }

    obj[item.effectCraftCode] = item.list
  })
  data.craftProfitItemList = obj
  const editForm = Object.fromEntries(
    Object.entries(data).filter(
      ([key]) => !['relTreeMap', 'userIdList', 'userList'].includes(key)
    )
  )

  const [err, res] = await to(ProfitAPI.upSheet(editForm))

  // 错误处理与反馈
  if (!err) {
    ElMessage.success('修改编辑参数成功')
    getProfitSKUData()
    closeDialog()
  }
}

const openSkuEditRowDialog = () => {
  skuDialogEditRowFlag.value = true
}

const editProfit = (row, isCraft = false) => {
  // 以下操作传值给组件
  console.log(row, 666)
  openSkuEditRowDialog()
  if (isCraft) {
    skuDialogEditRowData.value = row
  } else {
    skuDialogEditRowData.value = {
      ...row.data.profitItemList.find((item) => item.id === row.id)
    }
    skuDialogEditRowData.value.resultValue /= 100
    skuDialogEditRowData.value.startNum /= 100
    skuDialogEditRowData.value.endNum /= 100
    skuDialogEditRowData.value.fixedNum /= 100
    skuDialogEditRowData.value.data = row.data
  }

  // row.isEditing = true
}

const delProfit = (row) => {
  const delSKUIds = []
  if (selection.value.length > 0) {
    selection.value.forEach((item) => {
      delSKUIds.push(item.id)
    })
  } else {
    console.log(row)
    delSKUIds.push(row.id)
  }

  let delFormData = { ...row.data }

  // 删除符合 id 的记录
  delFormData.profitItemList = delFormData.profitItemList.filter((item) => {
    // 如果 id 在 delSKUIds 中，就过滤掉
    return !delSKUIds.includes(item.id)
  })

  ElMessageBox({
    title: '删除利润SKU',
    message: '确认要删除选中的利润SKU吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await ProfitAPI.upSheet(delFormData)
        instance.confirmButtonLoading = false
        ElMessage.success('删除成功')
        getProfitSKUData()
        done()
      } else {
        done()
      }
    }
  })
}

const copyProfitList = ref([])

const copyProfit = async (row, index) => {
  // 在数组中插入一条新数据row 把row里面的id去掉
  tableData.value.splice(index + 1, 0, {
    ...row,
    id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
    isCopying: true
  })

  console.log(tableData.value, row, index)
}

const saveProfitList = async (row, index) => {
  let body
  await fetchData(
    ProfitAPI.getSheetDetails,
    { code: props.profit_pf_code },
    (data) => {
      body = data
    }
  )

  console.log(body)
  body.profitItemList.splice(index + 1, 0, {
    endNum: row['截止值'],
    fixedNum: row['固定值'],
    linkCode: row.linkCode,
    linkType: row.linkType,
    resultValue: row['利润率(%)'] * 100,
    startNum: row['起始值']
  })

  const [err, res] = await to(ProfitAPI.upSheet(body))
  if (!err) {
    ElMessage.success('修改成功')
  }
  row.isCopying = false
}

const cancelSaveProfitList = (row, index) => {
  row.isCopying = false
  tableData.value.splice(index, 1)
}

function updateString(str, num) {
  console.log(str, num)

  // Helper function to determine decimal places
  function getDecimalPlaces(value) {
    const match = value.match(/\.(\d+)/)
    return match ? match[1].length : 0
  }

  // 如果 str 和 num 都是数值，则根据符号进行加减
  if (typeof str === 'number' && typeof num === 'number') {
    let result =
      skuDialogSelectValue.value === 'increase' ? str + num : str - num
    if (result < 0) {
      result = 0
    }
    const decimalPlaces = getDecimalPlaces(str.toString())
    return result.toFixed(decimalPlaces)
  }

  // 判断字符串是否是纯数字（包括小数）
  if (/^-?\d+(\.\d+)?$/.test(str)) {
    // 如果是纯数字（包括小数），根据符号进行加减
    let currentNumber = parseFloat(str)
    const decimalPlaces = getDecimalPlaces(str)

    if (skuDialogSelectValue.value === 'increase') {
      currentNumber += num
    } else if (skuDialogSelectValue.value === 'decrease') {
      currentNumber -= num
    }

    // 确保数字不为负数
    if (currentNumber < 0) {
      currentNumber = 0
    }

    return currentNumber.toFixed(decimalPlaces)
  } else {
    // 否则，处理带有文字的字符串
    const regex = /(-?\d+(\.\d+)?)([^\d]+)/
    const match = str.match(regex)

    if (match) {
      let currentNumber = parseFloat(match[1]) // 获取数字部分
      const textPart = match[3] // 获取文字部分
      const decimalPlaces = getDecimalPlaces(match[1])

      // 根据符号进行加减
      if (skuDialogSelectValue.value === 'increase') {
        currentNumber += num
      } else if (skuDialogSelectValue.value === 'decrease') {
        currentNumber -= num
      }

      // 确保数字不为负数
      if (currentNumber < 0) {
        currentNumber = 0
      }

      return `${currentNumber.toFixed(decimalPlaces)}${textPart}`
    } else {
      console.error('字符串格式不正确')
      return str // 如果格式不正确，直接返回原始字符串
    }
  }
}

const skuDialogSelectValueChange = (val) => {
  if (val === 'increase') {
    skuDialogInputNumberMaxVal.value = 999999999
    return
  }
  // 减少时，找出最小值
  if (val === 'decrease') {
    let max = Math.max(
      ...selection.value.map((sel) => sel[skuDialogSelectColumn.value.label])
    ) // 查找最小值
    skuDialogInputNumberMaxVal.value = max

    console.log(
      'skuDialogInputNumberMaxVal.value: ',
      skuDialogInputNumberMaxVal.value
    )

    // 确保输入值不超过最大值
    if (skuDialogNumber.value > skuDialogInputNumberMaxVal.value) {
      skuDialogNumber.value = skuDialogInputNumberMaxVal.value
    }
  }
}

/**
 * 修改
 * @param row
 * @param column
 * @param batchFlag 是否选中的批量修改标签
 */
const handleEdit = (row, column, batchFlag, isCraft = false, index = null) => {
  console.log('tableData.value: ', tableData.value)
  console.log('batchFlag: ', batchFlag)
  console.log('column: ', column)
  console.log('row: ', row)

  // 重置所有行的编辑状态
  tableData.value.forEach((r) => {
    Object.keys(r).forEach((key) => {
      if (key.endsWith('Show')) {
        r[key] = false
      }
    })
  })
  editSingleSKURowData.value = row

  if (!batchFlag) {
    row[column.prop + 'Show'] = true
    return
  }
  openSkuDialog()
  skuDialogSelectColumn.value = column

  if (batchFlag) {
    if (isCraft) {
      if (craftList.value[index]?.selection?.length === 0) {
        selection.value = [...craftList.value[index].list]
        return
      }

      selection.value = [...craftList.value[index].selection]
      console.log(selection.value, 555)
    } else {
      if (selection.value.length === 0) {
        selection.value = [...tableData.value]
        return
      }
      selection.value = [...selection.value]
    }
  } else {
    if (selection.value.length) {
      selection.value = [...selection.value]
    } else {
      selection.value = [row]
    }
  }
}
const getTypeList = async () => {
  const res = await GlobalAPI.getGlobalList([16])
  typeList.value = res.data
}
watch(
  () => activeName.value,
  () => {
    console.log(activeName.value)
  }
)
const changeDeal = (val) => {
  console.log(val)
}
getTypeList()
</script>
<style lang="scss" scoped>
:deep(.demo-tabs .el-tabs__header) {
  min-height: 300px;
  min-width: 100px;
  background: #fff;
}
:deep(.demo-tabs .el-tabs__item) {
  border-right: 1px solid rgb(209, 219, 229) !important;
  border-bottom: 1px solid rgb(209, 219, 229) !important;
  border-top: 1px solid transparent !important;
  margin: 0 !important;
  color: #333;
  &:hover {
    background: #f5f7fa !important;
  }
}

:deep(.demo-tabs .el-tabs__header .el-tabs__nav-wrap .el-tabs__nav) {
  min-width: 100px;
}
</style>

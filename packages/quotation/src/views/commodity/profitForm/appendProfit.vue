<template>
  <div class="app-container">
    <el-row>
      <el-col :span="22" style="margin: 0 auto">
        <div class="w-40 ml-20">
          <router-link
            :to="{
              path: 'profitFormList',
              query: {
                category: route.query.category
              }
            }"
            style="display: flex"
            class="hover:text-blue-500 transition-colors ml-2"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              {{
                route.name === 'AppendProfit'
                  ? '新增利润表'
                  : route.name === 'EditProfit'
                  ? '编辑利润表'
                  : '利润表详情'
              }}
            </h2>
          </router-link>
        </div>
      </el-col>
    </el-row>
    <el-form ref="formRef" :label-width="100" :rules="rules" :model="form">
      <el-row>
        <el-col :span="2"></el-col>
        <el-col :span="8">
          <el-form-item label="名称" prop="profitSheetName">
            <el-input
              ref="formRefName"
              v-model="form.profitSheetName"
              :disabled="onlyready"
              autofocus
              maxlength="28"
              show-word-limit
              @input="capitalize"
              placeholder="请输入利润率名称"
            />
          </el-form-item>
          <el-form-item label="分类" prop="profitSheetCategoryCode">
            <el-tree-select
              v-model="form.profitSheetCategoryCode"
              class="w-full"
              :data="cateList"
              clearable
              placeholder="请选择分类"
              check-strictly
              :disabled="onlyready"
              :render-after-expand="false"
            />
          </el-form-item>

          <el-form-item label="是否启用" prop="curStatus">
            <el-radio-group v-model="form.curStatus" :disabled="onlyready">
              <el-radio :label="0"> 启用 </el-radio>
              <el-radio :label="-1"> 禁用 </el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="2"></el-col>
        <el-col :span="8">
          <el-form-item label="编码" prop="profitSheetCode">
            <el-input
              v-model="form.profitSheetCode"
              :disabled="onlyready || route.name == 'EditProfit'"
              placeholder="输入名称后自动填充"
              maxlength="28"
              show-word-limit
            >
              <template #prepend> PO- </template>
            </el-input>
          </el-form-item>
          <el-form-item label="排序" prop="sortNo">
            <el-input v-model="form.sortNo" :disabled="onlyready" />
          </el-form-item>
          <el-form-item label="说明" prop="profitSheetDescription">
            <el-input
              v-model="form.profitSheetDescription"
              :disabled="onlyready"
              type="textarea"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <el-row class="mt-5">
      <el-col :span="3"></el-col>
      <div class="font-sans text-xl mt-2">关联的产品和策略组</div>
    </el-row>
    <el-row>
      <el-col :span="3"></el-col>
      <el-col :span="17">
        <el-table
          ref="multipleTableRef"
          :data="productTableData"
          style="width: 100%; margin-top: 20px"
          :span-method="objectSpanMethod"
          @selection-change="handleSelectionChange3"
          :border="true"
          max-height="440px"
        >
          <el-table-column label="产品编码" property="relProductCode" />
          <el-table-column label="产品名称" property="relProductName" />
          <el-table-column label="策略编码" property="profitSheetLinkCode" />
          <el-table-column label="策略名称" property="profitSheetLinkName" />
          <el-table-column label="策略类型" property="profitTagName">
            <template #default="scope">
              <el-tag v-if="scope.row.profitTagName">
                {{ scope.row.profitTagName }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="拼版方式" property="profitQuoteTagName">
            <template #default="scope">
              <!-- 处理逗号拼接的字符串，拆分成多个标签展示 -->
              <div v-if="scope.row.profitQuoteTagName" class="tag-group">
                <el-tag
                  v-for="(tag, index) in scope.row.profitQuoteTagName.split(
                    ','
                  )"
                  :key="index"
                  size="small"
                  style="margin-right: 4px; margin-bottom: 4px"
                >
                  {{ tag.trim() }}
                </el-tag>
              </div>
              <!-- 为空时显示占位提示 -->
              <span v-else class="empty-tag">-</span>
            </template>
          </el-table-column>
        </el-table>
        <!-- <el-table
          ref="multipleTableRef"
          :data="orgTableData"
          style="width: 100%; margin-top: 20px"
          @selection-change="handleSelectionChange3"
          :border="true"
          max-height="440px"
        >
          <el-table-column label="编码" property="strategyTreeCode" />
          <el-table-column label="名称" property="strategyTreeName" />
        </el-table> -->
      </el-col>
    </el-row>

    <el-row class="my-10">
      <el-col :span="3"></el-col>
      <el-col :span="17">
        <div class="flex justify-end mb-3">
          <el-button @click="copyData(tableData)" :disabled="onlyready"
            >复制</el-button
          >
          <el-button @click="pasteDataDialog = true" :disabled="onlyready"
            >粘贴</el-button
          >
          <el-button type="primary" @click="addTableData" :disabled="onlyready"
            >新增</el-button
          >
          <el-button
            type="danger"
            @click="delList"
            :disabled="onlyready || selection.length == 0"
            >批量删除</el-button
          >
        </div>
        <el-tabs
          tab-position="top"
          addable
          type="border-card"
          @edit="handleTabsEdit"
          v-model="actionName"
        >
          <el-tab-pane label="默认" name="default" :closable="false">
            <template #label>
              <div class="w-full text-center overflow-hidden text-ellipsis">
                默认
              </div>
            </template>
            <template #default>
              <div>
                <el-table
                  ref="multipleTableRef"
                  :data="tableData"
                  @selection-change="handleSelectionChange"
                  :border="true"
                >
                  <el-table-column type="selection" width="55" />
                  <el-table-column label="起始值" property="startNum">
                    <template #default="{ row }">
                      <div>
                        <div v-if="!row.flag">{{ row.startNum }}</div>
                        <el-input v-model="row.num1" type="number" v-else />
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column label="截止值" property="endNum">
                    <template #default="{ row }">
                      <div>
                        <div v-if="!row.flag">{{ row.endNum }}</div>
                        <el-input type="number" v-model="row.num2" v-else />
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column label="利润率(%)" property="resultValue">
                    <template #default="{ row }">
                      <div>
                        <div v-if="!row.flag">{{ row.resultValue }}</div>
                        <el-input type="number" v-model="row.num3" v-else />
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column label="固定值" property="fixedNum">
                    <template #default="{ row }">
                      <div>
                        <div v-if="!row.flag">{{ row.fixedNum }}</div>
                        <el-input type="number" v-model="row.num4" v-else />
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column
                    label="结果处理类型"
                    property="dealTypeValue"
                  >
                    <template #default="{ row }">
                      <div>
                        <div v-if="!row.flag">{{ row.typeName }}</div>

                        <el-select
                          v-model="row.num5"
                          @change="
                            (val) => {
                              changeType(val, row)
                            }
                          "
                          v-else
                        >
                          <el-option
                            v-for="item in typeList"
                            :key="item.globalKey"
                            :label="item.globalValue"
                            :value="item.globalKey"
                          />
                        </el-select>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column label="操作">
                    <template #default="{ row, $index }">
                      <div v-if="!row.flag">
                        <span
                          class="text-blue-500 cursor-pointer mr-2"
                          @click="editTable(row, $index)"
                          >编辑</span
                        >
                        <span
                          class="text-blue-500 cursor-pointer mr-2"
                          @click="copyTable(row, $index)"
                          >复制</span
                        ><span
                          @click="del(row, $index)"
                          class="cursor-pointer mr-2 text-red-500"
                          >删除</span
                        >
                      </div>
                      <div v-else>
                        <span
                          @click="saveTable(row)"
                          class="cursor-pointer mr-2 text-blue-500"
                          >确定</span
                        ><span
                          @click="cancel(row, $index)"
                          class="cursor-pointer mr-2 text-red-500"
                          >取消</span
                        >
                      </div>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </template>
          </el-tab-pane>
          <el-tab-pane
            v-for="(item, index) in craftList"
            :key="item.effectCraftCode"
            :name="item.effectCraftCode"
            :closable="true"
          >
            <template #label>
              <div class="w-full text-center overflow-hidden text-ellipsis">
                {{ item.effectCraftName }}
              </div>
            </template>
            <template #default>
              <div class="flex justify-end">
                <el-button @click="copyData(item.list)" :disabled="onlyready"
                  >复制</el-button
                >
                <el-button @click="pasteDataDialog = true" :disabled="onlyready"
                  >粘贴</el-button
                >
                <el-button type="primary" @click="addTableData2(index)"
                  >新增</el-button
                >
                <el-button
                  type="danger"
                  @click="delList2(index)"
                  :disabled="item.selection.length === 0"
                  >批量删除</el-button
                >
              </div>

              <el-table
                ref="multipleTableRef"
                :data="item.list"
                style="width: 100%; margin-top: 20px"
                @selection-change="
                  (val) => {
                    handleSelectionChangeCraft(val, index)
                  }
                "
                :border="true"
              >
                <el-table-column type="selection" width="55" />
                <el-table-column label="起始值" property="startNum">
                  <template #default="{ row }">
                    <div>
                      <div v-if="!row.flag">{{ row.startNum }}</div>
                      <el-input v-model="row.num1" type="number" v-else />
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="截止值" property="endNum">
                  <template #default="{ row }">
                    <div>
                      <div v-if="!row.flag">{{ row.endNum }}</div>
                      <el-input type="number" v-model="row.num2" v-else />
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="利润率(%)" property="resultValue">
                  <template #default="{ row }">
                    <div>
                      <div v-if="!row.flag">{{ row.resultValue }}</div>
                      <el-input type="number" v-model="row.num3" v-else />
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="固定值" property="fixedNum">
                  <template #default="{ row }">
                    <div>
                      <div v-if="!row.flag">{{ row.fixedNum }}</div>
                      <el-input type="number" v-model="row.num4" v-else />
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="结果处理类型" property="dealTypeValue">
                  <template #default="{ row }">
                    <div>
                      <div v-if="!row.flag">{{ row.typeName }}</div>

                      <el-select
                        v-model="row.num5"
                        @change="
                          (val) => {
                            changeType(val, row)
                          }
                        "
                        v-else
                      >
                        <el-option
                          v-for="item in typeList"
                          :key="item.globalKey"
                          :label="item.globalValue"
                          :value="item.globalKey"
                        />
                      </el-select>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="操作">
                  <template #default="{ row, $index }">
                    <div v-if="!row.flag">
                      <span
                        class="text-blue-500 cursor-pointer mr-2"
                        @click="editTable(row, $index)"
                        >编辑</span
                      >
                      <span
                        class="text-blue-500 cursor-pointer mr-2"
                        @click="copyTable2(row, $index, index)"
                        >复制</span
                      ><span
                        @click="del2(row, $index, index)"
                        class="cursor-pointer mr-2 text-red-500"
                        >删除</span
                      >
                    </div>
                    <div v-else>
                      <span
                        @click="saveTable(row)"
                        class="cursor-pointer mr-2 text-blue-500"
                        >确定</span
                      ><span
                        @click="cancel2(row, $index, index)"
                        class="cursor-pointer mr-2 text-red-500"
                        >取消</span
                      >
                    </div>
                  </template>
                </el-table-column>
              </el-table>
            </template>
          </el-tab-pane>
        </el-tabs>
      </el-col>
    </el-row>
    <SaveData
      v-if="loadSetupDialog"
      :open="loadSetupDialog"
      @close="loadSetupDialog = false"
      name="profit"
      @getData="loadSetup"
    ></SaveData>
    <SelectStaff
      v-if="dialogOpen"
      :open="dialogOpen"
      :queryFun="ProfitAPI.getUserList"
      @close="dialogOpen = false"
      @add="saveUser"
    ></SelectStaff>
    <SelectStrategyTree
      v-if="dialogOpen3"
      :open="dialogOpen3"
      :defaultCodes="orgTableData"
      :flag="false"
      @close="dialogOpen3 = false"
      @submit="saveOrg"
    ></SelectStrategyTree>
    <selectCraft
      v-if="dialogOpen4"
      :open="dialogOpen4"
      @close="dialogOpen4 = false"
      @save="saveCraft"
    ></selectCraft>
    <el-dialog v-model="pasteDataDialog" title="粘贴数据">
      <div>
        <el-input type="textarea" v-model="pasteData" :rows="8"> </el-input>
        <div class="mt-2 text-right">
          <el-button @click="pasteDataDialog = false">取消</el-button>
          <el-button type="primary" @click="setData(pasteData)">确认</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>
<script setup>
import { ref, reactive, onActivated, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { customPinyin, pinyin } from 'pinyin-pro'
import { useBottomBar, usePinyin } from '@qiyin/hooks'
import { ElMessage, ElButton, ElLink } from 'element-plus'
import ProfitAPI from '@/api/__generated__/Profit.ts'
import GlobalAPI from '@/api/__generated__/Global.ts'
import SaveData from '@/components/saveData/index.vue'
import afterSubmit from '@/hooks/afterSubmit'
import SelectStaff from '@qiyin/components/SelectStaff'
import selectpolicy from './components/selectpolicy.vue'
import selectCraft from './components/selectCraft.vue'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import SelectStrategyTree from '@/components/SelectStrategyTree'
import { useClipboard } from '@vueuse/core'
import { ProfitCategoryAPI } from '@/api/__generated__'
const { copy } = useClipboard()
const route = useRoute()
const router = useRouter()
const form = reactive({
  profitSheetCode: '',
  profitSheetName: '',
  profitSheetCategoryCode: '',
  profitSheetDescription: '',
  curStatus: 0,
  updateVersion: '',
  sortNo: 0
})

const total = ref(0)
const tableData = ref([])
const selection = ref([])
const selection2 = ref([])
const selection3 = ref([])
const userTableData = ref([])
const orgTableData = ref([])
const bindStrategyTreeAndProductList = ref([])
const orgSelectData = ref([])
const submitLoading = ref(false)
const loadSetupDialog = ref(false)
const isCopyValue = ref(route.query.code)
const isSubmit = ref(false)
const dialogOpen = ref(false)
const dialogOpen3 = ref(false)
const dialogOpen4 = ref(false)
const isEdit = ref(false)
const formRef = ref(false)
const useSubmit = afterSubmit()
const typeList = ref([])
const craftList = ref([])
const actionName = ref('default')
const pasteDataDialog = ref(false)
const pasteData = ref('')
const cateList = ref([])
const productTableData = ref([])
const onlyready = computed(() => route.name === 'DetailProfit')
const rules = reactive({
  profitSheetName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],

  curStatus: [
    {
      required: true,
      message: '缺少状态',
      trigger: 'blur'
    }
  ],
  profitSheetCategoryCode: [
    {
      required: true,
      message: '缺少分类',
      trigger: 'blur'
    }
  ],
  profitSheetCode: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ]
})

const addTableData = () => {
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
  if (tableData.value.length) {
    let obj = {
      startNum: tableData.value[tableData.value.length - 1].endNum,
      num1: tableData.value[tableData.value.length - 1].endNum,
      endNum: tableData.value[tableData.value.length - 1].endNum,
      num2: tableData.value[tableData.value.length - 1].endNum,
      resultValue: tableData.value[tableData.value.length - 1].resultValue,
      num3: tableData.value[tableData.value.length - 1].resultValue,
      num4: tableData.value[tableData.value.length - 1].fixedNum,
      fixedNum: tableData.value[tableData.value.length - 1].fixedNum,
      num5: tableData.value[tableData.value.length - 1].dealTypeValue,
      dealTypeValue: tableData.value[tableData.value.length - 1].dealTypeValue,
      num6: tableData.value[tableData.value.length - 1].typeName,
      typeName: tableData.value[tableData.value.length - 1].typeName,
      flag: true,
      code: id
    }

    tableData.value.push(obj)
  } else {
    let obj = {
      startNum: 0,
      endNum: 0,
      resultValue: 100,
      dealTypeValue: 'GC_PROFIT_KEEP',
      fixedNum: 0,
      num1: 0,
      num2: 0,
      num3: 100,
      num4: 0,
      num5: 'GC_PROFIT_KEEP',
      num6: '保存不变',
      flag: true,
      code: id
    }
    tableData.value.push(obj)
  }
}

// 修复后的合并单元格逻辑
const mergeCells = (data) => {
  // 初始化合并配置
  const spans = []
  const columnsToMerge = [
    'relProductCode',
    'relProductName',
    'profitSheetLinkCode',
    'profitSheetLinkName'
  ]

  // 初始化每行的合并配置
  data.forEach(() => {
    const rowSpan = {}
    columnsToMerge.forEach((col) => {
      rowSpan[col] = { rowspan: 1, colspan: 1 }
    })
    spans.push(rowSpan)
  })

  // 核心逻辑：仅根据relProductCode判断是否合并
  if (data.length === 0) return spans

  // 遍历数据，计算合并行数
  for (let i = 0; i < data.length; i++) {
    // 跳过已经被标记为合并的行（rowspan=0）
    if (i > 0 && spans[i][columnsToMerge[0]].rowspan === 0) continue

    let sameCodeCount = 1 // 相同产品编码的行数
    // 查找后续连续相同relProductCode的行
    for (let j = i + 1; j < data.length; j++) {
      if (data[i].relProductCode === data[j].relProductCode) {
        sameCodeCount++
        // 标记后续行为合并行（不显示）
        columnsToMerge.forEach((col) => {
          spans[j][col].rowspan = 0
        })
      } else {
        break // 遇到不同编码，停止查找
      }
    }

    // 设置当前行的合并行数
    if (sameCodeCount > 1) {
      columnsToMerge.forEach((col) => {
        spans[i][col].rowspan = sameCodeCount
      })
    }
  }

  return spans
}

const objectSpanMethod = ({ row, column, rowIndex, columnIndex }) => {
  const columnsToMerge = [
    'relProductCode',
    'relProductName',
    'profitSheetLinkCode',
    'profitSheetLinkName'
  ]
  const field = column.property

  // 只处理需要合并的字段
  if (columnsToMerge.includes(field)) {
    // 每次调用都重新计算合并规则（确保数据更新后合并规则也更新）
    const mergeRules = mergeCells(productTableData.value)
    return {
      rowspan: mergeRules[rowIndex][field].rowspan,
      colspan: mergeRules[rowIndex][field].colspan
    }
  }

  // 其他字段不合并
  return {
    rowspan: 1,
    colspan: 1
  }
}
const addTableData2 = (i) => {
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
  if (craftList.value[i].list.length) {
    let num = craftList.value[i].list.length - 1
    let obj = {
      startNum: craftList.value[i].list[num].endNum,
      num1: craftList.value[i].list[num].endNum,
      endNum: craftList.value[i].list[num].endNum,
      num2: craftList.value[i].list[num].endNum,
      resultValue: craftList.value[i].list[num].resultValue,
      num3: craftList.value[i].list[num].resultValue,
      num4: craftList.value[i].list[num].fixedNum,
      fixedNum: craftList.value[i].list[num].fixedNum,
      num5: craftList.value[i].list[num].dealTypeValue,
      dealTypeValue: craftList.value[i].list[num].dealTypeValue,
      num6: craftList.value[i].list[num].typeName,
      typeName: craftList.value[i].list[num].typeName,
      flag: true,
      code: id
    }

    craftList.value[i].list.push(obj)
  } else {
    let obj = {
      startNum: 0,
      endNum: 0,
      resultValue: 100,
      num1: 0,
      num2: 0,
      num3: 100,
      num4: 0,
      num5: 'GC_PROFIT_KEEP',
      num6: '保存不变',
      flag: true,
      code: id
    }
    craftList.value[i].list.push(obj)
  }
}
const editTable = (val, i) => {
  if (onlyready.value) return
  val.isEdit = true
  val.flag = true
  val.num1 = val.startNum
  val.num2 = val.endNum
  val.num3 = val.resultValue
  val.num4 = val.fixedNum
  val.num5 = val.dealTypeValue
  val.num6 = val.typeName
}
const handleSelectionChange = (val) => {
  selection.value = val
}
const handleSelectionChangeCraft = (val, i) => {
  craftList.value[i].selection = val
  console.log(craftList.value[i])
}
const handleSelectionChange2 = (val) => {
  selection2.value = val
}
const handleSelectionChange3 = (val) => {
  selection3.value = val
}
const delList = () => {
  selection.value.map((item) => {
    tableData.value = tableData.value.filter((i) => i.code != item.code)
  })
}
const delList2 = (i) => {
  craftList.value[i].selection.map((item) => {
    craftList.value[i].list = craftList.value[i].list.filter(
      (i) => i.code != item.code
    )
  })
}
const delList3 = () => {
  selection3.value.map((item) => {
    orgTableData.value = orgTableData.value.filter(
      (i) => i.strategyTreeCode != item.strategyTreeCode
    )
  })
}
const saveUser = (arr) => {
  userTableData.value = [...userTableData.value, ...arr]
  userTableData.value = userTableData.value.filter(
    (item, index, self) =>
      index === self.findIndex((t) => t.userId === item.userId)
  )

  dialogOpen.value = false
}
const cancel = (val, i) => {
  if (onlyready.value) return
  if (val.isEdit) {
    val.flag = false
  } else {
    tableData.value.splice(i, 1)
  }
}
const cancel2 = (val, i, index) => {
  if (onlyready.value) return
  if (val.isEdit) {
    val.flag = false
  } else {
    craftList.value[index].list.splice(i, 1)
  }
}
const saveTable = (val) => {
  val.startNum = val.num1
  val.endNum = val.num2
  val.resultValue = val.num3
  val.fixedNum = val.num4
  val.dealTypeValue = val.num5
  val.typeName = val.num6
  val.flag = false
}
const del = (val, i) => {
  if (onlyready.value) return
  tableData.value = tableData.value.filter((i) => i.code != val.code)
}

const del2 = (val, i, index) => {
  if (onlyready.value) return
  craftList.value[index].list = craftList.value[index].list.filter(
    (i) => i.code != val.code
  )
}
const del3 = (val, i) => {
  if (onlyready.value) return
  orgTableData.value.splice(i, 1)
}
const copyTable = (val, i) => {
  if (onlyready.value) return
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
  const obj = JSON.parse(JSON.stringify(val))
  obj.code = id
  obj.flag = true
  obj.num1 = obj.startNum
  obj.num2 = obj.endNum
  obj.num3 = obj.resultValue
  obj.num4 = obj.fixedNum
  obj.num5 = obj.dealTypeValue
  obj.num6 = obj.typeName
  delete obj.id
  tableData.value.splice(i + 1, 0, obj)
}

/* ========== 其他辅助请求 ========== */
async function getTreeCateList() {
  const { data } = await ProfitCategoryAPI.getCategoryList()
  const tree = arrayToTree(data, 'cateProfitCode')
  addPropertyToTree(tree, 'cateName', 'cateProfitCode')
  cateList.value = tree
}

const copyTable2 = (val, i, index) => {
  if (onlyready.value) return
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
  const obj = JSON.parse(JSON.stringify(val))
  obj.code = id
  obj.flag = true
  obj.num1 = obj.startNum
  obj.num2 = obj.endNum
  obj.num3 = obj.resultValue
  obj.num4 = obj.fixedNum
  obj.num5 = obj.dealTypeValue
  obj.num6 = obj.typeName
  delete obj.id
  craftList.value[index].list.splice(i + 1, 0, obj)
}
const capitalize = (val) => {
  if (route.name == 'AppendProfit') {
    let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')
    form.profitSheetCode = pinyin(code, {
      toneType: 'none'
    })
      .replace(/\s/g, '')
      .toUpperCase()
  }
}
const save = async () => {
  const validate = await formRef.value.validate()
  if (!validate) return
  const body = {
    ...form
  }

  if (!body.profitSheetCode.includes('PO-')) {
    body.profitSheetCode = 'PO-' + body.profitSheetCode
  }

  delete body.profitItemList
  delete body.userIdList
  delete body.userList
  delete body.craftProfitItemList
  delete body.relTreeMap

  body.profitItemList = []
  if (tableData.value?.length > 0) {
    tableData.value.map((item) => {
      body.profitItemList.push({
        id: item.id ?? null,
        profitFormCode: body.profitSheetCode ?? null,
        effectCraftCode: item.effectCraftCode ?? null,
        startNum: item.startNum ? item.startNum * 100 : 0,
        endNum: item.endNum ? item.endNum * 100 : 2147483647,
        resultValue: item.resultValue ? item.resultValue * 100 : 0,
        fixedNum: item.fixedNum ? item.fixedNum * 100 : 0,
        dealType: item.dealType ?? 0,
        dealTypeValue: item.dealTypeValue ?? null
      })
    })
  }

  if (craftList.value?.length > 0) {
    craftList.value.map((item) => {
      if (item.list?.length > 0) {
        item.list.map((i) => {
          body.profitItemList.push({
            id: i.id ?? null,
            profitFormCode: form.profitSheetCode ?? null,
            effectCraftCode: item.effectCraftCode ?? null,
            startNum: i.startNum ? i.startNum * 100 : 0,
            endNum: i.endNum ? i.endNum * 100 : 2147483647,
            resultValue: i.resultValue ? i.resultValue * 100 : 0,
            fixedNum: i.fixedNum ? i.fixedNum * 100 : 0,
            dealType: i.dealType ?? 0,
            dealTypeValue: i.dealTypeValue ?? null
          })
        })
      }
    })
  }

  if (route.name == 'AppendProfit') {
    const res = await ProfitAPI.saveVariable(body)

    if (res.code == 200) {
      useSubmit({ to: 'ProfitFormList' })
      ElMessage.success('新增成功')
    }
  } else {
    const res = await ProfitAPI.upSheet(body)

    if (res.code == 200) {
      isSubmit.value = true
      ElMessage.success('编辑成功')
      router.push({ path: 'profitFormList' })
    }
  }
}

const sortProductTableData = (data) => {
  return data.sort((a, b) => {
    if (a.relProductCode !== b.relProductCode) {
      return a.relProductCode.localeCompare(b.relProductCode)
    }
    return a.profitSheetLinkCode.localeCompare(b.profitSheetLinkCode)
  })
}
const init = async () => {
  await getTypeList()
  await getTreeCateList()
  if (route.name === 'AppendProfit' && localStorage.getItem('profit')) {
    loadSetupDialog.value = true
  }
  if (route.query.code) {
    actionName.value = 'default'
    isCopyValue.value = route.query.code
    const res = await ProfitAPI.getSheetDetails({ code: route.query.code })
    res.data.profitSheetCode = res.data.profitSheetCode.split('PO-')[1]
    Object.assign(form, res.data)
    tableData.value = res.data.profitItemList ? res.data.profitItemList : []

    let arr = []
    // Object.keys(res.data.relTreeMap).map((item) => {
    //   let obj = {
    //     strategyTreeCode: item,
    //     strategyTreeName: res.data.relTreeMap[item]
    //   }
    //   arr.push(obj)
    // })
    productTableData.value = res.data.sheetRelList

    productTableData.value = sortProductTableData(productTableData.value)

    console.log('productTableData', productTableData.value)
    orgTableData.value = arr
    // bindStrategyTreeAndProductList.value=
    tableData.value.map((item) => {
      const id =
        Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
      item.flag = false
      item.code = id
      item.resultValue = item.resultValue / 100
      if (item.endNum === 2147483647) {
        item.endNum = ''
      } else {
        item.endNum = Number(item.endNum) / 100
      }
      item.startNum = Number(item.startNum) / 100
      item.fixedNum = Number(item.fixedNum) / 100
      typeList.value.forEach((i) => {
        if (i.globalKey == item.dealTypeValue) {
          item.typeName = i.globalValue
        }
      })
    })
    if (res.data.craftProfitItemList) {
      craftList.value = res.data.craftProfitItemList?.map((item) => {
        item.craftProfitItemList.forEach((i) => {
          const id =
            Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
          i.flag = false
          i.code = id
          i.resultValue = i.resultValue / 100
          if (i.endNum === 2147483647) {
            i.endNum = ''
          } else {
            i.endNum = Number(i.endNum) / 100
          }
          i.startNum = Number(i.startNum) / 100
          i.fixedNum = Number(i.fixedNum) / 100

          typeList.value.forEach((i2) => {
            if (i2.globalKey == i.dealTypeValue) {
              i.typeName = i2.globalValue
            }
          })
        })
        return {
          effectCraftCode: item.craftCode,
          effectCraftName: item.craftName,
          list: item.craftProfitItemList,
          selection: [],
          isEdit: false,
          flag: false
        }
      })
    }

    userTableData.value = res.data.userList ? res.data.userList : []

    // userTableData.value = res.data.userList ? res.data.userList : [];
  }
}
// const getUserData = async () => {
//   const body = {
//     ...queryForm,
//     formCode: route.query.code,
//   };
//   const { data } = await ProfitAPI.getFormUserPage(body);
//   userTableData.value = data.records;
//   total.value = data.total;
// };
const saveData = () => {
  form.tableData = tableData.value
  form.userTableData = userTableData.value
  form.craftList = craftList.value
  form.orgTableData = orgTableData.value
  localStorage.setItem('profit', JSON.stringify(form))
  ElMessage({
    message: '保存成功',
    type: 'success'
  })
}

const loadSetup = (data) => {
  Object.assign(form, data)
  tableData.value = data.tableData
  userTableData.value = data.userTableData
  craftList.value = data.craftList
  orgTableData.value = data.orgTableData
  loadSetupDialog.value = false
}
const getTypeList = async () => {
  const res = await GlobalAPI.getGlobalList([16])
  typeList.value = res.data
}
const changeType = (val, row) => {
  console.log(val, row)
  typeList.value.forEach((i) => {
    if (i.globalKey === val) {
      row.num6 = i.globalValue
    }
  })
}

init()
onActivated(() => {
  if (isCopyValue.value !== route.query.code && route.name != 'AppendProfit') {
    isCopyValue.value = route.query.code
    init()
  } else {
    if (isSubmit.value) {
      init()
    }
  }
})
useBottomBar((h) => {
  return route.name === 'DetailsProfit'
    ? null
    : h('div', {}, [
        h(
          ElButton,
          {
            type: 'primary',
            loading: submitLoading.value,
            onClick() {
              save()
            }
          },
          { default: () => '提交' }
        ),
        h(
          ElButton,
          {
            onClick() {
              saveData()
            }
          },
          { default: () => '保存' }
        )
      ])
})
const saveOrg = ({ selection }) => {
  dialogOpen3.value = false
  orgTableData.value = selection
}
const openOrg = () => {
  dialogOpen3.value = true
  let arr = []
  orgTableData.value.map((item) => {
    if (arr.length == 0) {
      let obj = {
        ...item,
        orgLimitVOList: [
          {
            strategyTypeCode: item.strategyTypeCode,
            strategyTypeName: item.strategyTypeName
          }
        ]
      }
      arr.push(obj)
    } else {
      let indexTag = arr.findIndex(
        (i) => i.strategyGroupCode === item.strategyGroupCode
      )
      if (indexTag === -1) {
        let obj = {
          ...item,
          orgLimitVOList: [
            {
              strategyTypeCode: item.strategyTypeCode,
              strategyTypeName: item.strategyTypeName
            }
          ]
        }
        arr.push(obj)
      } else {
        let obj = {
          strategyTypeCode: item.strategyTypeCode,
          strategyTypeName: item.strategyTypeName
        }
        arr[indexTag].orgLimitVOList.push(obj)
      }
    }
  })

  orgSelectData.value = arr
  orgSelectData.value.map((item) => {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
    item.id = id
  })
  dialogOpen3.value = true
}
const saveCraft = (val) => {
  console.log(val)
  if (val.length) {
    let arr = craftList.value.filter(
      (i) => i.effectCraftCode === val[0].effectCraftCode
    )
    if (arr.length === 0) {
      let obj = {
        effectCraftCode: val[0].effectCraftCode,
        effectCraftName: val[0].effectCraftName,
        list: [],
        selection: [],
        isEdit: false,
        flag: false
      }
      actionName.value = val[0].effectCraftCode
      craftList.value.push(obj)
    } else {
      ElMessage.error('请勿添加重复的工艺')
    }
  }
  dialogOpen4.value = false
}
const handleTabsEdit = (targetName, action) => {
  if (action === 'add') {
    dialogOpen4.value = true
  } else if (action === 'remove') {
    craftList.value = craftList.value.filter(
      (i) => i.effectCraftCode !== targetName
    )
    if (craftList.value.length) {
      actionName.value =
        craftList.value[craftList.value.length - 1].effectCraftCode
    } else {
      actionName.value = 'default'
      console.log(actionName.value)
    }
  }
}
function copyData(val) {
  copy(JSON.stringify(val))
  ElMessage.success('复制成功')
}

function setData() {
  try {
    if (typeof pasteData.value === 'string') {
      const data = JSON.parse(pasteData.value)
      if (!Array.isArray(data)) {
        return ElMessage.error('粘贴数据格式错误')
      }
      data.forEach((item2) => {
        delete item2.id
      })
      if (actionName.value == 'default') {
        tableData.value = data
      } else {
        craftList.value.forEach((item) => {
          if (item.effectCraftCode === actionName.value) {
            item.list = data
          }
        })
      }
    }
  } catch (e) {
    ElMessage.error(`粘贴错误: ${e.message}`)
  }
  pasteData.value = ''
  pasteDataDialog.value = false
}
</script>
<style lang="scss" scoped>
:deep(.demo-tabs .el-tabs__header) {
  min-width: 100px;
  background: #fff;
  border-bottom: none;
  margin: 5px 15px 0px 15px;
}

:deep(.demo-tabs .el-tabs__item) {
  border: 1px solid rgb(209, 219, 229) !important;
  margin: 0 !important;
  height: 38px;
  color: #333;
  &:hover {
    background: #f5f7fa !important;
  }
}

/* 第一个：左上角圆角 */
:deep(.demo-tabs .el-tabs__item:first-child) {
  border-top-left-radius: 4px;
}

/* 最后一个：右上角圆角 */
:deep(.demo-tabs .el-tabs__item:last-child) {
  border-top-right-radius: 4px;
}

:deep(.demo-tabs .el-tabs__item:not(:first-child)) {
  margin-left: -1px !important;
}

:deep(.demo-tabs .el-tabs__header .el-tabs__nav-wrap .el-tabs__nav) {
  min-width: 100px;
}
:deep(.el-tabs__content) {
  padding: 0px !important;
}
</style>

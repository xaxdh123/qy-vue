<template>
  <!-- 产品 -->
  <el-table
    :data="props.data"
    border
    :row-style="addback"
    :style="{
      width: props.isChild ? '99%' : '100%',
      margin: props.isChild ? '0 auto' : '0 auto'
    }"
    row-key="finishedProductCode"
    v-loading="loading"
    ref="tableRef"
    :lazy="false"
    :default-expand-all="!props.isChild"
  >
    <el-table-column type="expand">
      <template #default="{ row }">
        <MaterialUnit
          :parentData="row"
          ref="material"
          :data="row.material"
          v-if="row?.material?.length"
          :onlyRead="props.onlyRead"
          :isStrategyTree="props.isStrategyTree"
          :show="props.show"
          :parentRef="tableRef"
        />

        <CraftUnit
          :parentData="row"
          ref="craft"
          :data="row.craft"
          v-if="row?.craft?.length"
          :onlyRead="props.onlyRead"
          :isStrategyTree="props.isStrategyTree"
          :show="props.show"
          :parentRef="tableRef"
        />

        <ProductUnit
          ref="widget"
          isChild
          :onlyRead="props.onlyRead"
          :data="row?.widgetList"
          :isStrategyTree="props.isStrategyTree"
          :treeCode="props.treeCode"
          :show="props.show"
          v-if="row?.widgetList?.length > 0"
        />
        <!-- 部件的递归 -->
        <!-- <AssemblyUnit2
          @openFormula="openFormula"
          @openExpansion="openExpansion"
          @openStrategy="openStrategy"
          @openVariable="openVariable"
          @openFormulaList="openFormulaList"
          :children="props.row"
          :expandFlag="expandFlag"
          :isStrategyTree="isStrategyTree"
          @openInputParamGroup="openInputParamGroup"
          :show="show"
          @dbSelect="dbSelect"
        ></AssemblyUnit2> -->
      </template>
    </el-table-column>
    <el-table-column
      :label="props.isChild ? '部件' : '产品'"
      prop="finishedProductName"
      show-overflow-tooltip
      :width="!props.isStrategyTree ? 140 : auto"
    />
    <el-table-column
      label="编码"
      :width="!props.isStrategyTree ? 140 : auto"
      prop="finishedProductCode"
      show-overflow-tooltip
    />
    <el-table-column
      label="策略"
      prop="strategyVO.strategyName"
      show-overflow-tooltip
      :width="!props.isStrategyTree ? 200 : auto"
    >
      <template #default="{ row }">
        <div class="flex flex-col items-start justify-start">
          <div>
            <el-tag
              disable-transitions
              size="small"
              v-if="row.strategyVO"
              :closable="row.isEdit"
              @close="handleTagClose(row, 'strategyVO')"
            >
              {{ row.strategyVO?.strategyName }}
            </el-tag>
          </div>
          <qySelectAdd
            v-if="row.isEdit && !props.isStrategyTree"
            v-model="row.strategyVO"
            placeholder="请输入..."
            size="small"
            class="flex flex-grow"
            :multi="qySelectStrategyObj.multi"
            :dialog-cols="qySelectStrategyObj.cols"
            :dialogTitle="qySelectStrategyObj.title"
            :query-method="qySelectStrategyObj.query"
            :select-name="qySelectStrategyObj.tagName"
            :select-value="qySelectStrategyObj.mainKey"
            :category-method="qySelectStrategyObj.category"
            :category-name="qySelectStrategyObj.categoryName"
            :category-value="qySelectStrategyObj.categoryValue"
            :append-dialog="qySelectStrategyObj.appendDialog"
            :childKey="qySelectStrategyObj.childKey"
            :childName="qySelectStrategyObj.childName"
            :childValue="qySelectStrategyObj.childValue"
            :parent-selectable="qySelectStrategyObj.parentSelectable"
            @open-dialog="qySelectStrategyObj.dialogOpen = true"
            @change="(val) => handleChange(row, val, 'strategyVO')"
            @confirm-dialog="
              (val) => handleConfirmDialog(row, val, 'strategyVO')
            "
          >
            <template #btnText>选择</template>
            <template #appendDialog="{ state, getData }">
              <el-dialog
                v-model="state.dialogOpen"
                @close="state.dialogOpen = false"
                width="1000px"
                :title="qySelectStrategyObj.appendDialogTitle"
                :append-to-body="true"
                draggable
                align-center
                :z-index="2000"
              >
                <component
                  :is="qySelectStrategyObj.appendComponent"
                  :originStrategy="row.strategyVO"
                  :product="row"
                  v-if="state.dialogOpen"
                  @close="
                    (val) => {
                      state.dialogOpen = false
                      getData()
                    }
                  "
                />
              </el-dialog>
            </template>
          </qySelectAdd>
        </div>
      </template>
    </el-table-column>
    <el-table-column
      label="替换策略"
      :width="!props.isStrategyTree ? 200 : auto"
      prop="strategyVO.tempStrategyName"
      show-overflow-tooltip
      v-if="props.isStrategyTree"
    />
    <el-table-column
      label="面积公式"
      width="200"
      prop="areaFormulaRelVO.areaFormulaName"
      v-if="!props.isStrategyTree"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        <div class="flex flex-col items-start justify-start">
          <div>
            <el-tag
              disable-transitions
              size="small"
              v-if="row.areaFormulaRelVO"
              :closable="row.isEdit"
              @close="handleTagClose(row, 'areaFormulaRelVO')"
            >
              {{ row.areaFormulaRelVO?.areaFormulaName }}
            </el-tag>
          </div>
          <qySelectAdd
            v-if="row.isEdit"
            v-model="row.areaFormulaRelVO"
            placeholder="请输入..."
            size="small"
            class="flex flex-grow"
            :multi="qySelectFormulaObj.multi"
            :dialog-cols="qySelectFormulaObj.cols"
            :dialogTitle="qySelectFormulaObj.title"
            :query-method="qySelectFormulaObj.query"
            :select-name="qySelectFormulaObj.tagName"
            :select-value="qySelectFormulaObj.mainKey"
            :category-method="qySelectFormulaObj.category"
            :category-name="qySelectFormulaObj.categoryName"
            :category-value="qySelectFormulaObj.categoryValue"
            :append-dialog="qySelectFormulaObj.appendDialog"
            :childKey="qySelectFormulaObj.childKey"
            :childName="qySelectFormulaObj.childName"
            :childValue="qySelectFormulaObj.childValue"
            :parent-selectable="qySelectFormulaObj.parentSelectable"
            @open-dialog="qySelectFormulaObj.dialogOpen = true"
            @change="(val) => handleChange(row, val, 'areaFormulaRelVO')"
            @confirm-dialog="
              (val) => handleConfirmDialog(row, val, 'areaFormulaRelVO')
            "
          >
            <template #btnText>选择</template>
            <template #appendDialog="{ state, getData }">
              <el-dialog
                v-model="state.dialogOpen"
                @close="state.dialogOpen = false"
                width="1000px"
                :title="qySelectFormulaObj.appendDialogTitle"
                :append-to-body="true"
                draggable
                align-center
                :z-index="2000"
              >
                <component
                  :is="qySelectFormulaObj.appendComponent"
                  v-if="state.dialogOpen"
                  @close="
                    (val) => {
                      state.dialogOpen = false
                      getData()
                    }
                  "
                />
              </el-dialog>
            </template>
          </qySelectAdd>
        </div>
      </template>
    </el-table-column>
    <el-table-column
      label="重量公式"
      width="200"
      prop="weightFormulaRelVO.weightFormulaName"
      v-if="!props.isStrategyTree"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        <div class="flex flex-col items-start justify-start">
          <div>
            <el-tag
              disable-transitions
              size="small"
              v-if="row.weightFormulaRelVO"
              :closable="row.isEdit"
              @close="handleTagClose(row, 'weightFormulaRelVO')"
            >
              {{ row.weightFormulaRelVO?.weightFormulaName }}
            </el-tag>
          </div>
          <qySelectAdd
            v-if="row.isEdit"
            v-model="row.weightFormulaRelVO"
            placeholder="请输入..."
            size="small"
            class="flex flex-grow"
            :multi="qySelectFormulaObj.multi"
            :dialog-cols="qySelectFormulaObj.cols"
            :dialogTitle="qySelectFormulaObj.title"
            :query-method="qySelectFormulaObj.query"
            :select-name="qySelectFormulaObj.tagName"
            :select-value="qySelectFormulaObj.mainKey"
            :category-method="qySelectFormulaObj.category"
            :category-name="qySelectFormulaObj.categoryName"
            :category-value="qySelectFormulaObj.categoryValue"
            :append-dialog="qySelectFormulaObj.appendDialog"
            :childKey="qySelectFormulaObj.childKey"
            :childName="qySelectFormulaObj.childName"
            :childValue="qySelectFormulaObj.childValue"
            :parent-selectable="qySelectFormulaObj.parentSelectable"
            @open-dialog="qySelectFormulaObj.dialogOpen = true"
            @change="(val) => handleChange(row, val, 'weightFormulaRelVO')"
            @confirm-dialog="
              (val) => handleConfirmDialog(row, val, 'weightFormulaRelVO')
            "
          >
            <template #btnText>选择</template>
            <template #appendDialog="{ state, getData }">
              <el-dialog
                v-model="state.dialogOpen"
                @close="state.dialogOpen = false"
                width="1000px"
                :title="qySelectFormulaObj.appendDialogTitle"
                :append-to-body="true"
                draggable
                align-center
                :z-index="2000"
              >
                <component
                  :is="qySelectFormulaObj.appendComponent"
                  v-if="state.dialogOpen"
                  @close="
                    (val) => {
                      state.dialogOpen = false
                      getData()
                    }
                  "
                />
              </el-dialog>
            </template>
          </qySelectAdd>
        </div>
      </template>
    </el-table-column>
    <el-table-column
      label="体积公式"
      width="200"
      prop="volumeFormulaRelVO.volumeFormulaName"
      v-if="!props.isStrategyTree"
      show-overflow-tooltip
    >
      <template #default="{ row }">
        <div class="flex flex-col items-start justify-start">
          <div>
            <el-tag
              disable-transitions
              size="small"
              v-if="row.volumeFormulaRelVO"
              :closable="row.isEdit"
              @close="handleTagClose(row, 'volumeFormulaRelVO')"
            >
              {{ row.volumeFormulaRelVO?.volumeFormulaName }}
            </el-tag>
          </div>
          <qySelectAdd
            v-if="row.isEdit"
            v-model="row.volumeFormulaRelVO"
            placeholder="请输入..."
            size="small"
            class="flex flex-grow"
            :multi="qySelectFormulaObj.multi"
            :dialog-cols="qySelectFormulaObj.cols"
            :dialogTitle="qySelectFormulaObj.title"
            :query-method="qySelectFormulaObj.query"
            :select-name="qySelectFormulaObj.tagName"
            :select-value="qySelectFormulaObj.mainKey"
            :category-method="qySelectFormulaObj.category"
            :category-name="qySelectFormulaObj.categoryName"
            :category-value="qySelectFormulaObj.categoryValue"
            :append-dialog="qySelectFormulaObj.appendDialog"
            :childKey="qySelectFormulaObj.childKey"
            :childName="qySelectFormulaObj.childName"
            :childValue="qySelectFormulaObj.childValue"
            :parent-selectable="qySelectFormulaObj.parentSelectable"
            @open-dialog="qySelectFormulaObj.dialogOpen = true"
            @change="(val) => handleChange(row, val, 'volumeFormulaRelVO')"
            @confirm-dialog="
              (val) => handleConfirmDialog(row, val, 'volumeFormulaRelVO')
            "
          >
            <template #btnText>选择</template>
            <template #appendDialog="{ state, getData }">
              <el-dialog
                v-model="state.dialogOpen"
                @close="state.dialogOpen = false"
                width="1000px"
                :title="qySelectFormulaObj.appendDialogTitle"
                :append-to-body="true"
                draggable
                align-center
                :z-index="2000"
              >
                <component
                  :is="qySelectFormulaObj.appendComponent"
                  v-if="state.dialogOpen"
                  @close="
                    (val) => {
                      state.dialogOpen = false
                      getData()
                    }
                  "
                />
              </el-dialog>
            </template>
          </qySelectAdd>
        </div>
      </template>
    </el-table-column>
    <el-table-column label="展开方式" v-if="!props.isStrategyTree">
      <template #default="{ row }">
        <div class="flex flex-col items-start justify-start">
          <div v-if="row.expansionList?.length" class="flex flex-wrap gap-1">
            <el-tag
              disable-transitions
              size="small"
              class="cursor-pointer"
              @dblclick="editExpansion(item)"
              v-for="item in row.expansionList"
              :key="item.expansionCode"
              :closable="row.isEdit"
              @close="handleExpansionTagClose(row, item)"
            >
              {{ item.expansionName }}
            </el-tag>
          </div>
          <qySelectAdd
            v-if="row.isEdit"
            v-model="row.expansionList"
            placeholder="请输入..."
            size="small"
            class="flex flex-grow"
            :multi="qySelectExpandObj.multi"
            :dialog-cols="qySelectExpandObj.cols"
            :dialogTitle="qySelectExpandObj.title"
            :query-method="qySelectExpandObj.query"
            :select-name="qySelectExpandObj.tagName"
            :select-value="qySelectExpandObj.mainKey"
            :category-method="qySelectExpandObj.category"
            :category-name="qySelectExpandObj.categoryName"
            :category-value="qySelectExpandObj.categoryValue"
            :append-dialog="qySelectExpandObj.appendDialog"
            :childKey="qySelectExpandObj.childKey"
            :childName="qySelectExpandObj.childName"
            :childValue="qySelectExpandObj.childValue"
            :disableCache="qySelectExpandObj.disableCache"
            :parent-selectable="qySelectExpandObj.parentSelectable"
            @open-dialog="openExpansion(row)"
            @change="(val) => handleChange(row, val, 'expansion')"
            @confirm-dialog="
              (val) => handleConfirmDialog(row, val, 'expansion')
            "
          >
            <template #btnText>选择</template>
            <template #selectDialog>
              <component
                :is="qySelectExpandObj.appendComponent"
                :open="expansionFlag"
                @close="expansionFlag = false"
                @save="saveExpansion"
                :defaultCodes="expansionCodes"
                :productName="editData.finishedProductName"
              />
            </template>
          </qySelectAdd>
        </div>
      </template>
    </el-table-column>
    <el-table-column label="操作" width="130">
      <template #default="{ row }">
        <div class="flex flex-col items-start justify-start btnContainer">
          <div v-if="!row.isEdit" class="flex">
            <el-button
              type="primary"
              link
              @click="editProduct(row)"
              v-if="!props.isStrategyTree"
            >
              编辑
            </el-button>
            <el-button
              type="primary"
              link
              style="margin: 0"
              @click="openStrategy(row)"
              v-if="props.isStrategyTree"
              >选择策略
            </el-button>
          </div>
          <div v-if="row.isEdit">
            <el-button type="primary" link @click="editSuccessProduct(row)">
              完成
            </el-button>
            <el-button type="primary" link @click="editCancelProduct(row)">
              取消
            </el-button>
          </div>
        </div>
      </template>
    </el-table-column>
  </el-table>

  <Strategy
    v-if="strategyFlag"
    :open="strategyFlag"
    @close="strategyFlag = false"
    @save="
      (arr) => {
        if (props.isStrategyTree) {
          replaceStrategy(arr)
        } else {
          saveStrategy(arr)
        }
      }
    "
    :defaultCodes="
      props.isStrategyTree
        ? editData.strategyVO.tempStrategyCode
          ? [editData.strategyVO.tempStrategyCode]
          : []
        : editData.strategyVO
          ? [editData.strategyVO.strategyCode]
          : []
    "
    :editData="editData"
  ></Strategy>
</template>
<script setup lang="jsx">
import qySelectAdd from '@qiyin/components/qySelectAdd'
import CraftUnit from './CraftUnit.vue'
import MaterialUnit from './MaterialUnit.vue'
import AppendStrategy from '@/components/AddStrategy/appendStrategy'
import AddFormula from '@/components/AddFormula/addformula.vue'
import { cloneDeep } from 'lodash-es'
import Strategy from '@/components/selectRadioStrategy'
import {
  FormulaTogetherAPI,
  AbstractStrategyAPI,
  AbstractCategoryAPI,
  FormulaCombinationCategoryAPI,
  ExpansionCategoryAPI,
  ExpansionAPI,
  ProductAPI,
  AbstractStrategyTreeAPI
} from '@/api/__generated__/index.ts'
import Expansion from '../expansion/Add.vue'
import { useRoute } from 'vue-router'

const props = defineProps({
  data: {
    // 新增：表格数据源，必传
    type: Array,
    default: () => [],
    required: true
  },
  isChild: {
    type: Boolean,
    default: false
  },
  isStrategyTree: {
    type: Boolean,
    default: false
  },
  onlyRead: {
    type: Boolean,
    default: false
  },
  treeCode: {
    type: String,
    default: null
  },
  show: {
    type: Boolean,
    default: false
  }
})

const route = useRoute()
const editData = ref({})
const material = ref()
const craft = ref()
const widget = ref()
const tableRef = ref()
const strategyFlag = ref(false)
const loading = ref(false)
const qySelectStrategyObj = ref({
  dialogOpen: false,
  label: '策略',
  title: '选择策略',
  appendDialog: true,
  appendDialogTitle: '新增策略',
  appendComponent: AppendStrategy,
  category: AbstractCategoryAPI.getCategoryList,
  query: AbstractStrategyAPI.strategyList,
  multi: false,
  tagName: 'strategyName',
  mainKey: 'strategyCode',
  categoryName: 'cateName',
  categoryValue: 'strategyCateCode',
  selectedValue: [],
  cols: [
    { label: '编码', prop: 'strategyCode' },
    { label: '名称', prop: 'strategyName' },
    { label: '说明', prop: 'strategyDescription' }
  ]
})
console.log(1111111111111111, props)
const qySelectFormulaObj = ref({
  dialogOpen: false,
  label: '公式',
  title: '选择公式',
  appendDialog: true,
  appendDialogTitle: '新增公式',
  appendComponent: AddFormula,
  category: FormulaCombinationCategoryAPI.getCombinationCategoryList,
  query: FormulaTogetherAPI.getCombinationPage,
  multi: false,
  tagName: 'formulaName',
  mainKey: 'formulaCode',
  categoryName: 'cateName',
  categoryValue: 'cateCode',
  selectedValue: [],
  cols: [
    { label: '编码', prop: 'formulaCode' },
    { label: '名称', prop: 'formulaName' },
    { label: '说明', prop: 'formulaDescription' }
  ]
})

const qySelectExpandObj = ref({
  dialogOpen: false,
  label: '展开方式',
  title: '选择展开方式',
  appendDialog: true,
  appendDialogTitle: '新增展开方式',
  appendComponent: Expansion,
  category: ExpansionCategoryAPI.getExpansionCategoryList,
  query: ExpansionAPI.getUnusedExpansion,
  multi: true,
  tagName: 'expansionName',
  mainKey: 'expansionCode',
  categoryName: 'cateName',
  categoryValue: 'expansionCateCode',
  selectedValue: [],
  cols: [
    { label: '编码', prop: 'expansionCode' },
    { label: '名称', prop: 'expansionName' },
    { label: '说明', prop: 'expansionDescription' }
  ],
  disableCache: true
})

const addback = (row) => {
  return !props.isChild && { background: 'rgb(255, 240, 240)' }
}

const editProduct = (row) => {
  editData.value = row
  row.isEdit = true
  row.originData = {
    strategyVO: cloneDeep(row.strategyVO),
    areaFormulaRelVO: cloneDeep(row.areaFormulaRelVO),
    weightFormulaRelVO: cloneDeep(row.weightFormulaRelVO),
    volumeFormulaRelVO: cloneDeep(row.volumeFormulaRelVO),
    expansionList: cloneDeep(row.expansionList)
  }
  console.log(row)
}

const editSuccessProduct = (row) => {
  // 比较策略是否相同
  const isChanged =
    row.strategyVO?.strategyCode === row.originData?.strategyVO?.strategyCode

  if (!isChanged) {
    // 策略有变化，执行替换或保存
    if (props.isStrategyTree) {
      replaceStrategy([row.strategyVO])
    } else {
      saveStrategy([row.strategyVO])
    }
  }

  nextTick(() => {
    row.isEdit = false
  })
}

const editCancelProduct = (row) => {
  console.log(row)
  if (row.originData) {
    // 恢复原始数据
    row.strategyVO = cloneDeep(row.originData.strategyVO)
    row.areaFormulaRelVO = cloneDeep(row.originData.areaFormulaRelVO)
    row.weightFormulaRelVO = cloneDeep(row.originData.weightFormulaRelVO)
    row.volumeFormulaRelVO = cloneDeep(row.originData.volumeFormulaRelVO)
    // row.expansionList = cloneDeep(row.originData.expansionList)
    delete row.originData
  }
  row.isEdit = false
}

// 通用标签关闭处理
const handleTagClose = (row, field) => {
  // 如果处于编辑状态，直接清空对应字段；非编辑状态提示先进入编辑
  if (row.isEdit) {
    row[field] = null
    // 如果有原始数据备份，同步更新备份
    if (row.originData) {
      row.originData[field] = null
    }

    // 如果清空的是strategyVo，需要清空相关的formulaTogetherVO数据
    if (field === 'strategyVO') {
      // 直接清空相关的配方关联数据，而不是重新创建strategyVo对象
      row?.material?.forEach((item) => {
        item.formulaTogetherVO = null
      })
      row?.craft?.forEach((item) => {
        item.formulaTogetherVO = null
      })
    }
  } else {
    ElMessage.warning('请先点击"编辑"后再删除该标签')
  }
}

// 展开方式标签关闭处理（单独处理，因为是数组）
const handleExpansionTagClose = async (row, item) => {
  if (row.isEdit) {
    // 1. 保存要删除的项和原数组备份，用于失败时恢复
    const deletedItem = item
    const originalExpansionList = [...row.expansionList]
    const originalOriginDataList = row.originData
      ? [...row.originData.expansionList]
      : []

    // 2. 从数组中移除当前展开方式项
    row.expansionList = row.expansionList.filter(
      (exp) => exp.expansionCode !== deletedItem.expansionCode
    )
    // 同步更新原始数据备份
    if (row.originData) {
      row.originData.expansionList = [...row.expansionList]
    }

    // 3. 调用接口同步后端（数组长度>=0都执行，包括空数组）
    try {
      const body = {
        finishedProductCode: row.finishedProductCode,
        formulaCode: row.expansionList.map((i) => i.expansionCode),
        attrSuperCode: row.attrSuperCode,
        mainProductCode: row.attrSuperCode ?? row.finishedProductCode
      }
      const res = await ProductAPI.saveSaleFinishProductExpansionRel(body)
      if (res.code === 200) {
        ElMessage.success('修改展开方式成功')
      } else {
        // 接口返回非200也视为失败，恢复数据
        // throw new Error('接口返回非成功状态')
      }
    } catch (err) {
      // 4. 失败时恢复数据
      row.expansionList = originalExpansionList // 恢复原数组
      if (row.originData) {
        row.originData.expansionList = originalOriginDataList // 恢复原始备份
      }
      // ElMessage.error('删除展开方式失败，已恢复该项')
      console.error('删除展开方式失败：', err)
    }
  } else {
    // ElMessage.warning('请先点击"编辑"后再删除该标签')
  }
}

const handleChange = async (row, val, type) => {
  let newValue = cloneDeep(val)

  if (val && Array.isArray(val) && val.length > 0) {
    newValue = val[0]
  }

  await nextTick()
  if (type == 'strategyVO') {
    row['strategyVO'] = newValue
  } else if (type == 'areaFormulaRelVO') {
    newValue.areaFormulaName = newValue.formulaName
    newValue.areaFormulaCode = newValue.formulaCode
    row['areaFormulaRelVO'] = cloneDeep(newValue)
  } else if (type == 'weightFormulaRelVO') {
    newValue.weightFormulaName = newValue.formulaName
    newValue.weightFormulaCode = newValue.formulaCode
    row['weightFormulaRelVO'] = cloneDeep(newValue)
  } else if (type == 'volumeFormulaRelVO') {
    newValue.volumeFormulaName = newValue.formulaName
    newValue.volumeFormulaCode = newValue.formulaCode
    row['volumeFormulaRelVO'] = cloneDeep(newValue)
  } else if (type == 'expansion') {
    if (val.length) {
      let body = {
        finishedProductCode: editData.value.finishedProductCode,
        formulaCode: val.map((i) => i.expansionCode),
        attrSuperCode: editData.value.attrSuperCode,
        mainProductCode:
          editData.value.attrSuperCode ?? editData.value.finishedProductCode
      }
      const res = await ProductAPI.saveSaleFinishProductExpansionRel(body)
      if (res.code === 200) {
        ElMessage.success('修改展开方式成功')
      }
    }
  }
}

const editExpansion = (val) => {
  window.open(
    '/quotation/priceParameter/priceParameter/expansionMode/expansionModeEdit?code=' +
      val.expansionCode
  )
}

const openExpansion = (val) => {
  if (!props.onlyRead) {
    editData.value = val
    if (val.expansionList) {
      expansionCodes.value = val.expansionList.map((i) => i.expansionCode)
    } else {
      expansionCodes.value = []
    }
    expansionFlag.value = true
  }
}

const saveExpansion = async (selection) => {
  const body = {
    finishedProductCode: editData.value.finishedProductCode,
    formulaCode: selection.map((i) => i.expansionCode),
    mainProductCode: tableData.value[0].finishedProductCode,
    attrSuperCode: editData.value.attrSuperCode
  }

  const res = await saveSaleFinishProductExpansionRel(body)
  if (res.code == 200) {
    changeProduct(selection, editData.value, 'expansionList')
    // editData.value.expansionList = selection;
    // emit("change");
    setUniqueId(editData.value)
    expansionFlag.value = false
    ElMessage({
      message: selection.length ? '关联展开方式成功' : '取消关联展开方式成功',
      type: 'success'
    })
  }
}
const changeData = (obj, arr) => {
  // console.log(obj, 777)
  obj?.material?.forEach((item) => {
    item.formulaTogetherVO = null
    arr.forEach((item2) => {
      if (item.originMaterialSpuCode == item2.mateOrCraftCode) {
        item.formulaTogetherVO = item2.formulaTogetherVO
      }
    })
  })
  obj?.craft?.forEach((item) => {
    item.formulaTogetherVO = null
    arr.forEach((item2) => {
      if (item.effectCraftCode == item2.mateOrCraftCode) {
        item.formulaTogetherVO = item2.formulaTogetherVO
      }
    })
  })
}

const traverseWidgetListStrategy = (obj, data, code, attrSuperCode) => {
  console.log(obj, data, code, attrSuperCode, 33)

  if (obj.finishedProductCode === code && obj.attrSuperCode == attrSuperCode) {
    if (obj.strategyVO == null) {
      obj.strategyVO = {}
    }
    obj.strategyVO.strategyName = data.strategyName
    obj.strategyVO.strategyCode = data.strategyCode
    changeData(obj, data.strategyValueList)
  }
  if (obj.length) {
    obj.forEach((item) => {
      traverseWidgetListStrategy(item, data, code, attrSuperCode)
    })
  }
}

const changeData2 = (obj, arr) => {
  obj?.material?.forEach((item) => {
    item.formulaTogetherVO = null
    arr.forEach((item2) => {
      if (item.originMaterialSpuCode == item2.code) {
        item.formulaTogetherVO = item2.formulaTogetherVO
      }
    })
  })
  obj?.craft?.forEach((item) => {
    item.formulaTogetherVO = null
    arr.forEach((item2) => {
      if (item.effectCraftCode == item2.code) {
        item.formulaTogetherVO = item2.formulaTogetherVO
      }
    })
  })
}

const widgetListReplaceStrategy = (obj, data, code, attrSuperCode, flag) => {
  // console.log(obj, data, code, attrSuperCode, flag, 33)
  if (obj.finishedProductCode === code && obj.attrSuperCode === attrSuperCode) {
    console.log('进来了')
    if (flag) {
      obj.strategyVO.tempStrategyCode = data.strategyCode
      obj.strategyVO.tempStrategyName = data.strategyName
      changeData(obj, data.strategyValueList)
    } else {
      obj.strategyVO.tempStrategyCode = null
      obj.strategyVO.tempStrategyName = null

      changeData2(obj, data)
    }
  }
  if (obj.widgetList && obj.widgetList.length > 0) {
    obj.widgetList.forEach((item) => {
      widgetListReplaceStrategy(item, data, code, attrSuperCode, flag)
    })
  }
}

const replaceStrategy = async (selection) => {
  strategyFlag.value = false
  loading.value = true

  if (selection.length) {
    const { data } = await AbstractStrategyAPI.getStrategyDetails({
      code: selection[0].strategyCode
    })
    widgetListReplaceStrategy(
      props.data[0],
      data,
      editData.value.finishedProductCode,
      editData.value.attrSuperCode,
      true
    )
  } else {
    let body = {
      strategyCode: editData.value.strategyVO.strategyCode
    }
    if (route.name === 'EditStrategyTree') {
      body.treeCode = props.treeCode
    }
    const { data } = await AbstractStrategyTreeAPI.getTreeStrategyDetail(body)
    let arr = Object.keys(data).map((item) => {
      return {
        code: item,
        formulaTogetherVO: data[item]
      }
    })

    widgetListReplaceStrategy(
      props.data[0],
      arr,
      editData.value.finishedProductCode,
      editData.value.attrSuperCode,
      false
    )
  }
  loading.value = false
}
const saveStrategy = async (selection) => {
  strategyFlag.value = false
  loading.value = true
  if (selection.length) {
    const { data } = await AbstractStrategyAPI.getStrategyDetails({
      code: selection[0].strategyCode
    })

    traverseWidgetListStrategy(
      props.data,
      data,
      editData.value.finishedProductCode,
      editData.value.attrSuperCode
    )
  } else {
    traverseWidgetListStrategy(
      props.data,
      { strategyValueList: [{}] },
      editData.value.finishedProductCode,
      editData.value.attrSuperCode
    )
  }

  loading.value = false
}

// 展开/折叠当前表格所有行的方法
const expandAllRows = (expand = true) => {
  if (!tableRef.value) return

  const data = props.data || []

  if (expand) {
    // 展开所有行
    data.forEach((row) => {
      tableRef.value.toggleRowExpansion(row, true)
    })
  } else {
    // 折叠所有行
    data.forEach((row) => {
      tableRef.value.toggleRowExpansion(row, false)
    })
  }
}

const expand = (val) => {
  // expandAllRows(val)
  material.value?.expandAllRows(val)
  craft.value?.expandAllRows(val)
  // widget.value?.expandAllRows(val)
}

// 展开/折叠指定行的方法
const toggleRowExpansion = (row, expand = null) => {
  if (!tableRef.value || !row) return

  // 如果没有传入 expand 参数，则切换当前状态
  const shouldExpand = expand !== null ? expand : !isRowExpanded(row)
  tableRef.value.toggleRowExpansion(row, shouldExpand)
}

// 检查指定行是否展开
const isRowExpanded = (row) => {
  if (!tableRef.value || !row) return false

  const expandedRows = tableRef.value.getExpandRows()
  return expandedRows.some(
    (expandedRow) => expandedRow.finishedProductCode === row.finishedProductCode
  )
}

// 获取所有展开的行
const getExpandedRows = () => {
  if (!tableRef.value) return []
  return tableRef.value.getExpandRows()
}

// 获取当前表格的数据
const getTableData = () => {
  return props.data || []
}

// 获取指定行数据的方法
const getRowData = (finishedProductCode) => {
  if (!props.data || !finishedProductCode) return null
  return props.data.find(
    (item) => item.finishedProductCode === finishedProductCode
  )
}

// 获取所有选中行的数据
const getSelectedRows = () => {
  if (!tableRef.value) return []
  return tableRef.value.getSelectionRows()
}

// 获取表格的引用
const getTableRef = () => {
  return tableRef.value
}

const openStrategy = (val) => {
  if (!props.onlyRead) {
    if (props.isStrategyTree) {
      if (val?.strategyVO?.strategyCode) {
        editData.value = val
        strategyFlag.value = true
      }
    } else {
      editData.value = val
      strategyFlag.value = true
    }
  }
}

// 暴露方法给父组件
defineExpose({
  saveStrategy,
  replaceStrategy,
  expand,
  expandAllRows,
  toggleRowExpansion,
  isRowExpanded,
  getExpandedRows,
  getTableData,
  getRowData,
  getSelectedRows,
  getTableRef
})
</script>

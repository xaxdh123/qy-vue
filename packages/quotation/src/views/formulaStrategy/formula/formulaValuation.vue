<template>
  <div class="app-container sm:px-0" v-loading="loading">
    <div class="append-header" v-if="!route.query.no_layout">
      <router-link
        to="/formulaStrategy/formula/formulaList"
        class="hover:text-blue-500 transition-colors"
      >
        <el-icon :size="24" style="display: inline-block">
          <Back />
        </el-icon>
        <h2 style="display: inline-block">{{ title }}</h2>
      </router-link>
    </div>

    <el-row justify="end">
      <el-button
        type="primary"
        @click="attributeFlag = true"
        v-if="!route.query.no_layout"
        >添加入参</el-button
      >
      <el-button
        type="primary"
        @click="replaceFlag = true"
        v-if="!route.query.no_layout"
        >选择策略树</el-button
      >
      <el-button
        type="primary"
        @click="getSynRegister"
        v-if="!route.query.no_layout"
        >更新缓存</el-button
      >
      <el-button type="primary" @click="save" v-if="!route.query.no_layout"
        >保存</el-button
      >
      <el-button type="primary" @click="priceMeasurement"
        >执行测价</el-button
      ></el-row
    >
    <el-row> 外部入参</el-row>
    <el-table
      :data="tableData"
      style="width: 100%; margin-bottom: 200px; margin-top: 20px"
      border
    >
      <el-table-column prop="attrName" label="入参名" />
      <el-table-column label="起始值">
        <template #default="{ row }">
          <el-input
            v-model="row.startValue"
            placeholder="请输入起始值"
            v-if="row.flag"
            type="number"
            :min="1"
            @input="changeStopValue(row)"
          />
          <div v-else-if="row.basicAttributeLimitList.length > 0">
            <el-tag
              v-for="item in row.basicAttributeLimitList"
              @click="openExternal(row)"
              >{{
                item.attrLimitDisplayValue || item.effect_craft_name
              }}</el-tag
            >
          </div>

          <el-button v-else @click="openExternal(row)">选择入参</el-button>
        </template>
      </el-table-column>
      <el-table-column label="截止值">
        <template #default="{ row }">
          <el-input
            v-model="row.stopValue"
            placeholder="请输入截止值"
            v-if="row.flag"
            type="number"
            :min="1"
            @input="changeStart(row)"
          /> </template
      ></el-table-column>
      <el-table-column label="递增值">
        <template #default="{ row }">
          <el-input
            v-if="row.flag"
            v-model="row.increasingValue"
            placeholder="请输入递增值"
            type="number"
            :min="1"
          />
        </template>
      </el-table-column>
    </el-table>
    <el-row justify="space-between" style="margin-bottom: 20px"
      ><div>中间箱：</div>
      <el-button v-if="false" type="primary">设为默认</el-button></el-row
    >
    <el-table :data="tableData2" style="width: 100%" border>
      <el-table-column prop="intermediateBoxName" label="入参名"  />
      <el-table-column label="起始值" >
        <template #default="{ row }">
          <el-input
            v-model="row.startValue"
            placeholder="请输入起始值"
            type="number"
            min="0"
            @input="changeStopValue(row)"
            v-if="row.intermediateBoxType == 'GC_VAR_INT'"
          />
          <el-input
            v-else
            v-model="row.intermediateBoxValue"
            placeholder="请输入"
          />
        </template>
      </el-table-column>
      <el-table-column prop="address" label="截止值"
        ><template #default="{ row }">
          <el-input
            v-model="row.stopValue"
            placeholder="请输入截止值"
            type="number"
            min="0"
            @input="changeStart(row)"
            v-if="row.intermediateBoxType == 'GC_VAR_INT'"
          /> </template
      ></el-table-column>
      <el-table-column prop="address" label="递增值"
        ><template #default="{ row }">
          <el-input
            v-model="row.increasingValue"
            placeholder="请输入递增值"
            type="number"
            min="0"
            v-if="row.intermediateBoxType == 'GC_VAR_INT'"
          /> </template
      ></el-table-column>
    </el-table>
    <el-row
      style="margin-top: 30px; margin-bottom: 20px"
      justify="space-between"
    >
      <span>报价结果：</span>
      <div>
        <el-button
          type="primary"
          @click="showChartRowFlag = true"
          v-if="!route.query.no_layout"
          :disabled="testPrice.resultTableData.length == 0"
          >曲线图</el-button
        >
        <el-button type="primary" @click="excel" v-if="!route.query.no_layout"
          >导出结果</el-button
        >
      </div>
    </el-row>

    <el-row>
      <el-table
        :data="testPrice.resultTableData"
        style="width: 100%"
        :border="true"
        @expand-change="expand"
        row-key="id"
      >
        <el-table-column type="expand">
          <template #default="scope">
            <div
              class="expand"
              v-if="scope.row.loading"
              v-loading="scope.row.loading"
            ></div>
            <div v-else>
              <Range v-if="scope.row.range" :row="scope.row.range"></Range>
              <Model v-if="scope.row.model" :row="scope.row.model"></Model>
              <Function
                v-if="scope.row.function"
                :row="scope.row.function"
              ></Function>
              <Form v-if="scope.row.form" :row="scope.row.form"></Form>
              <FormulaExpand
                v-if="scope.row.formula"
                :row="scope.row.formula"
              ></FormulaExpand>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          v-for="(item, index) in titleList"
          :key="index"
          :label="item.name"
          :prop="item.prop"
        />

        <el-table-column
          v-for="(item, index) in testPrice.resultTableData[0]?.itemResultList"
          :key="index"
          :label="typeList[item.itemType] + '-' + item.itemName"
          :props="item.itemResult"
        >
          <template #default="{ row, $index }"
            ><el-tag @click="openDialog(row.itemResultList[index], $index)">{{
              row.itemResultList[index].itemResult
            }}</el-tag></template
          >
        </el-table-column>

        <el-table-column prop="formulaResultPrice" label="结果公式详情"
          ><template #default="{ row }"
            ><el-tag @click="openMaterialFormula2(row)">{{
              row.formulaResultPrice
            }}</el-tag></template
          ></el-table-column
        >
        <el-table-column label="操作"
          ><template #default="{ row }"
            ><span @click="openRowDialog(row)" class="btn"
              >展示全部</span
            ></template
          ></el-table-column
        >
      </el-table></el-row
    >

    <qyDialog
      v-model="externalFlag"
      title="选择入参"
      @cancel="externalFlag = false"
      @confirm="saveExternal"
      :width="isMobile ? '100%' : ''"
    >
      <div class="selected-attrs">
        <span>已选属值</span>
        <div v-if="selection.length" class="tag-wrapper">
          <draggable
            v-model="selection"
            item-key="attrLimitDevelopValue"
            class="cursor-move"
            @start="drag = true"
            @end="drag = false"
          >
            <template #item="{ element }">
              <el-tag
                closable
                style="margin-right: 6px"
                @close="handleCloseTag(element)"
              >
                {{ element.attrLimitDisplayValue }}
              </el-tag>
            </template>
          </draggable>
        </div>
        <div class="tag-wrapper" v-else>无</div>
      </div>

      <el-table
        ref="attrMultipleTableRef"
        :data="attr.tableData"
        style="width: 100%"
        :border="true"
      >
        <el-table-column label="编码"  property="attrCode" />

        <el-table-column property="attrName" label="名称"  />
        <el-table-column label="选择" >
          <template #default="{ row }">
            {{ row.attrIsMulti < 1 ? '单选' : '多选' }}
          </template>
        </el-table-column>
        <el-table-column property="attrKeyTypeName" label="类型"  />

        <el-table-column label="内容列表"
          ><template #default="{ row }">
            <el-radio-group v-model="radio1">
              <el-radio
                class="centent"
                v-for="item in row.basicAttributeLimitList"
                :key="item.attrLimitDevelopValue"
                @click="add(item)"
                :label="item.attrLimitDisplayValue"
                size="large"
                border
                >{{ item.attrLimitDisplayValue }}</el-radio
              >
            </el-radio-group>
          </template></el-table-column
        >
      </el-table>

      <!-- <el-row justify="end" style="margin-top: 20px">
        <el-button type="primary" @click="saveExternal">确定</el-button>
        <el-button @click="externalFlag = false">取消</el-button></el-row
      > -->
    </qyDialog>
    <el-dialog
      v-model="loadSetupDialog"
      title="加载保存内容"
      width="300px"
      draggable
      @closed="inited = true"
      z-index="2000"
    >
      <span>是否加载上次保存的内容</span>
      <template #footer>
        <span class="dialog-footer">
          <el-button
            type="danger"
            @click="
              () => {
                removeSetup()
                loadSetupDialog = false
              }
            "
            >舍弃</el-button
          >
          <el-button
            type="primary"
            @click="
              () => {
                loadSetup()
                loadSetupDialog = false
              }
            "
          >
            加载
          </el-button>
        </span>
      </template>
    </el-dialog>

    <AForm
      v-if="dialogFlag.AformFlag"
      :AformFlag="dialogFlag.AformFlag"
      :row="detail"
      @close="dialogFlag.AformFlag = false"
      :isgetApi="true"
    ></AForm>
    <CustomInterval
      v-if="dialogFlag.CustomIntervalFlag"
      :CustomIntervalFlag="dialogFlag.CustomIntervalFlag"
      @closeCustom="dialogFlag.CustomIntervalFlag = false"
      :row="detail"
    ></CustomInterval>
    <MaterialFormula
      v-if="dialogFlag.MaterialFormulaFlag"
      :MaterialFormulaFlag="dialogFlag.MaterialFormulaFlag"
      @closeMaterialFormula="dialogFlag.MaterialFormulaFlag = false"
      @openMaterialFormula="openMaterialFormula"
      :row="detail"
    ></MaterialFormula>
    <MaterialModel
      v-if="dialogFlag.MaterialModelFlag"
      :MaterialModelFlag="dialogFlag.MaterialModelFlag"
      @closeMaterialModel="dialogFlag.MaterialModelFlag = false"
      :row="detail"
    ></MaterialModel>
    <QuantitiesNum
      v-if="dialogFlag.QuantitiesNumFlag"
      :QuantitiesNumFlag="dialogFlag.QuantitiesNumFlag"
      @closeQuantitiesNum="dialogFlag.QuantitiesNumFlag = false"
      :row="detail"
    ></QuantitiesNum>
    <MaterialFormula2
      v-if="dialogFlag.MaterialFormula2Flag"
      :MaterialFormula2Flag="dialogFlag.MaterialFormula2Flag"
      @closeMaterialFormula2="dialogFlag.MaterialFormula2Flag = false"
      :row="detail"
    ></MaterialFormula2>
    <el-dialog
      v-if="craftFlag"
      v-model="craftFlag"
      title="选择工艺属性"
      z-index="2000"
    >
      <Craft
        ref="craft"
        :craft="attr.tableData[0]"
        :defaultValue="row.basicAttributeLimitList[0]"
      ></Craft>
      <el-row justify="end">
        <el-button type="primary" @click="saveCraft">确定</el-button></el-row
      >
    </el-dialog>
    <Replace
      v-if="replaceFlag"
      :open="replaceFlag"
      @close="replaceFlag = false"
      @save="saveReplace"
      :replace="replaceCode"
    ></Replace>
    <RowDialog
      v-if="rowDialogflag"
      :open="rowDialogflag"
      :keyCode="result"
      @close="rowDialogflag = false"
    />
    <SelectAttribute
      v-if="attributeFlag"
      :open="attributeFlag"
      :type="config"
      :defaultList="selectionAttribute"
      @close="attributeFlag = false"
      @save="selectAttribute"
    >
    </SelectAttribute>
    <el-dialog
      v-if="showChartRowFlag"
      :model-value="showChartRowFlag"
      @closed="closeChart"
      destroy-on-close
      title="折线图"
      width="1000px"
      z-index="2000"
    >
      <div class="h-[640px]" v-loading="showChartRowLoad2">
        <div class="pl-[90px]">
          选择外部入参：
          <el-select
            v-model="selectAttr"
            @change="changeAttr"
            placeholder="请选择外部入参"
            style="width: 240px"
          >
            <el-option
              v-for="item in tableData.filter(
                (i) => i.attrKeyType == 'GC-INTEGER'
              )"
              :key="item.attrCode"
              :label="item.attrName"
              :value="item.attrCode"
            />
          </el-select>
        </div>

        <chart
          v-if="showChartRowLoad"
          :formula="showChartRow"
          :resultList="testPrice.resultTableData"
        />
      </div>
    </el-dialog>
  </div>
</template>
<script setup name="FormulaValuation">
import QuoteAPI from '@/api/__generated__/Quote'
import PriceFormAPI from '@/api/__generated__/PriceForm'
import { useRoute } from 'vue-router'
import draggable from 'vuedraggable'
import AForm from './components/AForm.vue'
import CustomInterval from './components/CustomInterval.vue'
import MaterialFormula from './components/MaterialFormula.vue'
import MaterialFormula2 from './components/MaterialFormula2.vue'
import QuantitiesNum from './components/QuantitiesNum.vue'
import MaterialModel from './components/MaterialModel.vue'
import { ElMessage } from 'element-plus'
import { ref, reactive, onMounted, onActivated } from 'vue'
import Craft from '@/components/productPreview/craft.vue'
import RefreshCacheAPI from '@/api/__generated__/RefreshCache'
import AbstractStrategyTreeAPI from '@/api/__generated__/AbstractStrategyTree'
import Exrel from '@/plugins/download'
import Replace from './components/Replace/index.vue'
import FormulaExpand from './components/newResult/FormulaExpand.vue'
import Range from './components/newResult/Range.vue'
import Form from './components/newResult/form.vue'
import Function from './components/newResult/function.vue'
import Model from './components/newResult/model.vue'
import RowDialog from './components/dialog/index.vue'
import SelectAttribute from './components/SelectAttribute.vue'
import chart from './components/chart.vue'
import { copy } from '@qiyin/utils'
import qyDialog from '@qiyin/components/qyDialog/index.vue'
const { formulaPrice, getFormulaParams, getItemsRedisDetails } = QuoteAPI
const { getAttrConfig, getAttrPage, getAttrCategory, getDetails } = PriceFormAPI

const route = useRoute()
const tableData = ref([])
const tableData2 = ref([])
const attrType = ref([])
const attrTypeList = ref([])
const externalFlag = ref(false)
const row = ref([])
const detail = ref()
const selection = ref([])
const attrMultipleTableRef = ref()
const formType = ref('')
const formulaData = ref()
const loading = ref(true)
const replaceFlag = ref(false)
const replace = ref()
const code = ref('')
const result = ref('')
const rowDialogflag = ref(false)
const expandList = ref([])
const replaceCode = ref()
const attributeFlag = ref(false)
const selectionAttribute = ref([])
const config = ref([])
const showChartRow = ref()
const showChartRowFlag = ref(false)
const selectAttr = ref('')
const showChartRowLoad = ref(false)
const showChartRowLoad2 = ref(false)

const dialogFlag = reactive({
  AformFlag: false,
  MaterialFormulaFlag: false,
  MaterialFormula2Flag: false,
  CustomIntervalFlag: false,
  QuantitiesNumFlag: false,
  MaterialModelFlag: false
})
const openDialog = (val, i) => {
  if (val.itemType == 'GC_FP_FORM') {
    dialogFlag.AformFlag = true
  } else if (val.itemType == 'GC_FP_FORMULA') {
    dialogFlag.MaterialFormulaFlag = true
  } else if (val.itemType == 'GC_FP_RANGE') {
    dialogFlag.CustomIntervalFlag = true
  } else if (val.itemType == 'GC_FP_FUNCTION') {
    dialogFlag.QuantitiesNumFlag = true
  } else if (val.itemType == 'GC_FP_MODEL') {
    dialogFlag.MaterialModelFlag = true
  }
  val.quoteKey = testPrice.resultTableData[i].quoteDetailKey
  if (Array.isArray(val.itemCode)) {
  } else {
    val.itemCode = [val.itemCode]
  }
  let obj = {
    itemCode: val.itemCode,
    quoteKey: val.quoteKey
  }
  detail.value = obj
}
const typeList = reactive({
  GC_FP_FORM: '表单入参',
  GC_FP_FORMULA: '公式入参',
  GC_FP_VARIABLE: '公共变量入参',
  GC_FP_RANGE: '自定义区间入参',
  GC_FP_FUNCTION: '自定义函数入参',
  GC_FP_MODEL: '计算模型入参'
})
const title = ref('')

const loadSetupDialog = ref(false)
const radio1 = ref('')
const titleList = ref([])
const craftFlag = ref(false)
const craft = ref(null)
const testPrice = reactive({
  total: 0,
  resultTableData: []
})

const listForm = reactive({
  page: 1,
  pageSize: 10,
  conditions: '',
  code: '',
  category: [],
  type: '',
  togetherType: '',
  orgCode: ''
})
const attr = reactive({
  tableData: [],
  total: 0
})
const getformulaDetail = async () => {
  loading.value = true
  try {
    const res = await getFormulaParams({ code: route.query.code })
    formulaData.value = res.data
    title.value = res.data.formulaName
    code.value = res.data.formulaCode
    tableData.value = res.data.attributeVOList
    tableData.value.map((item) => {
      if (item.attrKeyType == 'GC-INTEGER' || item.attrKeyType == 'GC-TEXT') {
        item.startValue = item.attrValueDefault
        item.stopValue = item.attrValueDefault
        item.increasingValue = item.attrValueDefault
        item.flag = true
      } else {
        item.flag = false
      }
    })
    tableData2.value = res.data.intermediateBoxConfigList
    tableData2.value.map((item) => {
      if (item.intermediateBoxType == 'GC_VAR_INT') {
        item.startValue = 1
        item.stopValue = 1
        item.increasingValue = 1
      }
    })
    if (route.query.propData) {
      let obj = JSON.parse(route.query.propData)
      tableData.value.map((item) => {
        if (item.attrKeyType == 'GC-FROM-MK') {
          obj.mate_attr.map((item2) => {
            if (item2.attr_code == item.attrCode) {
              let data = {
                attrLimitDevelopValue:
                  item2.select_sku_list[0].origin_material_sku_code,
                attrLimitDisplayValue:
                  item2.select_sku_list[0].material_sku_name,
                materialSpuCode: item2.select_sku_list[0].material_spu_code,
                attrCode: item2.attr_code
              }
              item.basicAttributeLimitList.push(data)
            }
          })
        } else {
          obj.own_attr.map((item3) => {
            if (item3.attr_code == item.attrCode) {
              item.startValue = item3.attr_value
              item.stopValue = item3.attr_value
            }
          })
        }
      })
    }
    loading.value = false
  } catch (err) {
    loading.value = false
  }
}
const getType = async () => {
  const { data } = await getAttrConfig({ num: 1 })
  attrType.value = data
}
getType()
const getFormulaPrice = async (val) => {
  testPrice.resultTableData = []
  titleList.value = []
  if (replace.value) {
    val.replaceFormulaDTOList = replace.value
  }
  try {
    const res = await formulaPrice(val)

    if (res.code !== 200) {
      loading.value = false
    } else {
      res.data.map((item) => {
        setUniqueId(item)
      })
      if (res.data.length) {
        let num = Math.round(Number(res.data[0].formulaResultPrice))
        copy(num)
        ElMessage.success('复制成功')
      }

      testPrice.resultTableData = res.data
      testPrice.resultTableData.map((item) => {
        item.inputParamList.map((item2, index) => {
          item['attrValue' + index] = item2.attr_value
        })
        item.boxBasicAttrList.map((item2, index) => {
          item['basicAttrValue' + index] = item2.basicAttrValue
        })
      })

      testPrice.total = res.data.total
      let arr = []
      res.data[0].inputParamList.map((item, index) => {
        let obj = {}
        obj.prop = 'attrValue' + index
        obj.name = '外部入参-' + item.attr_name

        arr.push(obj)
      })
      if (res.data[0].boxBasicAttrList) {
        res.data[0].boxBasicAttrList.map((item, index) => {
          let obj = {}
          obj.prop = 'basicAttrValue' + index
          obj.name = '中间箱入参-' + item.basicAttrName
          arr.push(obj)
        })
      }
      titleList.value = arr
      loading.value = false
    }
  } catch {
    loading.value = false
  }
}
function setUniqueId(obj) {
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5) // 生成唯一ID的函数，你可以根据需要实现它

  // 给当前对象设置唯一ID
  obj.id = id

  // 递归处理对象下的所有子对象
  for (const key in obj) {
    if (obj[key] !== null && typeof obj[key] === 'object') {
      setUniqueId(obj[key])
    } else if (Array.isArray(obj[key]) && obj[key].length > 0) {
      obj[key].forEach((item) => {
        if (item !== null && typeof item === 'object') {
          setUniqueId(item)
        }
      })
    }
  }
}
function groupByType(arr) {
  const grouped = {}

  arr.forEach((item) => {
    const type = item.itemType

    if (grouped[type]) {
      grouped[type].push(item)
    } else {
      grouped[type] = [item]
    }
  })

  return Object.values(grouped)
}
const getAttrTypeList = async () => {
  const { data } = await getAttrCategory()
  attrTypeList.value = data
}
const getAttrList = async () => {
  listForm.code = row.value.attrCode
  const { data } = await getAttrPage(listForm)
  attr.tableData = data.records
  attr.total = data.total
  attr.tableData.map((item) => {
    if (item.attrKeyType == 'GC-FROM-MK') {
      let arr = []
      if (item.spuVoList) {
        item.spuVoList.map((item2) => {
          item2.allSkus.map((item3) => {
            arr.push(item3)
          })
        })
        item.basicAttributeLimitList.map((item4) => {
          arr.map((item5) => {
            if (item4.attrLimitDevelopValue == item5.originMaterialSkuCode) {
              item4.materialSpuCode = item5.materialSpuCode
            }
          })
        })
      }
    }

    attrType.value.map((item2) => {
      if (item.attrKeyType == item2.globalKey) {
        item.attrKeyTypeName = item2.globalValue
      }
    })
  })
}

onMounted(() => {
  if (localStorage.getItem('price') != null) {
    const data = JSON.parse(localStorage.getItem('price'))
    if (data.formulaCode == route.query.code) {
      loadSetupDialog.value = true
    }
  }
  checkScreenWidth()
  window.addEventListener('resize', checkScreenWidth)
})
getAttrTypeList()
const priceMeasurement = () => {
  let stop = true
  let big = true
  let num = true
  tableData.value.map((item) => {
    if (item.attrKeyType == 'GC-FROM-MK') {
      item.selectSkuList = []
      let obj = {}
      item.basicAttributeLimitList.map((item2) => {
        obj = {
          materialSkuName: item2.attrLimitDisplayValue,
          originMaterialSkuCode: item2.attrLimitDevelopValue,
          materialSpuCode: item2.materialSpuCode
        }
        item.selectSkuList.push(obj)
      })
    } else if (item.attrKeyType == 'GC-FROM-CRAFT') {
      item.selectCraftList = []

      item.basicAttributeLimitList.map((item2) => {
        delete item2.select_craft_list
      })

      item.selectCraftList = item.basicAttributeLimitList
    }

    if (Number(item.startValue) > Number(item.stopValue)) {
      big = false
    }
    if (
      Number(item.startValue) < 0 ||
      Number(item.stopValue) < 0 ||
      Number(item.increasingValue) <= 0
    ) {
      num = false
    }
    let str = `${item.increasingValue}`
    let arr = str.split('.')
    if (arr.length > 1) {
      num = false
    }
  })
  tableData2.value.map((item) => {
    if (item.intermediateBoxType == 'GC_VAR_INT') {
      if (
        Number(item.startValue) < 0 ||
        Number(item.stopValue) < 0 ||
        Number(item.increasingValue) <= 0
      ) {
        num = false
      }
      let str = `${item.increasingValue}`
      let arr = str.split('.')
      if (arr.length > 1) {
        num = false
      }
    }
  })
  if (!num)
    return ElMessage.error(
      '起始值,截止值不能小于0,递增值不能小于等于0并且不能是小数'
    )
  if (!big) return ElMessage.error('起始值不能大于截止值')
  loading.value = true
  formulaData.value.withOutParam = tableData.value

  formulaData.value.intermediateBoxConfigList = tableData2.value
  tableData.value.map((item) => {
    if (item.attrKeyType == 'GC-INTEGER' || item.attrKeyType == 'GC-TEXT') {
    } else {
      if (item.basicAttributeLimitList.length == 0) {
        ElMessage.error('请选择属性入参')
        stop = false
      }
    }
  })

  if (stop) {
    const body = {
      formulaCode: formulaData.value.formulaCode,
      withOutParam: [...formulaData.value.withOutParam],
      intermediateBoxConfigList: [
        ...formulaData.value.intermediateBoxConfigList
      ]
    }
    getFormulaPrice(body)
  } else {
    loading.value = false
  }
}
const openExternal = async (val) => {
  row.value = val
  if (row.value.basicAttributeLimitList) {
  } else {
    row.value.basicAttributeLimitList = []
  }

  if (val.attrKeyType == 'GC-FROM-CRAFT') {
    if (row.value.basicAttributeLimitList.length) {
      row.value.basicAttributeLimitList[0].select_craft_list =
        row.value.basicAttributeLimitList
    }

    const { data } = await getDetails({ code: val.attrCode })
    attr.tableData[0] = data
    craftFlag.value = true
  } else {
    externalFlag.value = true
    if (row.value.basicAttributeLimitList.length) {
      selection.value =JSON.parse(JSON.stringify( row.value.basicAttributeLimitList))

      radio1.value = row.value.basicAttributeLimitList[0].attrLimitDisplayValue
    }
    getAttrList()
  }
  attrType.value.map((item) => {
    if (item.globalKey == val.attrKeyType) {
      formType.value = item.globalValue
    }
  })
}

const removeSetup = () => {
  localStorage.removeItem('price')
}
const saveExternal = () => {
  row.value.basicAttributeLimitList = selection.value
  console.log(row.value.basicAttributeLimitList, 666)
  selection.value = []
  radio1.value = ''
  externalFlag.value = false
}
const getSynRegister = async () => {
  const data = await RefreshCacheAPI.formulaSynRegister([
    formulaData.value.formulaCode
  ])
  if (data.code == 200) {
    ElMessage({
      message: '更新缓存成功',
      type: 'success'
    })
  }
}
const save = () => {
  let obj = {
    formulaCode: route.query.code
  }
  if (tableData.value.length) {
    obj.external = tableData.value
  }
  if (tableData2.value.length) {
    obj.box = tableData2.value
  }
  localStorage.setItem('price', JSON.stringify(obj))

  ElMessage({
    message: '保存成功',
    type: 'success'
  })
}
const loadSetup = () => {
  const data = JSON.parse(localStorage.getItem('price'))
  if (data.external) {
    tableData.value = data.external
  }
  if (data.box) {
    tableData2.value = data.box
  }
}
const add = (val) => {
  selection.value[0] = val
}

const handleCloseTag = () => {
  selection.value = []
  radio1.value = ''
}

const openMaterialFormula2 = (val) => {
  detail.value = val
  dialogFlag.MaterialFormula2Flag = true
}

const isEditValue = ref()

isEditValue.value = route.query.code
onActivated(async () => {
  if (isEditValue.value !== route.query.code) {
    getformulaDetail()
    selectionAttribute.value = []
    isEditValue.value = route.query.code
    testPrice.resultTableData = []
  }
})
const saveCraft = () => {
  console.log(craft.value.craftItemsData, 1111)
  row.value.basicAttributeLimitList = craft.value.craftItemsData
  craftFlag.value = false
}
const excel = () => {
  let arr = []
  let arr2 = []

  if (testPrice.resultTableData.length == 0) return ElMessage.error('请先测价')
  testPrice.resultTableData.map((item, index) => {
    let obj = {}
    if (item.inputParamList.length) {
      item.inputParamList.map((item2) => {
        if (index == 0) {
          let str = '外部入参-' + item2.attr_name
          arr.push(str)
        }
        obj['外部入参-' + item2.attr_name] = item2.attr_value
      })
    }
    if (item.boxBasicAttrList.length) {
      item.boxBasicAttrList.map((item3) => {
        if (index == 0) {
          let str = '中间箱变量-' + item3.basicAttrName
          arr.push(str)
        }
        obj['中间箱变量-' + item3.basicAttrName] = item3.basicAttrValue
      })
    }
    if (item.itemResultList.length) {
      item.itemResultList.map((item4) => {
        if (index == 0) {
          let str = typeList[item4.itemType] + '-' + item4.itemName
          arr.push(str)
        }
        obj[typeList[item4.itemType] + '-' + item4.itemName] = item4.itemResult
      })
    }
    obj.结果公式详情 = item.formulaResultPrice
    arr2.push(obj)
  })
  arr.push('结果公式详情')
  const body = {
    columnHeadings: arr,
    dataList: arr2
  }
  Exrel.name('/quote/export', body, title.value)
}
const saveReplace = async (val) => {
  loading.value = true
  replaceFlag.value = false
  replaceCode.value = val
  try {
    const res = await AbstractStrategyTreeAPI.quoteTreeFormula(val)
    selectionAttribute.value = []
    replace.value = res.data.replaceFormulaDTOList
    formulaData.value = res.data
    title.value = res.data.formulaName
    code.value = res.data.formulaCode
    tableData.value = res.data.attributeVOList
    tableData.value.map((item) => {
      if (item.attrKeyType == 'GC-INTEGER' || item.attrKeyType == 'GC-TEXT') {
        item.startValue = item.attrValueDefault
        item.stopValue = item.attrValueDefault
        item.increasingValue = item.attrValueDefault
        item.flag = true
      } else {
        item.flag = false
      }
    })
    tableData2.value = res.data.intermediateBoxConfigList
    tableData2.value.map((item) => {
      if (item.intermediateBoxType == 'GC_VAR_INT') {
        item.startValue = 1
        item.stopValue = 1
        item.increasingValue = 1
      }
    })
    testPrice.resultTableData = []
    loading.value = false
  } catch (err) {
    loading.value = false
  }
}

const changeStart = (val) => {
  if (Number(val.startValue) > Number(val.stopValue)) {
    val.startValue = val.stopValue
  }
}
const changeStopValue = (val) => {
  if (Number(val.startValue) > Number(val.stopValue)) {
    val.stopValue = val.startValue
  }
}
getformulaDetail()
const expand = async (val) => {
  val.loading = true
  let expand = expandList.value.filter((i) => i == val.quoteDetailKey)
  if (expand.length) {
    val.loading = false
  } else {
    expandList.value.push(val.quoteDetailKey)
    if (val.itemResultList.length == 0) {
      val.loading = false
      return false
    }
    let arr = val.itemResultList.map((i) => i.itemCode)

    const body = {
      quoteKey: val.quoteDetailKey,
      itemCode: arr
    }

    const res = await getItemsRedisDetails(body)
    setUniqueId(res)

    res.data.map((item, index) => {
      if (item.rangeCode) {
        if (item.rangeResultTypeValue == '公式') {
          if (item.leftFormulaResultList) {
            item.leftFormulaResultList.push(item.formulaResult)
          } else {
            item.leftFormulaResultList = [item.formulaResult]
          }
          item.leftFormulaResultList.map((i) => {
            i.itemCode = [item.rangeCode, i.formulaCode]
            i.quoteKey = val.quoteDetailKey
          })
        }
        item.formula = []
        item.paramDetails.map((i) => {
          if (i.inputParamType == 'GC_FP_FORMULA') {
            i.inputParamValue.itemCode = [item.rangeCode, i.inputParamCode]
            i.inputParamValue.quoteKey = val.quoteDetailKey
            item.formula.push(i.inputParamValue)
          }
        })
      } else if (item.formModelCode) {
        if (item.formResultVO.itemCode == null) {
          item.formResultVO.itemCode = [
            item.formModelCode,
            item.formResultVO.formCode
          ]

          item.formResultVO.quoteKey = val.quoteDetailKey
        }

        if (
          item.formResultVO.resultActualParamDetail &&
          item.formResultVO.resultActualParamDetail.inputParamType ==
            'GC_FP_FORMULA'
        ) {
          item.formResultVO.resultActualParamDetail.inputParamValue.itemCode = [
            ...item.formResultVO.itemCode,
            item.formResultVO.resultActualParamDetail.inputParamValue
              .formulaCode
          ]
          item.formResultVO.resultActualParamDetail.inputParamValue.quoteKey =
            val.quoteDetailKey
          item.formResultVO.formula = [
            item.formResultVO.resultActualParamDetail.inputParamValue
          ]
        }
        item.formResultVO.detail = item.formResultVO
      } else if (item.func) {
        let arr = []
        let arr2 = []
        item.actualParamDetails.map((i) => {
          if (i.inputParamType == 'GC_FP_FORMULA') {
            if (i.inputParamValue.itemCode == null) {
              i.inputParamValue.itemCode = [item.func, i.inputParamCode]
              i.inputParamValue.quoteKey = val.quoteDetailKey
            }
            i.inputParamValue.itemName = i.inputParamName
            i.inputParamValue.itemResult = i.resultValue
            arr.push(i.inputParamValue)
          } else {
            arr2.push(i)
          }
        })
        item.formula = arr.length ? arr : null
        item.inputParamList = arr2.length ? arr2 : null
      } else if (item.formCode) {
        if (item.resultActualParamDetail) {
          if (item.resultActualParamDetail.inputParamType == 'GC_FP_FORMULA') {
            if (item.resultActualParamDetail.inputParamValue.itemCode == null) {
              item.resultActualParamDetail.inputParamValue.itemCode = [
                item.formCode,
                item.resultActualParamDetail.inputParamCode
              ]
              item.resultActualParamDetail.inputParamValue.quoteKey =
                val.quoteDetailKey
            }

            item.resultActualParamDetail.inputParamValue.itemName =
              item.resultActualParamDetail.inputParamName
            item.resultActualParamDetail.inputParamValue.itemResult =
              item.resultActualParamDetail.resultValue
            item.formula = [item.resultActualParamDetail.inputParamValue]
          }
        }
      } else if (item.formulaCode) {
        item.inputParamList.map((item2, index) => {
          item['attrValue' + index] = item2.attr_value
        })
        item.boxBasicAttrList.map((item2, index) => {
          item['basicAttrValue' + index] = item2.basicAttrValue
        })

        let arr = []
        item.inputParamList.map((item, index) => {
          let obj = {}
          obj.prop = 'attrValue' + index
          obj.name = '外部入参-' + item.attr_name

          arr.push(obj)
        })
        if (item.boxBasicAttrList) {
          item.boxBasicAttrList.map((item, index) => {
            let obj = {}
            obj.prop = 'basicAttrValue' + index
            obj.name = '中间箱入参-' + item.basicAttrName
            arr.push(obj)
          })
        }

        item.titleList = arr
        item.itemCode = [item.formulaCode]
        item.quoteKey = val.quoteDetailKey
        item.itemName = item.formulaName
        item.itemResult = item.formulaResultPrice
        // item.itemResultList.map((k) => {
        //   k.itemCode = [item.formulaCode, k.itemCode]
        //   k.quoteKey = val.quoteKey
        // })
      }
      if (item.formulaCode) {
        item.itemType = val.itemResultList[index].itemType
        val.itemResultList[index] = item
      } else {
        val.itemResultList[index].detail = item
      }
    })

    let children = groupByType(val.itemResultList)
    children.map((i) => {
      if (i[0].itemType == 'GC_FP_FORM') {
        val.form = i
      } else if (i[0].itemType == 'GC_FP_RANGE') {
        val.range = i
      } else if (i[0].itemType == 'GC_FP_FUNCTION') {
        val.function = i
      } else if (i[0].itemType == 'GC_FP_MODEL') {
        val.model = i
      } else if (i[0].itemType == 'GC_FP_FORMULA') {
        val.formula = i
      }
    })
  }

  val.loading = false
}
const openRowDialog = (val) => {
  result.value = val.quoteDetailKey

  rowDialogflag.value = true
}
const selectAttribute = (val) => {
  if (val.length) {
    tableData.value = tableData.value.filter((i) => i.id == null)
    val.map((item) => {
      item.id = 1111
      item.basicAttributeLimitList = []
      tableData.value.push(item)
    })
    selectionAttribute.value = val
  } else {
    tableData.value = tableData.value.filter((i) => i.id == null)
    selectionAttribute.value = []
  }

  attributeFlag.value = false
}
async function getAttrValue() {
  const { data: configRes } = await PriceFormAPI.getAttrConfig({ num: 1 })
  config.value = configRes.filter(
    (i) => i.globalKey == 'GC-FROM-MK' || i.globalKey == 'GC-FROM-CRAFT'
  )
  config.value = config.value.map((item) => {
    let obj = {
      label: item.globalValue,
      value: item.globalKey
    }
    return obj
  })

  return config.value
}
const changeAttr = (val) => {
  showChartRowLoad2.value = true
  showChartRowLoad.value = false
  const arr = tableData.value.filter((i) => i.attrCode == val)
  showChartRow.value = arr[0]
  setTimeout(() => {
    showChartRowLoad2.value = false
    showChartRowLoad.value = true
  }, 1000)
}
const closeChart = () => {
  showChartRowFlag.value = false
  selectAttr.value = ''
  showChartRowLoad.value = false
}
const isMobile = ref(false)

const checkScreenWidth = () => {
  const width = window.innerWidth
  isMobile.value = width < 768
}



onBeforeUnmount(() => {
  window.removeEventListener('resize', checkScreenWidth)
})

getAttrValue()
</script>
<style scoped lang="scss">
.select {
  width: 200px;
  margin-right: 20px;
}
:deep(.checkbox) {
  .el-checkbox {
    display: none;
  }
}
.centent {
  margin-right: 5px;
  margin-bottom: 2px;
  cursor: pointer;
}
.tag-wrapper {
  display: inline-block;
  margin-bottom: 20px;
  margin-left: 20px;
}
.el-tag {
  cursor: pointer;
}
.title {
  padding-left: 3%;
  font-size: 16px;
  font-weight: bold;
  margin: 10px 0;
}
.expand {
  height: 50px;
}
.btn {
  color: #165dff;
  cursor: pointer;
}
</style>

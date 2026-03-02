<template>
  <el-dialog
    v-model="props.open"
    title="批量添加材质和工艺"
    width="1200"
    align-center
    append-to-body
    draggable
    z-index="2000"
  >
    <el-row justify="space-between">
      <el-col style="margin-left: 40px" :span="4"><h3>材质公式:</h3></el-col>

      <el-col :span="8"
        ><div class="btn text-right">
          <el-button
            type="primary"
            @click="defaultMaterialFormula"
            :disabled="onlyready || materialTableData.length == 0"
            >加载默认公式</el-button
          >
          <el-button
            type="primary"
            @click="materialFlag = true"
            :disabled="onlyready"
            >选择材质</el-button
          >
          <el-button type="danger" @click="delList">批量删除</el-button>
        </div></el-col
      >
    </el-row>
    <el-row>
      <el-table
        ref="multipleTableRef"
        :data="materialTableData"
        @selection-change="handleSelectionChange"
        :disabled="onlyready"
        border="1px solid #333"
      >
        <el-table-column type="selection" width="55" :selectable="only" />
        <el-table-column
          label="材质编码"
          align="center"
          property="originMaterialSpuCode"
        >
        </el-table-column>
        <el-table-column
          property="materialSpuName"
          label="材质名称"
          align="center"
        />
        <el-table-column
          property="formulaCode"
          label="公式编码"
          align="center"
        />
        <el-table-column
          property="formulaName"
          label="公式名称"
          align="center"
        />
        <el-table-column align="center" label="操作" show-overflow-tooltip>
          <template #default="scope">
            <span class="compile" @click="openEdit(scope.row)">选择公式</span
            ><span class="dele" @click="delMaterial(scope.row)">删除</span>
          </template></el-table-column
        >
      </el-table>
    </el-row>
    <el-row justify="space-between" style="margin-top: 30px">
      <el-col style="margin-left: 40px" :span="4"><h3>工艺公式:</h3></el-col>

      <el-col :span="8"
        ><div class="btn text-right">
          <el-button
            type="primary"
            @click="defaultCraftFormula"
            :disabled="onlyready || craftTableData.length == 0"
            >加载默认公式</el-button
          >
          <el-button
            type="primary"
            @click="craftDialogFlag = true"
            :disabled="onlyready"
            >选择工艺</el-button
          >
          <el-button type="danger" @click="craftDelList">批量删除</el-button>
        </div></el-col
      >
    </el-row>
    <el-row>
      <el-table
        ref="multipleTableRef"
        :data="craftTableData"
        @selection-change="handleSelectionChange1"
        :disabled="onlyready"
        border="1px solid #333"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column
          label="工艺编码"
          align="center"
          property="effectCraftCode"
        />

        <el-table-column
          property="effectCraftName"
          label="工艺名称"
          align="center"
        />
        <el-table-column
          property="formulaCode"
          label="公式编码"
          align="center"
        />
        <el-table-column
          property="formulaName"
          label="公式名称"
          align="center"
        />
        <el-table-column label="操作" align="center" show-overflow-tooltip>
          <template #default="scope">
            <span class="compile" @click="openEdit(scope.row)">选择公式</span
            ><span class="dele" @click="delCraft(scope.row)">删除</span>
          </template></el-table-column
        >
      </el-table>
    </el-row>
    <el-row justify="space-between" style="margin-top: 30px">
      <el-col style="margin-left: 40px" :span="4"><h3>策略:</h3></el-col>

      <el-col :span="8"
        ><div class="btn text-right">
          <el-button type="primary" @click="strategyFlag = true"
            >选择策略</el-button
          >
          <el-button type="danger" @click="strategyDelList">批量删除</el-button>
        </div></el-col
      >
    </el-row>
    <el-row>
      <el-table
        ref="multipleTableRef"
        :data="strategyTable"
        @selection-change="handleSelectionChange2"
        border="1px solid #333"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="编码" align="center" property="strategyCode" />

        <el-table-column property="strategyName" label="名称" align="center" />
        <el-table-column property="cateName" label="分类名称" align="center" />
        <el-table-column
          property="strategyDescription"
          label="说明"
          align="center"
        />
        <el-table-column label="操作" align="center" show-overflow-tooltip>
          <template #default="scope">
            <span class="dele" @click="delStrategy(scope.row)">删除</span>
          </template></el-table-column
        >
      </el-table>
    </el-row>
    <el-row justify="center">
      <el-button
        type="primary"
        style="width: 200px; margin-top: 50px"
        @click="save"
        >确定</el-button
      ></el-row
    >
    <Dialog
      v-if="craftDialogFlag"
      :open="craftDialogFlag"
      :category="TechnologyAPI.getCategory"
      :categoryFormatter="['cateName', 'cateCraftCode']"
      :query="TechnologyAPI.getCraftList"
      :tagName="'effectCraftName'"
      :mainKey="'effectCraftCode'"
      :title="'选择工艺'"
      @close="craftDialogFlag = false"
      @submit="craftLoad"
      :selected="craftTableData"
      :selection="'multi'"
    >
      <template v-slot:cols>
        <el-table-column label="编码" property="effectCraftCode" align="center">
        </el-table-column>
        <el-table-column
          property="effectCraftName"
          label="名称"
          align="center"
        /> </template
    ></Dialog>
    <Dialog
      v-if="materialFlag"
      :open="materialFlag"
      :category="MaterialAPI.getMaterialCategory"
      :categoryFormatter="['cateName', 'cateMaterialCode']"
      :query="MaterialAPI.getMaterialList"
      :tagName="'materialSpuName'"
      :mainKey="'originMaterialSpuCode'"
      :title="'选择材质'"
      @close="materialFlag = false"
      @submit="saveMaterial"
      :selected="materialTableData"
      :selection="'multi'"
    >
      <template v-slot:cols>
        <el-table-column
          label="编码"
          property="originMaterialSpuCode"
          align="center"
        >
        </el-table-column>
        <el-table-column
          property="materialSpuName"
          label="名称 "
          align="center"
        /> </template
    ></Dialog>
    <SelectRadioFormula
      v-if="formulaFlag"
      :open="formulaFlag"
      @close="formulaFlag = false"
      @save="saveFormula"
      :defaultCodes="row.formula ? [row.formula.formulaCode] : []"
    ></SelectRadioFormula>
    <SelectRadioStrategy
      v-if="strategyFlag"
      :open="strategyFlag"
      :defaultCodes="strategyTable.map((i) => i.strategyCode)"
      selection="multi"
      @close="strategyFlag = false"
      @save="saveStrategy"
    ></SelectRadioStrategy>
  </el-dialog>
</template>
<script setup>
import { defineProps, defineEmits, ref } from 'vue'
import Dialog from '@qiyin/components/Dialog'
import TechnologyAPI from '@/api/__generated__/Technology'
import MaterialAPI from '@/api/__generated__/Material'
import SelectRadioFormula from '@/components/SelectRadioFormula'
import SelectRadioStrategy from '@/components/selectRadioStrategy'
import AbstractStrategyAPI from '@/api/__generated__/AbstractStrategy'
import GlobalAPI from '@/api/__generated__/Global'
import { ElMessage } from 'element-plus'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits()
const materialFlag = ref(false)
const formulaFlag = ref(false)
const craftDialogFlag = ref(false)
const craftTableData = ref([])
const materialTableData = ref([])
const material = ref([])
const craft = ref([])
const row = ref({})
const strategyFlag = ref(false)
const strategyTable = ref([])
const strategy = ref([])
const globalCate = ref([])
const craftLoad = (val) => {
  craftTableData.value = val.selection
  craftDialogFlag.value = false
}
const saveMaterial = (val) => {
  materialTableData.value = val.selection
  materialFlag.value = false
}
const openEdit = (val) => {
  row.value = val
  formulaFlag.value = true
}
const saveFormula = (val) => {
  if (val.length) {
    row.value.formulaName = val[0].formulaName
    row.value.formulaCode = val[0].formulaCode
  } else {
    delete row.value.formulaName
    delete row.value.formulaCode
  }
  formulaFlag.value = false
}
const delList = () => {
  material.value.map((item) => {
    materialTableData.value = materialTableData.value.filter(
      (i) => i.originMaterialSpuCode !== item.originMaterialSpuCode
    )
  })
}
const craftDelList = () => {
  craft.value.map((item) => {
    craftTableData.value = craftTableData.value.filter(
      (i) => i.effectCraftCode !== item.effectCraftCode
    )
  })
}
const strategyDelList = () => {
  strategy.value.map((item) => {
    strategyTable.value = strategyTable.value.filter(
      (i) => i.strategyCode !== item.strategyCode
    )
  })
}
const handleSelectionChange = (val) => {
  material.value = val
}
const handleSelectionChange1 = (val) => {
  craft.value = val
}
const handleSelectionChange2 = (val) => {
  strategy.value = val
}
const delMaterial = (val) => {
  materialTableData.value = materialTableData.value.filter(
    (i) => i.originMaterialSpuCode != val.originMaterialSpuCode
  )
}
const delCraft = (val) => {
  craftTableData.value = craftTableData.value.filter(
    (i) => i.effectCraftCode != val.effectCraftCode
  )
}
const delStrategy = (val) => {
  strategyTable.value = strategyTable.value.filter(
    (i) => i.strategyCode != val.strategyCode
  )
}
const saveStrategy = (val) => {
  strategyTable.value = val
  strategyFlag.value = false
}
const defaultCraftFormula = async () => {
  let arr = []
  let arr2 = []
  craftTableData.value.map((item) => {
    arr.push(item.effectCraftCode)
  })
  const { data } = await AbstractStrategyAPI.defaultCraftLoading(arr)
  data.map((item) => {
    let obj = {
      effectCraftCode: item.mateOrCraftCode,
      effectCraftName: item.keyName,
      formulaCode: item.formulaCode,
      formulaName: item.valueName
    }
    arr2.push(obj)
  })
  craftTableData.value = arr2
}
const defaultMaterialFormula = async () => {
  let arr = []
  let arr2 = []

  materialTableData.value.map((item) => {
    arr.push(item.originMaterialSpuCode)
  })
  const { data } = await AbstractStrategyAPI.defaultMateLoading(arr)
  data.map((item) => {
    let obj = {
      originMaterialSpuCode: item.mateOrCraftCode,
      materialSpuName: item.keyName,
      formulaCode: item.formulaCode,
      formulaName: item.valueName
    }
    arr2.push(obj)
  })
  materialTableData.value = arr2
}

const save = async () => {
  if (strategyTable.value.length == 0) return ElMessage.error('请选择策略')
  if (materialTableData.value.length == 0 && craftTableData.value.length == 0)
    return ElMessage.error('请选择材质或者工艺')
  let arr = materialTableData.value.filter((i) => i.formulaCode == null)
  if (arr.length) return ElMessage.error('材质列表中的公式不能为空')
  let arr2 = craftTableData.value.filter((i) => i.formulaCode == null)
  if (arr2.length) return ElMessage.error('工艺列表中的公式不能为空')
  const body = {
    strategyCodeList: strategyTable.value.map((i) => i.strategyCode),
    formulaRelList: []
  }
  materialTableData.value.map((item) => {
    let data = {
      formulaCode: item.formulaCode,
      valueKeyType: globalCate.value[0].globalKey,
      valueName: item.formulaName,
      mateOrCraftCode: item.originMaterialSpuCode,
      keyName: item.materialSpuName
    }
    body.formulaRelList.push(data)
  })
  craftTableData.value.map((item) => {
    let data = {
      formulaCode: item.formulaCode,
      valueKeyType: globalCate.value[1].globalKey,
      valueName: item.formulaName,
      keyName: item.effectCraftName,
      mateOrCraftCode: item.effectCraftCode
    }
    body.formulaRelList.push(data)
  })

  const res = await AbstractStrategyAPI.batchUpStrategyValue(body)
  if (res.code == 200) {
    ElMessage.success('新增材质和工艺成功')
    emit('close')
  }
}
const getGlobalCate = async () => {
  const { data } = await GlobalAPI.getGlobalList([10])
  globalCate.value = data
}
getGlobalCate()
</script>
<style scoped>
.compile {
  margin-right: 10px;
  color: #165dff;
  cursor: pointer;
}
.dele {
  display: inline-block;
  width: 30px;
  height: 20px;
  cursor: pointer;
  color: red;
}
</style>

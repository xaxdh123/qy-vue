<template>
  <div class="app-container">
    <el-form ref="formRef" :label-width="100" :rules="rules" :model="form">
      <el-row>
        <el-col :span="12">
          <el-form-item label="名称" prop="strategyGroupName">
            <el-input
              ref="formRefName"
              v-model="form.strategyGroupName"
              :disabled="onlyready"
              autofocus
              maxlength="28"
              show-word-limit
              @input="capitalize"
            />
          </el-form-item>

          <el-form-item label="分类" prop="strategyGroupCateCode">
            <el-tree-select
              v-model="form.strategyGroupCateCode"
              class="w-full"
              :data="cate"
              clearable
              placeholder="请选择分类"
              check-strictly
              :disabled="onlyready"
              :render-after-expand="false"
            />
          </el-form-item>
          <el-form-item label="排序" prop="sortNo">
            <el-input v-model="form.sortNo" :disabled="onlyready" />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="编码" prop="strategyGroupCode">
            <el-input
              v-model="form.strategyGroupCode"
              :disabled="onlyready || route.name == 'EditpolicyGroup'"
              placeholder="输入名称后自动填充"
              maxlength="28"
              show-word-limit
            >
              <template #prepend> SO- </template>
            </el-input>
          </el-form-item>

          <el-form-item label="说明" prop="strategyGroupDescription">
            <el-input
              v-model="form.strategyGroupDescription"
              :disabled="onlyready"
              type="textarea"
            />
          </el-form-item>
          <el-form-item label="是否启用" prop="curStatus">
            <el-radio-group v-model="form.curStatus" :disabled="onlyready">
              <el-radio :label="0" size="large"> 启用 </el-radio>
              <el-radio :label="-1" size="large"> 禁用 </el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <el-row justify="end">
      <div>
        <el-button
          type="primary"
          @click="associationFlag = true"
          :disabled="onlyready"
          >新增</el-button
        >
        <el-button type="danger" @click="batchesProduct" :disabled="onlyready"
          >批量删除</el-button
        >
      </div>
    </el-row>
    <el-row>
      <el-col :span="24"
        ><el-table
          ref="multipleTableRef"
          :data="association"
          style="width: 100%; margin-top: 50px"
          @selection-change="handleSelectionChange2"
          :border="true"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column label="产品编码" property="finishedProductCode" />

          <el-table-column
            property="finishedProductName"
            label="产品名称"
          /> </el-table></el-col
    ></el-row>

    <el-row justify="end" style="margin-top: 30px">
      <div>
        <el-button type="primary" @click="openCraft" :disabled="onlyready"
          >新增</el-button
        >
        <el-button type="danger" @click="batches" :disabled="onlyready"
          >批量删除</el-button
        >
      </div>
    </el-row>

    <el-row>
      <el-col :span="24"
        ><el-table
          ref="multipleTableRef"
          :data="tableData"
          style="width: 100%; margin-top: 50px"
          @selection-change="handleSelectionChange"
          :border="true"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column
            label="类型"
            property="rules.type.strategyTypeName"
          />

          <el-table-column
            property="first.strategyTreeName"
            label="首款策略树"
          />
          <el-table-column
            property="follow.strategyTreeName"
            label="续款策略树"
          />

          <el-table-column property="rules.rule.globalValue" label="首款规则" />
          <el-table-column label="操作">
            <template #default="scope">
              <span
                :class="{ btn: !onlyready, no: onlyready }"
                @click="edit(scope.row, scope.$index)"
                >编辑</span
              >
            </template>
          </el-table-column>
        </el-table></el-col
      ></el-row
    >
    <el-row justify="center">
      <el-button
        type="primary"
        @click="save"
        style="width: 375px; margin-top: 30px"
        >提交</el-button
      ></el-row
    >
    <Craft
      v-if="craftFlag"
      v-model:craftFlag="craftFlag"
      @clsoeCraft="clsoeCraft"
      @saveCraft="saveCraft"
      v-model:DetailData="DetailData"
    ></Craft>

    <Product
      v-if="associationFlag"
      :open="associationFlag"
      :defaultCodes="association.map((i) => i.finishedProductCode)"
      @close="associationFlag = false"
      @saveAssociation="saveAssociation"
    ></Product>
  </div>
</template>
<script setup>
import { reactive, ref, onMounted, defineEmits } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import OrgCategoryAPI from '@/api/__generated__/OrgCategory'
import OrgAPI from '@/api/__generated__/Org'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { customPinyin, pinyin } from 'pinyin-pro'

import Craft from './components/Craft.vue'
import { ElMessage, ElButton } from 'element-plus'
import ProductAPI from '@/api/__generated__/Product'
import { useBottomBar } from '@/hooks'
import Dialog from '@qiyin/components/Dialog'
import Product from './components/Product.vue'
const { getOrg, saveOrg, upOrg, upAssociatedObject } = OrgAPI
const { getCategoryList } = OrgCategoryAPI
const route = useRoute()
const router = useRouter()
const form = reactive({
  strategyGroupCode: '',
  strategyGroupName: '',
  strategyGroupCateCode: 'OC-WFL',
  strategyGroupDescription: '',
  curStatus: 0,
  sortNo: 1,
  isDel: 0,
  updateVersion: 0,
  orgLimitVOList: [],
  limitCraftRelVOList: [],
  orgProductRels: []
})
const rules = reactive({
  strategyGroupName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  strategyGroupCateCode: [
    {
      required: true,
      message: '缺少分类',
      trigger: 'blur'
    }
  ],
  strategyGroupCode: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ]
})
const emit = defineEmits()
const loadSetupDialog = ref(false)
const DetailData = ref()
const tableData = ref([])
const associationFlag = ref(false)
const cate = ref([])
const craftFlag = ref(false)
const association = ref([])
const selection = ref([])
const formRef = ref(null)
const tarnsferFlag = ref(false)
const selectProduct = ref([])
const onlyCode = ref(false)
const init = async () => {
  const res = await getCategoryList()
  const tree = arrayToTree(res.data, 'strategyGroupCateCode')
  addPropertyToTree(tree, 'cateName', 'strategyGroupCateCode')
  cate.value = tree
}
const onlyready = ref(false)

const capitalize = (val) => {
  let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')

  form.strategyGroupCode = pinyin(code, {
    toneType: 'none'
  })
    .replace(/\s/g, '')
    .toUpperCase()
}

const handleSelectionChange = (val) => {
  selection.value = val
}
const save = async () => {
  const valid = await formRef.value.validate()
  if (!valid) return false
  const body = {
    ...form
  }
  if (body.strategyGroupCode.includes('SO-')) {
  } else {
    body.strategyGroupCode = 'SO-' + body.strategyGroupCode
  }
  let arr1 = []

  tableData.value.map((item, index) => {
    let obj = {
      strategyGroupCode: body.strategyGroupCode,
      strategyTypeCode: item.rules.type.strategyTypeCode,
      firstStrategyTreeCode: item.first.strategyTreeCode,

      firstStrategyRule: item.rules.rule.globalKey,
      firstStrategyTreeName: item.first.strategyTreeName,

      strategyTypeName: item.rules.type.strategyTypeName,
      firstStrategyRuleName: item.rules.rule.globalValue
    }
    if (item.follow != undefined) {
      obj.nextStrategyTreeCode = item.follow.strategyTreeCode
      obj.nextStrategyTreeName = item.follow.strategyTreeName
    }
    arr1.push(obj)
  })
  let arr2 = []
  body.orgLimitVOList = arr1
  association.value.map((item) => {
    let obj = {
      finishedProductCode: item.finishedProductCode,
      finishedProductName: item.finishedProductName,
      strategyGroupCode: body.strategyGroupCode
    }
    arr2.push(obj)
  })
  body.orgProductRels = arr2

  const data = await saveOrg(body)
  if (data.code == 200) {
    ElMessage({
      message: '新增策略组成功',
      type: 'success'
    })
    emit('close', body)
  }
}
const saveAssociation = (selection) => {
  associationFlag.value = false
  association.value = selection
}
const clsoeCraft = () => {
  craftFlag.value = false
  DetailData.value = {}
}
const openCraft = () => {
  craftFlag.value = true
  DetailData.value = null
}
const batches = () => {
  tableData.value = tableData.value.filter(
    (item) => !selection.value.includes(item)
  )
}
const saveCraft = (val1, val2, val3) => {
  let obj = {
    first: val1,
    follow: val2,
    rules: val3
  }

  if (DetailData.value != null) {
    let i = DetailData.value.index
    tableData.value[i] = obj
  } else {
    tableData.value.push(obj)
  }

  craftFlag.value = false
  DetailData.value = {}
}
const edit = (row, i) => {
  if (!onlyready.value) {
    craftFlag.value = true
    row.index = i
    DetailData.value = row
  }
}

const batchesProduct = () => {
  association.value = association.value.filter(
    (item) => !selectProduct.value.includes(item)
  )
}
const handleSelectionChange2 = (val) => {
  selectProduct.value = val
}
init()
</script>
<style scoped lang="scss">
.button {
  width: 100%;
  position: fixed;
  bottom: 50px;
  left: 230px;
}
.btn {
  margin-right: 5px;
  cursor: pointer;
  color: #165dff;
}
.no {
  cursor: no-drop;
  margin-right: 5px;
  color: #165dff;
}
</style>

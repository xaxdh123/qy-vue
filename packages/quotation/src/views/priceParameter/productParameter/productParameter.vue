<template>
  <div>
    <ListTable
      :get-api="getProductCategory"
      :keyCode="'finishedProductCode'"
      :keyCateCode="'cateProductCode'"
      :tableApi="getProductList"
      cacheFlag
      :cacheApi="ProductAPI.refreshProductCache"
      title="产品列表"
      ref="tableRef"
      :prefix="'PC'"
      :flag="false"
    >
      <template #expand>
        <div class="expan" @click="toExpan">展开方式管理></div>
      </template>

      <template #cols="{ getData }">
        <el-table-column
          align="center"
          label="编码"
          property="finishedProductCode"
          show-overflow-tooltip
          ><template #default="{ row }">
            <span
              class="text-blue-600 underline detail"
              @click="detail(row)"
              v-hasPermi="['quotation:product:detail']"
            >
              {{ row.finishedProductCode }}
            </span></template
          ></el-table-column
        >
        <el-table-column
          align="center"
          label="名称"
          property="finishedProductName"
          show-overflow-tooltip
        />
        <el-table-column
          prop="productCateName"
          label="分类名称"
          align="center"
          show-overflow-tooltip
        />
        <el-table-column
          align="center"
          property="strategyGroupName"
          label="策略组"
        />

        <el-table-column align="center" label="插拼组合"
          ><template #default="{ row }">
            <el-tag
              v-for="item in row.putFormulaList"
              :key="item.putTogetherId"
              >{{ item.putTogetherName }}</el-tag
            >
          </template>
        </el-table-column>

        <cols /> </template
    ></ListTable>

    <PutTogether
      v-if="putTogetherFlag"
      :putTogetherFlag="putTogetherFlag"
      @closePutTogether="putTogetherFlag = false"
      :row="row"
      @savePutTogether="savePutTogether"
    ></PutTogether>
    <Org
      v-if="orgFlag"
      :open="orgFlag"
      :defaultCodes="row.strategyGroupCode ? [row.strategyGroupCode] : []"
      @close="orgFlag = false"
      @save="saveOrg"
    ></Org>
    <AddPolicyGroup
      v-if="policyFlag"
      :open="policyFlag"
      @close="
        () => {
          policyFlag = false
        }
      "
      @save="
        () => {
          policyFlag = false
          tableRef.init()
        }
      "
      :data="productData"
      :isList="isList"
      :list="productList"
    >
    </AddPolicyGroup>
    <ProductRelated
      :open="productRelatedFlag"
      :data="row"
      @close="
        () => {
          productRelatedFlag = false
        }
      "
      @save="
        () => {
          productRelatedFlag = false
        }
      "
    />
  </div>
</template>
<script setup name="ProductParameterList">
import { ref, reactive } from 'vue'
import ProductRelAPI from '@/api/__generated__/Product'
import RefreshCacheAPI from '@/api/__generated__/RefreshCache'
import Category from '@/components/Category'
import ListTable from '@/components/ListTable'
import Org from '@/components/selectOrg/index'
import PutTogether from './components/PutTogether.vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import AddPolicyGroup from './components/AddPolicyGroup.vue'
import { useHeight, useCol } from '@qiyin/hooks'
import ProductRelated from './components/ProductRelated.vue'
import { ProductAPI } from '@/api/__generated__'
const {
  getProductList,
  getProductCategory,
  productPolicyGroup,
  savePutFormula,
  getProductTemplateTree
} = ProductRelAPI
const router = useRouter()

const orgFlag = ref(false)
const row = ref()
const putTogetherFlag = ref(false)
const tableRef = ref(null)
const policyFlag = ref(false)
const productData = ref()
const productList = ref([])
const isList = ref(true)
const productRelatedFlag = ref(false)
const openEditDialog = (val) => {
  router.push({
    path: 'productStrategy',
    query: {
      code: val.finishedProductCode,
      title: '编辑产品参数'
    }
  })
}
const detail = (val) => {
  router.push({
    path: 'detailProductStrategy',
    query: { code: val.finishedProductCode, title: '产品参数详情' }
  })
}
const openOrg = (val) => {
  row.value = val
  orgFlag.value = true
}
const saveOrg = async (selection) => {
  orgFlag.value = false
  let obj = {}
  if (selection.length > 0) {
    obj = {
      strategyGroupCode: selection[0].strategyGroupCode,
      finishedProductCode: row.value.finishedProductCode
    }
  } else {
    obj = {
      strategyGroupCode: null,
      finishedProductCode: row.value.finishedProductCode
    }
  }

  const data = await productPolicyGroup(obj)

  tableRef.value.init()
}
const open = (val) => {
  row.value = val
  putTogetherFlag.value = true
}
const savePutTogether = async (val) => {
  console.log(val)

  let arr = []
  let obj = {}
  const map = new Map()
  val.map((item) => {
    arr.push(item.putTogetherId)
  })
  obj[row.value.finishedProductCode] = arr
  const res = await savePutFormula(obj)
  if (res.code == 200) {
    ElMessage.success('关联插拼方式成功')
    putTogetherFlag.value = false
  }
  tableRef.value.init()
}
const toExpan = () => {
  router.push({ path: 'expansionMode/expansionModeList' })
}
const addpolic = async (val) => {
  isList.value = true
  const res = await getProductTemplateTree({
    code: val.finishedProductCode
  })
  productData.value = res.data
  policyFlag.value = true
}

const productRelated = async (val) => {
  row.value = val
  productRelatedFlag.value = true
}
const { cols } = useCol(
  [
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['quotation:product:edit'],
          label: '编辑产品策略',
          function({ row }) {
            openEditDialog(row)
          }
        },

        {
          permission: ['quotation:product:relevancePolicyGroup'],
          label: '关联策略组',
          function({ row }) {
            openOrg(row)
          }
        },

        {
          permission: ['quotation:product:relevancePutTogether'],
          label: '设置插拼组合',
          function({ row }) {
            open(row)
          }
        },
        {
          permission: ['quotation:product:relevancePutTogether'],
          label: '新增策略组',
          function({ row }) {
            addpolic(row)
          }
        },
        {
          permission: ['quotation:product:relevancePolicyGroup'],
          label: '产品关联公式',
          function({ row }) {
            productRelated(row)
          }
        }
        // {
        //   permission: ["quotation:product:edit"],
        //   label: "产品报价",
        //   function({ row }) {
        //     router.push({
        //       path: "productQuotate",
        //       query: { code: row.finishedProductCode },
        //     });
        //   },
        // },
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationMaterials'
  }
)
</script>
<style scoped lang="scss">
.el-input {
  width: 200px;
  margin-right: 10px;
}
.btn {
  cursor: pointer;
  color: #165dff;
  margin-right: 8px;
}
.el-tag {
  cursor: pointer;
}
.expan {
  cursor: pointer;
  font-size: 1.25rem;
  line-height: 1.75rem;
  color: #165dff;
  float: right;
}
.el-tag {
  margin-right: 5px;
}
.detail {
  cursor: pointer;
}
.el-main {
  padding: 0;
  padding-left: 10px;
}
.app-container {
  padding: 0;
}
</style>

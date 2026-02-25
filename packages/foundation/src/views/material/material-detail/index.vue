<template>
  <div>
    <el-row justify="center">
      <el-col :span="18" v-if="!loading">
        <div class="append-header">
          <router-link
            :to="{ name: ROUTE_NAME_ENUM.MATERIAL_ROUTE }"
            style="display: flex"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>材质详情</h2>
          </router-link>
        </div>
        <el-form
          :label-width="70"
          :rules="rules"
          :model="form"
          label-position="right"
        >
          <el-row justify="space-between">
            <el-col :span="10">
              <el-form-item label="编码" prop="originMaterialSpuCode">
                <el-input
                  :value="form.originMaterialSpuCode"
                  placeholder="输入名称后自动填充"
                  readonly
                  disabled
                />
              </el-form-item>
              <el-form-item label="分类" prop="materialCateCode">
                <el-select
                  v-model="form.materialCateCode"
                  disabled
                  style="width: 100%"
                  placeholder="选择分类"
                >
                  <el-option
                    v-for="cate in categories"
                    :key="cate.cateMaterialCode"
                    :label="cate.cateName"
                    :value="cate.cateMaterialCode"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="排序" prop="sortNo">
                <el-input v-model="form.sortNo" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="名称" prop="materialSpuName">
                <el-input v-model="form.materialSpuName" disabled />
              </el-form-item>
              <el-form-item label="单位" prop="materialSpuUnit">
                <el-select
                  v-model="form.materialSpuUnit"
                  disabled
                  style="width: 100%"
                  placeholder="选择单位"
                >
                  <el-option
                    v-for="unit in units"
                    :key="unit.globalKey"
                    :label="unit.globalValue"
                    :value="unit.globalKey"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="状态" prop="curStatus">
                <el-radio-group v-model="form.curStatus" disabled>
                  <el-radio :label="0" size="large"> 启用 </el-radio>
                  <el-radio :label="-1" size="large"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
          <div class="attribute-type-container">
            <el-row justify="center">
              <el-col :span="24">
                <el-form-item label="SKU" prop="sku">
                  <div class="table-wrapper" style="margin-top: 30px">
                    <el-table
                      :data="tableData"
                      row-key="originMaterialSkuCode"
                      border
                      style="width: 100%"
                    >
                      <el-table-column
                        type="selection"
                        reserve-selection
                        width="40"
                      />
                      <el-table-column
                        prop="originMaterialSkuCode"
                        label="编码"
                      >
                        <template #default="{ row }">
                          <div>
                            {{ row.originMaterialSkuCode }}
                          </div>
                        </template>
                      </el-table-column>
                      <el-table-column prop="materialSkuName" label="名称">
                        <template #default="{ row }">
                          <div>
                            {{ row.materialSkuName }}
                          </div>
                        </template>
                      </el-table-column>
                      <el-table-column
                        v-for="(item, index) in selection1"
                        :key="index"
                        :prop="item.attrCode"
                      >
                        <template #header>
                          {{ item.label }}
                        </template>
                      </el-table-column>
                      <el-table-column width="266" label="可替代材料">
                        <template #default="{ row }">
                          <el-tag
                            v-for="item in row.standbyList"
                            :key="item.standbySkuCode"
                            style="margin-right: 6px; margin-top: 5px"
                            class="mx-1"
                          >
                            {{ item.standbySkuCode }}
                          </el-tag>
                        </template>
                      </el-table-column>
                      <el-table-column prop="sortNo" label="排序" />
                    </el-table>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <logItem v-if="!loading" :code="form.originMaterialSpuCode" />
        </el-form>
      </el-col>
      <el-col :span="18" v-else>
        <el-skeleton :rows="17" animated />
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { GlobalAPI, MaterialAPI } from '@/api/system'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
import { ElMessage } from 'element-plus'
import logItem from '@/components/Log'

const route = useRoute()
const router = useRouter()
const categories = ref([])
const selection1 = ref([])
const tableData = ref([])
const units = ref([])
const typeOptions = ref([])
const form = reactive({
  curStatus: '',
  isDel: '',
  materialCateCode: '',
  materialSpuName: '',
  materialSpuUnit: '',
  originMaterialSpuCode: '',
  attrValueDefault: {
    multi: [],
    single: {}
  },
  attrValueType: '',
  remark: '',
  sortNo: '',
  attrCateCode: route.params.attrCateCode || '',
  productBasicAttributeLimits: []
})
const rules = reactive({
  originMaterialSpuCode: [
    {
      message: '缺少属性编码',
      trigger: 'blur'
    }
  ],
  materialCateCode: [
    {
      required: true,
      message: '缺少属性分类',
      trigger: 'change'
    }
  ],
  sortNo: [
    {
      required: true,
      message: '缺少属性排序',
      trigger: 'blur'
    }
  ],
  curStatus: [
    {
      required: true,
      message: '缺少属性状态',
      trigger: 'change'
    }
  ],
  materialSpuName: [
    {
      required: true,
      message: '缺少属性名称',
      trigger: 'blur'
    }
  ],
  materialSpuUnit: [
    {
      required: true,
      message: '缺少属性单位',
      trigger: 'change'
    }
  ]
})
const loading = ref(true)
async function init() {
  if (!route.query.originMaterialSpuCode) {
    ElMessage.error('无属性编码参数')
    router.push({ name: ROUTE_NAME_ENUM.MATERIAL_ROUTE })
  }
  const res = await MaterialAPI.getMaterialCategory()
  const unitRes = await GlobalAPI.getConfig(2)
  const typeRes = await GlobalAPI.getConfig(1)
  categories.value = res.data
  units.value = unitRes.data
  const { data: originMaterialSpuCode } = await MaterialAPI.getMaterialDetails({
    code: route.query.originMaterialSpuCode
  })
  categories.value = res.data
  units.value = unitRes.config
  typeOptions.value = typeRes.config

  originMaterialSpuCode.productOriginMaterialSkuVoList.forEach((item) => {
    item.productOriginMaterialSkuAttrValues.forEach((item1) => {
      const temp = {}
      temp.attrCode = item1.attrValueDevelop
      temp[item1.attributeCode] = item1.attrValueDisplay
      item[item1.attributeCode] = item1.attrValueDisplay
    })
  })
  originMaterialSpuCode.productOriginMaterialSkuVoList[0].productOriginMaterialSkuAttrValues.forEach(
    (item) => {
      const temp = {}
      temp.attrCode = item.attributeCode
      temp.label = item.attrName
      selection1.value.push(temp)
    }
  )
  Object.assign(form, originMaterialSpuCode)
  tableData.value = originMaterialSpuCode.productOriginMaterialSkuVoList

  loading.value = false
}

const defaultValue = computed(() => {
  const values = form.attrValueDefault.split(',')
  const ret = []
  for (const item of values) {
    const target = form.productBasicAttributeLimits.find(
      (i) => i.attrLimitDevelopValue === item
    )
    if (target) ret.push(target)
  }
  return ret
})

onMounted(() => {
  init()
})
</script>

<style lang="scss" scoped>
.append-container {
  padding: 10px 20px;
}
.append-header {
  display: flex;
  align-items: center;
  .el-icon {
    font-size: 1.3rem;
    margin-right: 8px;
    cursor: pointer;
  }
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
.row-operations {
  > * {
    margin-right: 8px;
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

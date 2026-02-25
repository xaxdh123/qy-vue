<template>
  <div>
    <el-row justify="center">
      <el-col :span="18" v-if="!loading">
        <div class="append-header">
          <router-link
            :to="{ name: ROUTE_NAME_ENUM.ATTR_TEMPLATE_ROUTE }"
            style="display: flex"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>属性模板值详情</h2>
          </router-link>
        </div>
        <el-form :label-width="70" label-position="right">
          <el-row justify="space-between">
            <el-col :span="10">
              <el-form-item label="名称">
                <el-input v-model="form.limitModelName" readonly disabled />
              </el-form-item>
              <el-form-item label="分类" prop="limitModelCate">
                <el-select
                  v-model="form.limitModelCate"
                  disabled
                  style="width: 100%"
                  placeholder="选择分类"
                >
                  <el-option
                    v-for="cate in categories"
                    :key="cate.limitModelCateCode"
                    :label="cate.limitModelCateName"
                    :value="cate.limitModelCateCode"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="值类型">
                <el-select
                  v-model="form.limitModelType"
                  disabled
                  style="width: 100%"
                  placeholder="选择类型"
                >
                  <el-option
                    v-for="type in typeOptions"
                    :key="type.globalKey"
                    :label="type.globalValue"
                    :value="type.globalKey"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="状态">
                <el-radio-group v-model="form.curStatus" disabled>
                  <el-radio :label="0" size="large"> 启用 </el-radio>
                  <el-radio :label="-1" size="large"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="编码">
                <el-input
                  :value="form.limitModelCode"
                  placeholder=""
                  disabled
                  readonly
                />
              </el-form-item>
              <el-form-item label="排序">
                <el-input v-model="form.sortNo" readonly disabled />
              </el-form-item>
              <el-form-item label="默认值">
                <el-input
                  v-if="form.attrIsMulti < 1"
                  v-model="form.limitModelDefault"
                  readonly
                  disabled
                />
                <div v-else class="multi-default">
                  <el-tag
                    v-for="value in defaultValue"
                    :key="value.attrLimitDevelopValue"
                  >
                    {{ value.attrLimitDisplayValue }}
                  </el-tag>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
          <div class="attribute-type-container">
            <el-row justify="space-between" />
            <el-row justify="center">
              <el-col :span="24">
                <el-form-item label="内容">
                  <div
                    v-if="!tableContentKeys.includes(form.limitModelType)"
                    style="min-height: 250px"
                  >
                    <span>无</span>
                  </div>
                  <div v-else style="width: 100%">
                    <div class="table-wrapper">
                      <el-table
                        :data="tableData"
                        border
                        style="width: 100%"
                      >
                        <el-table-column
                          prop="attrLimitDisplayValue"
                          label="显示值"
                        />
                        <el-table-column
                          prop="attrLimitDevelopValue"
                          label="出参值"
                        />
                        <el-table-column prop="sortNo" label="排序" />
                      </el-table>
                    </div>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </el-form>
        <logItem v-if="!loading" :code="form.limitModelCode" />
      </el-col>
      <el-col v-else :span="18">
        <el-skeleton :rows="17" animated />
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { GlobalAPI, BasicModel } from '@/api/system'
import { ROUTE_NAME_ENUM, KEY_TYPE_ENUM } from '@/utils/enum'
import { ElMessage } from 'element-plus'
import logItem from '@/components/Log'

const route = useRoute()
const router = useRouter()
const categories = ref([])
const tableData = ref([])
const units = ref([])
const typeOptions = ref([])
const tableContentKeys = ref([
  KEY_TYPE_ENUM.SINGLE_LIST,
  KEY_TYPE_ENUM.FROM_ATTRS,
  KEY_TYPE_ENUM.FROM_MK,
  KEY_TYPE_ENUM.FROM_PRODUCT,
  KEY_TYPE_ENUM.FROM_CRAFT
])
const form = reactive({
  attrName: '',
  limitModelCode: '',
  attrUnit: '',
  attrIsMulti: 0,
  attrValueDefault: '',
  attrValueType: '',
  remark: '',
  sortNo: 1,
  curStatus: 0,
  attrCateCode: route.query.attrCateCode || '',
  productBasicAttributeLimits: []
})

const loading = ref(false)
async function init() {
  loading.value = true
  if (!route.query.limitModelCode) {
    ElMessage.error('无属性编码参数')
    router.push({ name: ROUTE_NAME_ENUM.ATTR_TEMPLATE_ROUTE })
  }
  const res = await BasicModel.getModelCategory()
  const unitRes = await GlobalAPI.getConfig(2)
  const typeRes = await GlobalAPI.getConfig(1)
  const { data: attributeDetail } = await BasicModel.getModelDetails({
    code: route.query.limitModelCode
  })
  categories.value = res.data
  units.value = unitRes.data
  typeOptions.value = typeRes.data
  Object.assign(form, attributeDetail)
  tableData.value = attributeDetail.modelLimit
  loading.value = false
}

const defaultValue = computed(() => {
  const values = form.limitModelDefault.split(',')
  const ret = []
  for (const item of values) {
    const target = form.modelLimit?.find(
      (i) => i.attrLimitDevelopValue === item
    )
    if (target) ret.push(target)
  }
  return ret
})

init()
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

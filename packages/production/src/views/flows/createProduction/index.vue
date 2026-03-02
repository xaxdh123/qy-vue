<template>
  <div v-loading="loading">
    <div class="flex items-center justify-between mb-4">
      <h2>创建生产信息</h2>
      <div>
        <span>记到到文件数量：{{ fileCount }}</span>
      </div>
    </div>
    
    <el-form ref="formRef" :model="form" label-width="100px" class="mb-5">
      <el-form-item label="货品分类" required>
        <el-select v-model="form.productCategory" placeholder="请选择货品分类" class="w-48">
          <el-option label="平张纸质不干胶" value="平张纸质不干胶" />
        </el-select>
      </el-form-item>
      
      <el-form-item label="生产工单号" required>
        <el-input v-model="form.productionOrderNo" placeholder="请输入生产工单号" />
      </el-form-item>
      
      <el-form-item label="生产工单名称" required>
        <el-input 
          v-model="form.productionOrderName" 
          placeholder="请输入生产工单名称"
        />
      </el-form-item>
      
      <el-form-item label="生产工序" required>
        <el-select v-model="form.productionProcess" placeholder="请选择生产工序" class="w-48">
          <el-option label="拼版切割加工工序" value="拼版切割加工工序" />
        </el-select>
      </el-form-item>
      
      <el-form-item label="文件类名称" required>
        <el-select v-model="form.fileClassName" placeholder="请选择文件类名称" class="w-60">
          <el-option label="四开机UV" value="四开机UV" />
        </el-select>
        <el-button type="primary" class="ml-2" @click="getFileInfo">获取大版信息</el-button>
      </el-form-item>
      
      <el-form-item label="生产数量" required>
        <el-input-number v-model="form.productionQuantity" :min="1" />
      </el-form-item>
      
      <el-form-item label="转换数量" required>
        <el-input-number v-model="form.convertQuantity" :min="1" />
      </el-form-item>
      
      <el-form-item label="加急程度">
        <el-select v-model="form.urgencyLevel" placeholder="请选择加急程度" class="w-48">
          <el-option label="加急" value="加急" />
        </el-select>
      </el-form-item>
      
      <div class="flex flex-wrap gap-3 mb-3">
        <el-checkbox v-model="form.processList.publish">出版</el-checkbox>
        <el-checkbox v-model="form.processList.singlePrint">单面印刷</el-checkbox>
        <el-checkbox v-model="form.processList.singleVarnish">单面覆亮膜</el-checkbox>
        <el-checkbox v-model="form.processList.cut">裁切</el-checkbox>
        <el-checkbox v-model="form.processList.dieCut">模切</el-checkbox>
        <el-checkbox v-model="form.processList.singleMatte">单面覆哑膜</el-checkbox>
        <el-checkbox v-model="form.processList.doubleMatte">双面覆哑膜</el-checkbox>
        <el-checkbox v-model="form.processList.doubleBrightFilm">双面覆亮膜</el-checkbox>
        <el-checkbox v-model="form.processList.doublePrint">双面印刷</el-checkbox>
        <el-checkbox v-model="form.processList.singleSnowFilm">单面覆雪花膜</el-checkbox>
        <el-checkbox v-model="form.processList.dotting">点点胶</el-checkbox>
        <el-checkbox v-model="form.processList.symmetry">对称</el-checkbox>
        <el-checkbox v-model="form.processList.reaction">反应</el-checkbox>
        <el-checkbox v-model="form.processList.auxiliary">辅助</el-checkbox>
        <el-checkbox v-model="form.processList.localUV">局部UV</el-checkbox>
        <el-checkbox v-model="form.processList.liquid">液压</el-checkbox>
        <el-checkbox v-model="form.processList.alcohol">酒精</el-checkbox>
        <el-checkbox v-model="form.processList.oilFilter">过滤油</el-checkbox>
        <el-checkbox v-model="form.processList.plasticFilter">过滤塑油</el-checkbox>
      </div>
      
      <el-form-item label="后道备注">
        <el-input 
          v-model="form.postRemark" 
          type="textarea" 
          placeholder="请输入后道备注" 
          rows="3"
        />
      </el-form-item>
    </el-form>
    
    <div class="material-section mb-5">
      <div class="flex items-center justify-between mb-3">
        <h3>生产材料</h3>
        <div>
          <el-button type="primary" @click="selectMaterial">选择原材料</el-button>
          <el-button @click="removeMaterial">移除</el-button>
        </div>
      </div>
      
      <el-table
        ref="materialTableRef"
        :data="materials"
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="50" />
        <el-table-column label="#" type="index" width="50" />
        <el-table-column label="货品SPU编码" prop="materialCode" width="150" />
        <el-table-column label="货品名称" prop="materialName" width="150" />
        <el-table-column label="货品SKU编码" prop="skuCode" width="150" />
        <el-table-column label="规格名称" prop="specName" width="150" />
        <el-table-column label="定制属性" prop="customAttr" width="150" />
        <el-table-column label="数量" prop="quantity" width="100" >
          <template #default="{ row }">
            <el-input-number v-model="row.quantity" :min="1" size="small" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <div class="flex gap-2">
              <el-button type="danger" size="small" text @click="removeSingleMaterial(row)">
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    
    <div class="flex justify-center gap-4 mt-8">
      <el-button @click="cancel">取 消</el-button>
      <el-button type="primary" @click="saveAndCreate">保存并创建</el-button>
    </div>
    
    <!-- 材料选择对话框 -->
    <el-dialog
      v-model="materialDialogVisible"
      title="选择材料"
      width="800px"
      destroy-on-close
    >
      <!-- <MaterialSelector @select="handleMaterialSelected" /> -->
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
// import MaterialSelector from '@/components/MaterialSelector/index.vue'

// 路由
const router = useRouter()

// 加载状态
const loading = ref(false)
const fileCount = ref(6)
const materialDialogVisible = ref(false)
const materialTableRef = ref()
const selectedMaterials = ref([])

// 表单数据
const formRef = ref()
const form = reactive({
  productCategory: '平张纸质不干胶',
  productionOrderNo: '',
  productionOrderName: '',
  productionProcess: '拼版切割加工工序',
  fileClassName: '四开机UV',
  productionQuantity: 5001000,
  convertQuantity: 5000,
  urgencyLevel: '加急',
  processList: {
    publish: true,
    singlePrint: true,
    singleVarnish: false,
    cut: false,
    dieCut: false,
    singleMatte: false,
    doubleMatte: false,
    doubleBrightFilm: false,
    doublePrint: false,
    singleSnowFilm: false,
    dotting: false,
    symmetry: false,
    reaction: false,
    auxiliary: false,
    localUV: false,
    liquid: false,
    alcohol: false,
    oilFilter: false,
    plasticFilter: false
  },
  postRemark: ''
})

// 材料列表
const materials = ref([
  {
    materialCode: '铜版纸不干胶',
    materialName: '铜版纸不干胶',
    skuCode: '铜版纸不干胶',
    specName: '',
    customAttr: '',
    quantity: 5001000
  }
])

// 方法
function getFileInfo() {
  ElMessage.success('获取大版信息成功')
}

function selectMaterial() {
  materialDialogVisible.value = true
}

function handleMaterialSelected(material) {
  materials.value.push({
    ...material,
    quantity: 1
  })
  materialDialogVisible.value = false
}

function handleSelectionChange(selection) {
  selectedMaterials.value = selection
}

function removeMaterial() {
  if (selectedMaterials.value.length === 0) {
    ElMessage.warning('请先选择要移除的材料')
    return
  }
  
  const selectedIds = selectedMaterials.value.map(item => item.materialCode)
  materials.value = materials.value.filter(item => !selectedIds.includes(item.materialCode))
  selectedMaterials.value = []
}

function removeSingleMaterial(row) {
  const index = materials.value.findIndex(item => item.materialCode === row.materialCode)
  if (index !== -1) {
    materials.value.splice(index, 1)
  }
}

function cancel() {
  router.back()
}

function saveAndCreate() {
  if (!form.productionOrderNo || !form.productionOrderName) {
    ElMessage.warning('请填写必要信息')
    return
  }
  
  if (materials.value.length === 0) {
    ElMessage.warning('请添加至少一种材料')
    return
  }
  
  loading.value = true
  
  // 模拟API调用
  setTimeout(() => {
    loading.value = false
    ElMessage.success('生产信息创建成功')
    router.push('/production/list')
  }, 1000)
}

onMounted(() => {
  // 生成默认生产单号
  form.productionOrderNo = '20250425-2032'
  form.productionOrderName = '20250425-2032-PP合成纸不干胶-[模切覆膜]-510X240-安敬500张-扣转100张'
})
</script>

<style scoped>
.material-section {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 16px;
}
</style> 
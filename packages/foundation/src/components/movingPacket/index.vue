<template>
  <qy-dialog
    :model-value="props.open"
    :layout="false"
    width="320px"
    title="修改分组"
    destroy-on-close
    draggable
    @opened="init"
    @closed="handleClosed"
  >
    <div>
        <el-form inline>
          <el-form-item label="分类">
            <el-tree-select
              v-model="queryForm.category"
              class="w-full"
              :data="categories"
              clearable
              placeholder="请选择分类"
              check-strictly
              :render-after-expand="false"
            />
          </el-form-item>
        </el-form>
        <div style="text-align: center;">
          <el-button
            type="primary"
            style="width: 250px; margin-top: 10px;"
            @click="handleAddAttribute"
          >
            确定
          </el-button>
        </div>
    </div>
  </qy-dialog>
 
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { ref, reactive, computed } from 'vue'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'

// interface

const props = defineProps({
  open:{
    type:Boolean,
    default:false
  },
  /**
   * 获取分类api接口
   */
  getApi: {
    type: Function,
    default: () => { }
  },
  /**
   * 提交分组
   */
  saveApi:{
    type: Function,
    default: () => { }
  },
  /**
   * 分类的编码
   */
  prefix: {
    type: String,
    default: ''
  },
  /**
   * cateCode字段key
   */
  code: {
    type: String,
    default: ''
  },
  /**
   * cateName字段key
   */
  name: {
    type: String,
    default: 'cateName'
  },
  defaultCode:{
    type: Array,
    default: []
  }
})

const queryForm = reactive({
  page: 1,
  type: '',
  pageSize: 10,
  category: '',
  conditions: ''
})
const categories = ref([])

const emit = defineEmits(['close', 'successfulMove'])

function handleClosed () {
  emit('close')
}

async function handleAddAttribute(){
  if(queryForm.category === '') return ElMessage.warning('请选择分类')
  const body = {
    code:queryForm.category,
    codes:props.defaultCode
  }
  
  const res = await props.saveApi(body)
  if(res.code === 200){
    ElMessage.success('移动分组成功')
    emit('successfulMove')
    emit('close')
  }
}

async function init () {
  // 获取分类
  const res = await props.getApi()
  const tree = arrayToTree(res.data,props.code)
  addPropertyToTree(tree, props.name, props.code)
  categories.value = tree
  
}
</script>

<style lang="scss" scoped>
  .selected-attrs {
    display: flex;
    span {
      font-weight: bold;
    }
    div {
      margin-left: 10px;
    }
  }
  .controls {
    margin-top: 24px;
  }
  .pagination-wrapper {
    margin-bottom: 30px;
  }
  .tag-wrapper {
  > * {
    margin-right: 8px;
  }
}
</style>

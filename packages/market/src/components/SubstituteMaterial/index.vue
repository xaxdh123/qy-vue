<template>
  <el-dialog
    :model-value="props.open"
    width="80%"
    top="20px"
    :title="props.title"
    destroy-on-close
    draggable
    lock-scroll
    @opened="init"
    @closed="handleClosed"
  >
    <div>
      <el-form-item style="float: right">
        <el-button type="primary" @click="addAttributeDialog = true">
          新增材质
        </el-button>
      </el-form-item>
      <el-form label-width="80">
        <el-form-item label="已选材质">
          <div class="selected-attrs">
            <!-- 根据传进来的sku的数组对象渲染  里面数据有all和select的材质 -->
            <div v-if="showskuArr.length !== 0" class="tag-wrapper">
              <el-popover
                v-for="spu in showskuArr"
                :key="spu.originMaterialSpuCode"
                placement="top"
                title="已选择SKU"
                trigger="hover"
                popper-class="material-popper"
              >
                <div>
                  <el-tag
                    v-for="i in spu.selectSkus"
                    :key="i.originMaterialSkuCode"
                    size="large"
                    style="margin: 0 4px 2px 0"
                    closable
                    @close="handleTagClose(spu, i)"
                  >
                    {{ i.materialSkuName }}[{{ i.originMaterialSkuCode }}]
                  </el-tag>
                </div>
                <template #reference>
                  <el-badge
                    :value="`${spu.selectSkus.length}/${spu.allSkus.length}`"
                  >
                    <el-tag size="large">
                      {{ spu.materialSpuName }}
                    </el-tag>
                  </el-badge>
                </template>
              </el-popover>
            </div>
            <div v-else>无</div>
          </div>
        </el-form-item>
        <el-form-item label="分类">
          <el-tree-select
            v-model="queryForm.category"
            class="w-full"
            :data="categories"
            clearable
            placeholder="请选择分类"
            check-strictly
            :render-after-expand="false"
            @change="changeCatevalue"
          />
        </el-form-item>
        <el-form-item label="搜索">
          <el-input
            v-model="queryForm.conditions"
            @keydown.enter="handleConditionChange"
          />
        </el-form-item>
        <el-form-item>
          <div v-loading="loading" class="checkbox-wrapper">
            <div v-for="spu in tableData" :key="spu.originMaterialSpuCode">
              <el-checkbox
                v-model="spu.checkAll"
                :disabled="spu.disabled"
                :indeterminate="spu.isIndeterminate"
                @change="(check:any) => handleCheckAllChange(spu, check)"
              >
                {{ spu.materialSpuName }} - {{ spu.originMaterialSpuCode }}
              </el-checkbox>
              <el-checkbox-group
                v-model="spu.checked"
                style="margin-left: 20px"
              >
                <el-checkbox
                  v-for="sku in spu.allSkus"
                  :key="sku.originMaterialSkuCode"
                  :disabled="spu.disabled"
                  :label="sku.originMaterialSkuCode"
                  @change="(check:any) => handleCheckedSkuChange(spu, sku, check)"
                >
                  {{ sku.materialSkuName }} - {{ sku.originMaterialSkuCode }}
                </el-checkbox>
              </el-checkbox-group>
            </div>
          </div>
        </el-form-item>
        <el-form-item>
          <pagination
            v-show="total > 0"
            v-model:page="queryForm.page"
            v-model:limit="queryForm.pageSize"
            layout="total, prev, pager, next, jumper"
            :total="total"
            @pagination="handleConditionChange"
          />
        </el-form-item>
      </el-form>

      <div>
        <div style="text-align: center">
          <el-button
            type="primary"
            style="width: 250px; margin-top: 10px"
            @click="handleAddAttribute"
          >
            确定
          </el-button>
        </div>
      </div>
    </div>
  </el-dialog>
  <el-dialog
    v-model="addAttributeDialog"
    width="1400px"
    draggable
    destroy-on-close
    top="20px"
    append-to-body
  >
    <add-attribute
      ref="addAttributeRef"
      show-submit
      :onlyattr-key-type="queryForm.type"
      @on-submit="
        () => {
          addAttributeDialog = false
          materials()
        }
      "
    />
  </el-dialog>
</template>

<script setup lang="ts">
import { MaterialAPI } from '@/api/system'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import addAttribute from '@/views/material/component/append-material.vue'
import { ref, reactive, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
interface PropsType {
  /*s
  打开 */
  open?: boolean
  /* 标题 */
  title?: string
  /* 复显列表 */
  skuArr?: string[]
}

const props = withDefaults(defineProps<PropsType>(), {
  open: true,
  title: '',
  skuArr: () => []
})

const route = useRoute()
// tag上的展示数据
const selection: any = ref([])
const categories: any = ref([])
const tableData: any = ref([])
const addAttributeDialog = ref(false)
const addAttributeRef = ref(false)
const total = ref(0)
const loading = ref(false)
const queryForm = reactive({
  page: 1,
  pageSize: 5,
  category: [],
  conditions: '',
  type: ''
})
const copyedData = ref([])
const emit = defineEmits(['close', 'add-material'])
const showskuArr: any = ref([])
const displayBadge = computed(() => {
  return selection.value.filter((i: any) => i.checked.length)
})
watch(displayBadge, () => {
  copyedData.value = displayBadge.value
})

async function getCategories() {
  const res = await (MaterialAPI.getMaterialCategory as any)()
  const tree = arrayToTree(res.data, 'cateMaterialCode')
  addPropertyToTree(tree, 'cateName', 'cateMaterialCode')
  categories.value = tree
  return categories.value
}
async function changeCatevalue() {
  tableData.value = []

  const body = {
    ...queryForm,
    // category: queryForm.category.length === 0 ? [] : [queryForm.category]
    category: [queryForm.category]
  }
  
  const res = await (MaterialAPI.getMaterialPage as any)(body)
  total.value = res.data.total
  for (const item of res.data.records) {
    let target: any
    if (copyedData.value.length !== 0) {
      target = copyedData.value.find(
        (i: any) => i.originMaterialSpuCode === item.originMaterialSpuCode
      )
    } else {
      target = selection.value.find(
        (i: any) => i.originMaterialSpuCode === item.originMaterialSpuCode
      )
    }

    tableData.value.push(
      target
        ? {
            ...item,
            checked: target.checked,
            isIndeterminate: target.isIndeterminate,
            checkAll: target.checkAll
          }
        : item
    )
  }
}

function copy(obj: any) {
  const newobj: any = obj.constructor === Array ? [] : {}
  if (typeof obj !== 'object') {
    return
  }
  for (const i in obj) {
    newobj[i] = typeof obj[i] === 'object' ? copy(obj[i]) : obj[i]
  }

  return newobj
}

async function materials(pagination?: { page: any } | undefined) {
  // showskuArr添加checked属性和赋值  为table的checked做匹配
  showskuArr.value?.forEach((item: any) => {
    item.checked = []
    // eslint-disable-next-line array-callback-return
    item?.selectSkus.map((obj: any) => {
      item.checked.push(obj.originMaterialSkuCode)
    })
  })

  queryForm.page = pagination?.page || queryForm.page
  tableData.value = []
  console.log(queryForm.category)
  const body = {
    ...queryForm,
    // category:
    //   queryForm.category === null
    //     ? []
    //     : queryForm.category?.length === 0
    //     ? []
    //     : queryForm.category[queryForm.category.length - 1] === ''
    //     ? []
    //     : [queryForm.category[queryForm.category.length - 1]],
    category:queryForm.category.length 
        ? [queryForm.category]
        : [],
    conditions: queryForm.conditions.trim()
  }

  // 获取表格展示的数据
  const res = await (MaterialAPI.getMaterialPage as any)(body)

  tableData.value = res.data.records
  total.value = res.data.total

  processTableDataSelection()

  // 根据上方的数据checkbox进行表格回显

  // 判断材料自身数据 有 不能嵌套选择
  if (route.query.originMaterialSpuCode) {
    const { data: attributeDetail } = await (
      MaterialAPI.getMaterialDetails as any
    )({
      code: route.query.originMaterialSpuCode
    })
    // eslint-disable-next-line no-return-assign
    tableData.value.filter((i: any) =>
      i.originMaterialSpuCode === attributeDetail.originMaterialSpuCode
        ? (i.disabled = true)
        : (i.disabled = false)
    )
  }
  return res
}

async function handleConditionChange(data: any) {
  loading.value = true
  const temp = await materials()
  loading.value = false
}

// 基于上面tag和下面的tabele数据进行对比 给与table数据选中框
function tomain() {
  // eslint-disable-next-line array-callback-return
  showskuArr.value.map((item: any) => {
    if (item.selectSkus.length === item.allSkus.length) {
      const checkarr = item.selectSkus.map(
        (item: any) => item.originMaterialSkuCode
      )
      item.checked = checkarr
      // 匹配all checked
      // eslint-disable-next-line array-callback-return
      tableData.value.map((titem: any) => {
        if (
          titem.originMaterialSpuCode === item.originMaterialSpuCode &&
          item.selectSkus.length === item.allSkus.length
        ) {
          titem.checkAll = true
          titem.isIndeterminate = false
        }
      })
    }
    // 匹配后给他回显
    // eslint-disable-next-line array-callback-return
    tableData.value.map((titem: any) => {
      if (titem.originMaterialSpuCode === item.originMaterialSpuCode) {
        titem.checked = item?.checked
      }
    })
  })
}

// 总的checkbox选择框
async function handleCheckAllChange(spu: any, check: any): Promise<any> {
  // showskuArr添加checked属性和赋值  为table的checked做匹配
  if (check) {
    spu.checked = []

    const resul = showskuArr.value.find(
      (item: any) => item.originMaterialSpuCode === spu.originMaterialSpuCode
    )

    if (resul) {
      // console.log('resul')

      // eslint-disable-next-line array-callback-return
      const addsku = showskuArr.value.map((item: any) => {
        if (item.originMaterialSpuCode === spu.originMaterialSpuCode) {
          item.selectSkus = spu.selectSkus
        }
      })
      tomain()
    } else {
      showskuArr.value.push(spu)
      spu.selectSkus.forEach((item: any) => {
        spu.checked.push(item.originMaterialSkuCode)
      })
    }
  } else {
    spu.checked = []
    const result = showskuArr.value.filter(
      (item: any) => item.originMaterialSpuCode !== spu.originMaterialSpuCode
    )
    showskuArr.value = result
  }

  spu.checkAll = !!check
}
// 子的checkbox选择框
function handleCheckedSkuChange(spu: any, sku: any, check: any) {
  const originMaterialSkuCode = spu.originMaterialSpuCode
  // 判断点击勾选状态  如果是沟  进行插入并且判断是否已经存在过父节点数据  如果存在直接push sku   如果不存在需要条件一个新的数据
  const resul = showskuArr.value.find(
    (item: any) => item.originMaterialSpuCode === spu.originMaterialSpuCode
  )
  // console.log(resul)

  if (check) {
    if (resul) {
      // eslint-disable-next-line array-callback-return
      showskuArr.value.map((item: any) => {
        if (item.originMaterialSpuCode === sku.materialSpuCode) {
          item.selectSkus.push(sku)
        }
      })
    } else {
      showskuArr.value.push({ ...spu, selectSkus: [sku] })
    }
  } else {
    if (resul) {
      // eslint-disable-next-line array-callback-return
      showskuArr.value.map((item: any) => {
        item.selectSkus = item.selectSkus.filter(
          (skuitem: any) =>
            skuitem.originMaterialSkuCode !== sku.originMaterialSkuCode
        )
      })
    }
    if (spu.checked.length === 0) {
      showskuArr.value = showskuArr.value.filter(
        (item: any) => item.originMaterialSpuCode !== originMaterialSkuCode
      )
    }
  }

  // 根据点击的数据 进行表格的勾选状态  分别有全选数据 和个别数据
  // eslint-disable-next-line array-callback-return
  tableData.value.map((titem: any) => {
    if (
      titem.originMaterialSpuCode === spu.originMaterialSpuCode &&
      titem.checked.length !== titem.selectSkus &&
      titem.checked.length !== 0
    ) {
      titem.isIndeterminate = true
    }
    if (
      titem.originMaterialSpuCode === spu.originMaterialSpuCode &&
      titem.checked.length === titem.selectSkus.length &&
      titem.checked.length !== 0
    ) {
      titem.isIndeterminate = false
      titem.checkAll = true
    }
    if (titem.checked.length === 0) {
      titem.checkAll = false
      titem.isIndeterminate = false
    }
  })
}

function handleClosed() {
  emit('close')
}

async function handleTagClose(spu: any, sku: any) {
  sku.selectSkus = spu.selectSkus.filter(
    (i: any) => i.originMaterialSkuCode !== sku.originMaterialSkuCode
  )

  showskuArr.value.forEach((element: any, index: any) => {
    if (element.originMaterialSpuCode === spu.originMaterialSpuCode) {
      // 点击tag的删除事件后  用传入的sku的materialSpuCode去查找  然后赋值

      const temp = element.selectSkus.filter(
        (item: any) => item.originMaterialSkuCode !== sku.originMaterialSkuCode
      )
      element.selectSkus = temp
    }
    // 点击tag的删除事件后  用传入的spu的originMaterialSpuCode  然后赋值
    if (element.selectSkus.length === 0) {
      const temp = showskuArr.value.filter(
        (item: any) => item.originMaterialSpuCode !== spu.originMaterialSpuCode
      )
      showskuArr.value = temp
    }
  })

  processTableDataSelection()
}

function processTableDataSelection() {
  tableData.value.forEach((item: any) => {
    // 需要个别点亮的回显
    item.checked = []
    // eslint-disable-next-line array-callback-return
    showskuArr.value?.map((selection: any) => {
      if (selection.originMaterialSpuCode === item.originMaterialSpuCode) {
        if (selection.checked.length === 0) {
          const arr = item.selectSkus.map(
            (sitem: any) => sitem.originMaterialSkuCode
          )
          item.checked = arr
        } else {
          item.checked = selection.checked
        }
      }
    })

    // 判断它的选择数据和总数据的长度不一样 则给isIndeterminate为true
    if (
      item.checked.length !== 0 &&
      item.selectSkus.length !== item.checked.length
    ) {
      item.checkAll = false
      item.isIndeterminate = true
    } else {
      item.isIndeterminate = false
    }
    if (
      item.checked.length !== 0 &&
      item.checked.length < item.allSkus.length
    ) {
      item.checkAll = false
      item.isIndeterminate = true
    } else {
      item.checkAll = false
      item.isIndeterminate = false
    }

    // 判断它的选择数据和总数据的长度一样 则给cheall为true
    if (
      item.checked.length === item.selectSkus.length &&
      item.checked.length !== 0
    ) {
      item.checkAll = true
    } else {
      item.checkAll = false
    }
  })
}

function handleAddAttribute() {
  emit('add-material', showskuArr.value)
}

async function init() {
  showskuArr.value = copy(props.skuArr)
  await getCategories()
  await (handleConditionChange as any)()
}
</script>

<style lang="scss" scoped>
.controls {
  margin-top: 24px;
}
.pagination-wrapper {
  margin-bottom: 30px;
}
.tag-wrapper {
  > * {
    margin-right: 28px;
  }
}
.checkbox-wrapper {
  min-height: 100px;
  width: 100%;
}
// 内容超出显示省略符
:deep(.el-checkbox .el-checkbox__label) {
  max-width: 430px;
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
</style>
<style>
.material-popper {
  width: unset !important;
  max-width: 500px;
}
</style>

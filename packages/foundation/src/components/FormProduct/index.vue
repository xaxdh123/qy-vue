<template>
  <append-dialog
    append
    :open="props.open"
    width="1400px"
    top="20px"
    title="选择产品"
    :selected="defaultSelection"
    :category="ProductAPI.getProductCategory"
    :selection=" props.single ? 'single' : 'multi'"
    :category-formatter="['cateName', 'cateProductCode']"
    :type-selection-props="{
      disabled: !!props.attrKeyType
    }"
    :query-params="{
      type: props.attrKeyType ? props.attrKeyType : ''
    }"
    :type="
      configs.map((i) => ({
        value: i.globalKey,
        label: i.globalValue
      }))
    "
    :query="ProductAPI.getProductPage"
    :table-props="{
      height: '500'
    }"
    tag-name="finishedProductName"
    main-key="finishedProductCode"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
      <el-table-column
        prop="finishedProductCode"
        label="编码"
        width="150"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <router-link
            class="text-blue-600 underline"
            :to="getCodePath(row.finishedProductCode, true)"
            target="_blank"
          >
            {{ row.finishedProductCode }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column
        prop="finishedProductName"
        label="名称"
        width="180"
        show-overflow-tooltip
      />
      <el-table-column
        prop="attrValueType"
        label="类型"
        width="90"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <span>
            {{ mapping[row.productTypeCode] }}
          </span>
        </template>
      </el-table-column>
      <el-table-column
        prop="finishedProductName"
        label="专有属性"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <div>
            <el-tag
              v-for="attr in row.proprietaryAttrList"
              :key="attr.productAttrType"
              class="ml-1"
            >
              {{ attr.productAttrName }}
            </el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="finishedProductName" label="材质属性">
        <template #default="{ row }">
          <div>
            <el-tag
              v-for="attr in row.materialAttrList"
              :key="attr.productAttrType"
              class="ml-1"
            >
              {{ attr.productAttrName }}
            </el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="finishedProductName" label="工艺属性">
        <template #default="{ row }">
          <div>
            <el-tag
              v-for="attr in row.craftAttrRelList"
              :key="attr.productAttrType"
              class="ml-1"
            >
              {{ attr.productAttrName }}
            </el-tag>
          </div>
        </template>
      </el-table-column>
    </template>
    <template #dialog="{ state, form, getData }">
      <qy-dialog
        :model-value="state.dialogOpen"
        :layout="false"
        title="新增产品"
        width="1400px"
        draggable
        destroy-on-close
        append-to-body
        top="20px"
        @close="state.dialogOpen = false"
      >
        <add-product
          show-submit
          :onlyattr-key-type="form.type"
          @on-submit="
            () => {
              state.dialogOpen = false
              getData()
            }
          "
        />
      </qy-dialog>
    </template>
  </append-dialog>
</template>

<script setup name="" lang="ts">
import { ProductAPI } from '@api/index'
import { useConfig } from '@/hooks'
import { getCodePath } from '@/utils'
import appendDialog from '@qiyin/components/Dialog/index.vue'
import addProduct from '@/views/product/component/index.vue'
import { ref } from 'vue'
import { usePaginationSelect } from '@qiyin/hooks'

// interface

type PropsType = {
  /**
   * 是否打开
   */
  open: boolean
  /**
   * 限定属性类型
   */
  attrKeyType?: string
  /**
   * 标题
   */
  title?: string
  /**
   * 已选中的
   */
  defaultCodes?: string[]
  /**
   * 判断是不是必选工艺
   */
  single?: boolean
  /**
   * 不可选的属性列
   */
  selectable?: () => boolean
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  attrKeyType: '',
  defaultCodes: () => [],
  single: false,
  selectable: () => true
})
console.log(props.attrKeyType);

const tableRef: any = ref(null)
console.log(props.defaultCodes,77);

const { selection, defaultSelection, setDefaultSelect } =
  usePaginationSelect({
    service: ProductAPI.getProductDetails,
    defaultCodes: props.defaultCodes
  })

const { mapping, getConfig, configs } = useConfig(7)
getConfig()
setDefaultSelect()

const emit = defineEmits(['close', 'add-attribute'])

function handleSubmit(state) {
  emit('add-attribute', state.selection)
}
</script>

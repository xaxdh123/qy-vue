<template>
  <append-dialog
    append
    :open="props.open"
    width="80vw"
    top="20px"
    title="选择大版"
    selection="single"
    search-key="flowTypesettingNo"
    :query="TypesettingNewAPI.typesettingList"
    :table-props="{
      height: '530'
    }"
    tag-name="typesetNo"
    main-key="typesetNo"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
      <el-table-column prop="typesetNo" label="大版版号" />
      <el-table-column
        prop="createTime"
        label="创建时间"
        :formatter="timeFormat"
      />
      <el-table-column prop="machineTypeName" label="纸张类型">
      </el-table-column>
      <el-table-column prop="length" label="长" />
      <el-table-column prop="width" label="宽"> </el-table-column>
      <el-table-column prop="count" label="订单数量"> </el-table-column>
      <el-table-column prop="total" label="生产数量"> </el-table-column>
      <el-table-column prop="supply" label="供应商"> </el-table-column>
      <el-table-column prop="warehouseInfo" label="大版仓储信息">
      </el-table-column>
      <el-table-column prop="widgetCount" label="部件"> </el-table-column>
      <el-table-column prop="supply" label="文件列表">
        <template #default="{ row }">
          <div v-for="i in row.typesettingNewFileList">
            <el-popover trigger="hover" placement="right" width="400px">
              <template #reference>
                <el-image
                  style="height: 30px; width:60px; margin-left:8px"
                  :src="i.thumbBase64"
                >
                  <template #error>
                    <el-icon
                      class="px-4"
                      style="
                        display: flex;
                        justify-content: center;
                        align-items: center;
                      "
                    >
                      <Picture />
                    </el-icon>
                  </template>
                </el-image>
              </template>
              <el-image style="width: 300px" :src="i.thumbBase64"></el-image>
            </el-popover>
          </div>
        </template>
      </el-table-column>
    </template>
  </append-dialog>
</template>

<script setup name="" lang="ts">
import { TypesettingNewAPI } from '@api/index'
import { useConfig } from '@/hooks'
import appendDialog from '@qiyin/components/Dialog/index.vue'
import { ref } from 'vue'
import { usePaginationSelect } from '@qiyin/hooks'
import { timeFormat } from '@qiyin/utils'
import { Picture } from '@element-plus/icons-vue'
// interface

type PropsType = {
  /**
   * 是否打开
   */
  open: boolean
  /**
   * 判断是不是必选工艺
   */
  single?: boolean
  /**
   * 已选中的
   */
  defaultCodes?: string[]
  /**
   * 限定属性类型
   */
  attrKeyType?: string
}
const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  single: false,
  defaultCodes: () => [],
  attrKeyType: ''
})

const addAttributeRef = ref(false)

const emit = defineEmits(['close', 'add'])

function handleSubmit(state) {
  emit('add', state.selection)
}
</script>

<template>
  <el-dialog
    :model-value="props.open"
    width="1200px"
    title="新增展开方式"
    draggable
    @closed="handleClosed"
    align-center
    append-to-body
    z-index="2000"
  >
    <div class="flex mb-2 items-center flex-wrap">
      <div class="flex flex-wrap gap-1 items-center">
        <span class="font-bold">已选择</span>
        <el-tag
          v-for="s in selection"
          :key="s.expansionCode"
          closable
          @close="handleCloseTag(s)"
        >
          {{ s.expansionName }}
        </el-tag>
      </div>
    </div>
    <!-- <div style="display: flex">
      <el-alert
        title="请点击选择要添加的展开方式"
        type="info"
        :closable="false"
        show-icon
      />
      <el-button
        type="primary"
        @click="dialogVisible = true"
        style="margin-left: 10px; height: 40px"
        >新增</el-button
      >
    </div> -->

    <!-- <el-tabs v-model="activeName" stretch>
      <el-tab-pane label="选择展开方式" name="select">
        <SelectCom
          ref="selectWidgetRef"
          :defaultCodes="props.defaultCodes"
          @add-expansion="handleAddWidget"
          :selectAdd="selectAdd"
        />
      </el-tab-pane>
      <el-tab-pane label="复制展开方式" name="copy" lazy>
        <copyCom
          ref="addWidgetRef"
          :defaultCodes="props.defaultCodes"
          @add-expansion="handleAddWidget"
          @copy="handleCopy"
          :productName="productName"
        />
      </el-tab-pane>
    </el-tabs> -->
    <copyCom
      ref="addWidgetRef"
      :defaultCodes="props.defaultCodes"
      @add-expansion="handleAddWidget"
      @copy="handleCopy"
      :productName="productName"
    />
    <SelectCom
      ref="selectWidgetRef"
      :defaultCodes="props.defaultCodes"
      @add-expansion="handleAddWidget"
      :selectAdd="selectAdd"
    />
    <div class="flex justify-center w-full mt-2">
      <el-button type="primary" class="w-[250px]" @click="submit">
        确定
      </el-button>
    </div>
  </el-dialog>
  <el-dialog
    v-if="dialogVisible"
    v-model="dialogVisible"
    width="1000px"
    top="20px"
    title="新建展开方式"
    destroy-on-close
    append-to-body
    align-center
    z-index="2000"
  >
    <AddExpansionMode
      ref="appendExpangetRef"
      :embed-code="selectRow?.expansionCode"
      :productName="productName"
      @close="
        (val) => {
          dialogVisible = false
          selectAdd = val
        }
      "
    >
    </AddExpansionMode>
  </el-dialog>
</template>
<script setup>
import { defineProps, ref, defineEmits, watch } from 'vue'
import SelectCom from './SelectCom.vue'
import copyCom from './copyCom.vue'
import AddExpansionMode from '@/components/AddExpansionMode/index.vue'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  defaultCodes: {
    type: Array,
    default: []
  },
  productName: {
    type: String,
    default: null
  }
})
const emit = defineEmits()
const activeName = ref('select')
const dialogVisible = ref(false)
const selectRow = ref()
const selectAdd = ref()
const selection = ref([])
const selectWidgetRef = ref()
const addWidgetRef = ref()
const handleClosed = () => {
  emit('close')
}
const handleAddWidget = (val) => {
  selection.value = val
}
const handleCloseTag = (tagItem) => {
  // 2. 同步更新 SelectCom 子组件
  if (selectWidgetRef.value) {
    selectWidgetRef.value.handleCloseTag(tagItem)
  }

  // 3. 同步更新 copyCom 子组件
  if (addWidgetRef.value) {
    addWidgetRef.value.handleCloseTag(tagItem)
  }
}

const submit = () => {
  emit('save', selection.value)
}
const handleCopy = (val) => {
  dialogVisible.value = true
  selectRow.value = val
}
watch(
  () => dialogVisible.value,
  () => {
    if (!dialogVisible.value) {
      selectRow.value = null
    }
  }
)
</script>

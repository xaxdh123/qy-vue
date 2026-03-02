<template>
  <!-- <el-form-item
    style="font-weight: 700"
    label="默认值"
    :prop="
      form.attrKeyType === KEY_TYPE_ENUM.INTEGER ||
      form.attrKeyType === KEY_TYPE_ENUM.TEXT
        ? 'attrValueDefault.single.value'
        : 'attrValueDefault'
    "
  > -->
  <el-form-item
    style="font-weight: 700"
    label="默认值"
    prop="attrValueDefault"
  >
    <!-- prop="attrValueDefault" -->
    <el-input
      v-if="
        form.attrKeyType === KEY_TYPE_ENUM.INTEGER ||
        form.attrKeyType === KEY_TYPE_ENUM.TEXT
      "
      v-model="form.attrValueDefault.single.value"
      :readonly="tableContentKeys.includes(form.attrKeyType)"
    />
    <div
      v-else-if="
        form.attrIsMulti < 1 &&
        (form.attrKeyType !== KEY_TYPE_ENUM.INTEGER ||
          form.attrKeyType !== KEY_TYPE_ENUM.TEXT)
      "
      class="multi-default"
    >
      <template v-if="form.attrValueDefault.forgeMulti.length">
        <el-tag
          v-for="value in form.attrValueDefault.forgeMulti"
          :key="value.value"
          closable
          @close="handleCloseTag(value)"
        >
          {{ value.label }}
        </el-tag>
      </template>
    </div>
    <div v-else class="multi-default">
      <el-tag
        v-for="value in form.attrValueDefault.multi"
        :key="value.value"
        closable
        @close="handleCloseTag(value)"
      >
        {{ value.label }}
      </el-tag>
    </div>
  </el-form-item>
</template>

<script setup>
import { tableSelectAttrType } from '@const'
import { KEY_TYPE_ENUM } from '@/utils/enum'

const props = defineProps({
  form: {
    type: Object,
    default: () => {}
  }
})

const tableContentKeys = ref(tableSelectAttrType)
const form = reactive({
  attrIsMulti: props.form.attrIsMulti,
  attrValueDefault: props.form.attrValueDefault,
  attrKeyType: props.form.attrKeyType
})

watch(
  [() => props.form],
  () => {
    Object.assign(form, props.form)
  },
  { deep: true }
)

function handleCloseTag(value) {
  if (
    (form.attrIsMulti < 1 && form.attrKeyType !== KEY_TYPE_ENUM.INTEGER) ||
    (form.attrIsMulti < 1 && form.attrKeyType !== KEY_TYPE_ENUM.TEXT)
  ) {
    form.attrValueDefault.forgeMulti = form.attrValueDefault.forgeMulti.filter(
      (i) => i.value !== value.value
    )
  } else {
    form.attrValueDefault.multi = form.attrValueDefault.multi.filter(
      (i) => i.value !== value.value
    )
  }
}
defineExpose({
  form
})
</script>

<style lang="scss" scoped>
.append-container {
  padding: 10px 20px;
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

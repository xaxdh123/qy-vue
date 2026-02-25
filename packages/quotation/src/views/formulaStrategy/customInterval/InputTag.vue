<template>
  <!-- usedemo
     <ElInputTag v-model:value="[1,2,3]" />
     -->
  <div
    class="el-input-tag input-tag-wrapper"
    :class="[size ? 'el-input-tag--' + size : '']"
    @click="focusTagInput"
  >
    <draggable v-model="innerTags" class="tuo">
      <template #item="{ element }">
        <el-tag
          style="margin-right: 6px; margin-top: 5px"
          class="mx-1 cursor-move"
          :closable="!disabled"
          :disable-transitions="false"
          @close="handleCloseTag(element)"
        >
          {{ element }}
        </el-tag>
      </template>
    </draggable>

    <input
      v-if="!readOnly"
      ref="tagInput"
      :disabled="disabled"
      class="tag-input"
      :placeholder="placeholder"
      :value="newTag"
      maxlength="10"
      @input="inputTag"
      @keydown.delete.stop="removeLastTag"
      @keydown="addNew"
      @blur="addNew"
    />
  </div>
</template>

<script setup name="ElInputTag">
import { watch } from "vue";
import draggable from "vuedraggable";
const props = defineProps({
  disabled: {
    type: Boolean,
    default: false,
  },
  value: {
    type: Array,
    default: () => [],
  },
  addTagOnKeys: {
    type: Array,
    default: () => [13, 188, 9],
  },
  readOnly: {
    type: Boolean,
    default: false,
  },
  size: String,
  placeholder: String,
});

const newTag = ref("");
const innerTags = ref([...props.value]);
const tagInput = ref();
const flag = ref(false);

watch(
  () => props.value,
  () => {
    innerTags.value = props.value;
  },
  { immediate: true }
);
// 通过接口获取到rangeParams的时候,watchEffect没有触发,所以在更新后把获取的值赋值给tag
onBeforeUpdate(() => {
  if (!flag.value) {
    innerTags.value = [...props.value];
  }
  flag.value = true;
});
function focusTagInput() {
  if (props.readOnly || !tagInput.value.querySelector(".tag-input")) {
  } else {
    tagInput.value.focus();
  }
}
const handleCloseTag = (element) => {
  emits("removeTag", element);
  innerTags.value = innerTags.value.filter((i) => i !== element);
};
const emits = defineEmits(["change", "update:value"]);
function inputTag(ev) {
  newTag.value = ev.target.value;
}
function addNew(e) {
  if (e && !props.addTagOnKeys.includes(e.keyCode) && e.type !== "blur") {
    return;
  }
  if (e) {
    e.stopPropagation();
    e.preventDefault();
  }
  let addSuccess = false;
  if (newTag.value.includes(",")) {
    newTag.value.split(",").forEach((item) => {
      if (addTag(item.trim())) {
        addSuccess = true;
      }
    });
  } else {
    if (addTag(newTag.value.trim())) {
      addSuccess = true;
    }
  }
  if (addSuccess) {
    tagChange();
    newTag.value = "";
  }
  emits("update:value", innerTags.value);
}
function addTag(tag) {
  tag = tag.trim();
  if (tag && !innerTags.value.includes(tag)) {
    innerTags.value.push(tag);
    emits("update:value", innerTags.value);
    return true;
  }
  return false;
}
function remove(index) {
  emits("removeTag", index);
  innerTags.value.splice(index, 1);
  tagChange();
}
function removeLastTag() {
  if (newTag.value) {
    return;
  }
  innerTags.value.pop();
  tagChange();
}
function tagChange() {
  // this.$emit('input', this.innerTags)
  emits("update:value", innerTags.value);
}
</script>

<style scoped>
.el-form-item.is-error .el-input-tag {
  border-color: #f56c6c;
}
.input-tag-wrapper {
  position: relative;
  font-size: 14px;
  background-color: #fff;
  background-image: none;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  box-sizing: border-box;
  color: #606266;
  display: inline-block;
  outline: none;
  padding: 0 10px 0 5px;
  transition: border-color 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
  width: 100%;
}
.el-tag {
  margin-right: 4px;
}
.tag-input {
  background: transparent;
  border: 0;
  font-size: inherit;
  outline: none;
  padding-left: 0;
  width: 200px;
}
.el-input-tag {
  min-height: 42px;
}
.el-input-tag--mini {
  min-height: 28px;
  line-height: 28px;
  font-size: 12px;
}
.el-input-tag--small {
  min-height: 32px;
  line-height: 32px;
}
.el-input-tag--medium {
  min-height: 36px;
  line-height: 36px;
}
.tuo {
  display: inline-block;
}
</style>

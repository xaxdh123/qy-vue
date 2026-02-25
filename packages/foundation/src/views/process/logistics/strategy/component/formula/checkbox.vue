<template>
  <div
    class="min-w-[200px] flex items-center"
    v-for="(i, index) in props.item.children"
    :key="i.value"
  >
    <el-checkbox
      :label="i.value"
      :key="new Date().getTime()"
      :checked="props.item.checked.includes(i)"
      :indeterminate="i.indeterminate"
      @change="(value) => handleCheck(i, value)"
    >
      {{ i.label }}
    </el-checkbox>
    <VDropdown trigger="click" :width="600" :distance="6">
      <el-icon
        v-if="i.children && i.children.length"
        class="ml-1 mt-1 cursor-pointer text-xs"
        ><ArrowDown
      /></el-icon>
      <template #popper>
        <div class="p-4">
          <h4 class="m-0 mb-3 mt-1">{{ `${i.label}区域选择` }}</h4>
          <div class="w-[600px]">
            <div class="flex flex-wrap">
              <checkbox :item="i" />
            </div>
          </div>
        </div>
      </template>
    </VDropdown>
  </div>
</template>
<script setup>
const props = defineProps({
  item: {
    type: Object,
    default: null
  }
})

function handleCheck(item, value) {
  if (item.indeterminate) value = true
  setChildCheck(item, value)
  setParentCheck(item, value)
}

function setChildCheck(item, value) {
  if (!item.children) return

  for (const child of item.children) {
    const index = item.checked.findIndex((i) => i === child)
    if (value && index <= -1) item.checked.push(child)
    else if (!value) {
      item.checked.splice(index, 1)
    }
    setChildCheck(child, value)
  }
  setIndeterminate(item)
}

function setParentCheck(item, value) {
  if (!item.parent) return
  const { parent } = item
  const index = parent.checked.findIndex((i) => i === item)
  if (value && index <= -1) parent.checked.push(item)
  else if (!value && !item.checked.length) {
    parent.checked.splice(index, 1)
  }
  setIndeterminate(parent)
  setParentCheck(parent, value)
}

function setIndeterminate(item) {
  if (!item.children) return (item.indeterminate = false)
  item.indeterminate =
    (item.checked.length !== item.children.length && item.checked.length > 0) ||
    item.children.some((child) => child.indeterminate)
}
</script>
<style></style>

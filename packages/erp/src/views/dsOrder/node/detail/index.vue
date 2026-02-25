<template>
    <div>
      <append v-bind="attrs" />
    </div>
  </template>
  
  <script setup lang="jsx" name="DsOrdersNodeDetail">
  import append from '../component'
  
  const attrs = useAttrs()
  </script>
  